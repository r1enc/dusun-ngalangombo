import type { APIRoute } from 'astro';
import { firestoreCreate, firestoreErrorResponse, firestoreList, firestoreUpdate } from '../../../lib/firebase/firestoreRest';
import { verifyAdminSession } from '../../../lib/firebase/verifyAdmin';

const collections = new Set(['news', 'umkm', 'galleryAlbums', 'mapPlaces']);

async function authorize(request: Request, locals: App.Locals) {
  const admin = await verifyAdminSession(request, (locals as any).runtime?.env);
  if (admin.verified) return { ok: true as const, admin };
  const headers = new Headers({ 'Cache-Control': 'no-store' });
  if (admin.status === 401) headers.set('Set-Cookie', '__Host-admin_session=; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=0');
  return { ok: false as const, response: Response.json({ error: admin.error, code: admin.code }, { status: admin.status, headers }) };
}

export const GET: APIRoute = async ({ request, locals }) => {
  const auth = await authorize(request, locals); if (!auth.ok) return auth.response;
  const name = new URL(request.url).searchParams.get('collection') || '';
  if (!collections.has(name)) return Response.json({ error: 'Collection konten tidak dikenal.' }, { status: 400, headers: { 'Cache-Control': 'no-store' } });
  try {
    const items = await firestoreList(request, auth.admin, name);
    items.sort((a, b) => String(b.updatedAt || '').localeCompare(String(a.updatedAt || '')));
    return Response.json({ items }, { headers: { 'Cache-Control': 'no-store, private' } });
  } catch (error) { return firestoreErrorResponse(error); }
};

export const POST: APIRoute = async ({ request, locals }) => {
  const auth = await authorize(request, locals); if (!auth.ok) return auth.response;
  try {
    const body = await request.json();
    const collectionName = String(body.collection || '');
    if (!collections.has(collectionName)) return Response.json({ error: 'Jenis konten tidak dikenal.' }, { status: 400 });
    const title = String(body.title || '').trim();
    const slug = String(body.slug || '').trim().toLowerCase();
    const status = body.status === 'published' ? 'published' : 'draft';
    if (!title || title.length > 120) return Response.json({ error: 'Judul wajib diisi (maksimal 120 karakter).' }, { status: 400 });
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug) || slug.length > 100) return Response.json({ error: 'Slug hanya boleh berisi huruf kecil, angka, dan tanda hubung.' }, { status: 400 });
    const now = new Date().toISOString();
    const data: Record<string, unknown> = {
      title, name: title, slug,
      category: String(body.category || '').trim().slice(0, 80),
      summary: String(body.summary || '').trim().slice(0, 300),
      body: String(body.body || '').trim().slice(0, 12000),
      status, createdAt: now, updatedAt: now,
      createdBy: auth.admin.uid, updatedBy: auth.admin.uid,
    };
    if (status === 'published') data.publishedAt = now;
    if (collectionName === 'mapPlaces') {
      const lat = Number(body.lat); const lng = Number(body.lng); const xPct = Number(body.xPct); const yPct = Number(body.yPct);
      if (![lat, lng, xPct, yPct].every(Number.isFinite) || lat < -90 || lat > 90 || lng < -180 || lng > 180 || xPct < 0 || xPct > 100 || yPct < 0 || yPct > 100) {
        return Response.json({ error: 'Tempat peta memerlukan koordinat valid dan posisi X/Y 0 sampai 100.' }, { status: 400 });
      }
      data.lat = lat; data.lng = lng; data.xPct = xPct; data.yPct = yPct; data.regionCode = data.category;
    }
    if (body.image && typeof body.image === 'object' && typeof body.image.url === 'string' && typeof body.image.alt === 'string') {
      data.image = { fileId: String(body.image.fileId || ''), url: body.image.url, width: Number(body.image.width) || 0, height: Number(body.image.height) || 0, alt: body.image.alt.slice(0, 180) };
    }
    if (collectionName === 'umkm' && typeof body.publicContact === 'string') data.publicContact = body.publicContact.replace(/\D/g, '').slice(0, 20);
    const id = await firestoreCreate(request, auth.admin, collectionName, data);
    return Response.json({ success: true, id }, { status: 201, headers: { 'Cache-Control': 'no-store' } });
  } catch (error) { return firestoreErrorResponse(error); }
};

export const PATCH: APIRoute = async ({ request, locals }) => {
  const auth = await authorize(request, locals); if (!auth.ok) return auth.response;
  try {
    const body = await request.json();
    const collectionName = String(body.collection || '');
    const id = String(body.id || '');
    if (!collections.has(collectionName) || !id) return Response.json({ error: 'Collection dan ID dokumen wajib diisi.' }, { status: 400 });
    const status = body.status === 'published' ? 'published' : 'archived';
    await firestoreUpdate(request, auth.admin, collectionName, id, { status, updatedAt: new Date().toISOString(), updatedBy: auth.admin.uid });
    return Response.json({ success: true }, { headers: { 'Cache-Control': 'no-store' } });
  } catch (error) { return firestoreErrorResponse(error); }
};
