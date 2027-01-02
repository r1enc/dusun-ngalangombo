import type { APIRoute } from 'astro';
import { firestoreCreate, firestoreData, firestoreErrorResponse, firestoreGet, firestoreUpdate, FirestoreRestError } from '../../../lib/firebase/firestoreRest';
import { verifyAdminSession } from '../../../lib/firebase/verifyAdmin';

const scopes = new Set(['RT 01', 'RT 02', 'RT 03', 'RT 04']);

async function authorize(request: Request, locals: App.Locals) {
  const admin = await verifyAdminSession(request, (locals as any).runtime?.env);
  if (admin.verified) return { ok: true as const, admin };
  const headers = new Headers({ 'Cache-Control': 'no-store' });
  if (admin.status === 401) headers.set('Set-Cookie', '__Host-admin_session=; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=0');
  return { ok: false as const, response: Response.json({ error: admin.error, code: admin.code }, { status: admin.status, headers }) };
}

function emptyDocument() {
  return { status: 'published', overall: null, regions: {}, updatedAt: new Date().toISOString() };
}

export const GET: APIRoute = async ({ request, locals }) => {
  const auth = await authorize(request, locals); if (!auth.ok) return auth.response;
  try {
    const document = await firestoreGet(request, auth.admin, 'populationStats', 'summary');
    return Response.json({ population: firestoreData(document) }, { headers: { 'Cache-Control': 'no-store, private' } });
  } catch (error) {
    if (error instanceof FirestoreRestError && error.status === 404) return Response.json({ population: emptyDocument() }, { headers: { 'Cache-Control': 'no-store, private' } });
    return firestoreErrorResponse(error);
  }
};

export const PUT: APIRoute = async ({ request, locals }) => {
  const auth = await authorize(request, locals); if (!auth.ok) return auth.response;
  try {
    const body = await request.json();
    const scope = String(body.scope || '');
    if (scope !== 'overall' && !scopes.has(scope)) return Response.json({ error: 'Pilih keseluruhan dukuh atau salah satu wilayah RT.' }, { status: 400 });
    const source = body.data && typeof body.data === 'object' ? body.data : {};
    const ageGroups = source.ageGroups && typeof source.ageGroups === 'object' ? source.ageGroups : source;
    const readCount = (key: string, group: Record<string, any> = source) => {
      const value = group[key];
      return Number.isInteger(value) && value >= 0 && value <= 1000000 ? value : null;
    };
    const population = readCount('population');
    const male = readCount('male');
    const female = readCount('female');
    const households = readCount('households');
    const children = readCount('children', ageGroups);
    const productive = readCount('productive', ageGroups);
    const elderly = readCount('elderly', ageGroups);
    if ([population, male, female, households, children, productive, elderly].some((value) => value === null)) {
      return Response.json({ error: 'Isi semua jumlah dengan angka bulat nol atau lebih.' }, { status: 400 });
    }
    const jobs = Array.isArray(source.jobs) ? source.jobs.slice(0, 20).map((job: any) => ({
      name: String(job?.name || '').trim().slice(0, 80),
      count: Number(job?.count),
    })).filter((job: { name: string; count: number }) => job.name && Number.isInteger(job.count) && job.count >= 0 && job.count <= 1000000) : [];
    let officials: Array<{ title: string; name: string }> | undefined;
    if (scope === 'overall' && source.officials !== undefined) {
      if (!Array.isArray(source.officials) || source.officials.length > 20) return Response.json({ error: 'Maksimal 20 baris pengurus dukuh.' }, { status: 400 });
      const inputOfficials = source.officials.map((official: any) => ({ title: String(official?.title || '').trim().slice(0, 80), name: String(official?.name || '').trim().slice(0, 100) }));
      if (inputOfficials.some((official: { title: string; name: string }) => Boolean(official.title) !== Boolean(official.name))) return Response.json({ error: 'Isi jabatan dan nama untuk setiap baris pengurus.' }, { status: 400 });
      officials = inputOfficials.filter((official: { title: string; name: string }) => official.title && official.name);
    }
    const data = { population, male, female, households, ageGroups: { children, productive, elderly }, jobs };
    const now = new Date().toISOString();
    let current: Record<string, any>;
    try {
      current = firestoreData(await firestoreGet(request, auth.admin, 'populationStats', 'summary'));
    } catch (error) {
      if (!(error instanceof FirestoreRestError) || error.status !== 404) throw error;
      current = emptyDocument();
    }
    if (scope === 'overall') current.overall = data;
    else current.regions = { ...(current.regions || {}), [scope]: data };
    const payload = { status: 'published', overall: current.overall || null, regions: current.regions || {}, officials: officials ?? (Array.isArray(current.officials) ? current.officials : []), updatedAt: now, updatedBy: auth.admin.uid };
    try {
      await firestoreGet(request, auth.admin, 'populationStats', 'summary');
      await firestoreUpdate(request, auth.admin, 'populationStats', 'summary', payload);
    } catch (error) {
      if (!(error instanceof FirestoreRestError) || error.status !== 404) throw error;
      await firestoreCreate(request, auth.admin, 'populationStats', payload, 'summary');
    }
    return Response.json({ success: true, population: payload }, { headers: { 'Cache-Control': 'no-store, private' } });
  } catch (error) { return firestoreErrorResponse(error); }
};
