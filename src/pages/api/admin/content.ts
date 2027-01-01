import type { APIRoute } from 'astro';
import { firestoreCreate, firestoreDelete, firestoreErrorResponse, firestoreList, firestoreUpdate } from '../../../lib/firebase/firestoreRest';
import { verifyAdminSession } from '../../../lib/firebase/verifyAdmin';

const collections = new Set(['news', 'umkm', 'galleryAlbums', 'mapPlaces']);

function menuPhoto(value: any) {
  if (!value || typeof value.url !== 'string' || !/^https:\/\//i.test(value.url)) return null;
  return { fileId: String(value.fileId || '').slice(0, 180), url: value.url, width: Number(value.width) || 0, height: Number(value.height) || 0, alt: String(value.alt || '').slice(0, 180) };
}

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
    const status = body.status === 'published' ? 'published' : body.status === 'archived' ? 'archived' : 'draft';
    if (!title || title.length > 120) return Response.json({ error: 'Judul wajib diisi (maksimal 120 karakter).' }, { status: 400 });
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug) || slug.length > 100) return Response.json({ error: 'Slug hanya boleh berisi huruf kecil, angka, dan tanda hubung.' }, { status: 400 });
    const now = new Date().toISOString();
    const data: Record<string, unknown> = {
      title, name: title, slug, status,
      createdAt: now, updatedAt: now,
      createdBy: auth.admin.uid, updatedBy: auth.admin.uid,
    };
    const category = String(body.category || '').trim().slice(0, 80);
    const summary = String(body.summary || '').trim().slice(0, 300);
    const bodyText = String(body.body || '').trim().slice(0, 12000);
    if (collectionName === 'news') {
      data.category = category || 'Informasi';
      data.summary = summary;
      data.body = bodyText;
      if (typeof body.eventDate === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(body.eventDate)) data.eventDate = body.eventDate;
    }
    if (collectionName === 'umkm') {
      data.category = category || 'Usaha warga';
      data.summary = summary;
      data.body = bodyText;
      const rawItems = Array.isArray(body.menuItems) ? body.menuItems.slice(0, 100) : [];
      const menuItems = rawItems.map((item: any) => ({
        name: String(item?.name || '').trim().slice(0, 100),
        price: Number(item?.price),
        photo: menuPhoto(item?.photo || item?.image),
      })).filter((item: { name: string; price: number }) => item.name && Number.isFinite(item.price) && item.price >= 0 && item.price <= 999999999999).map(({ photo, ...item }: any) => photo ? { ...item, photo } : item);
      data.menuItems = menuItems;
      if (typeof body.publicContact === 'string') data.publicContact = body.publicContact.replace(/\D/g, '').slice(0, 20);
      if (typeof body.mapUrl === 'string' && body.mapUrl.trim()) {
        try { const url = new URL(body.mapUrl); if (url.protocol !== 'https:') throw new Error(); data.mapUrl = url.toString(); }
        catch { return Response.json({ error: 'Tautan lokasi harus berupa URL HTTPS yang valid.' }, { status: 400 }); }
      }
    }
    if (collectionName === 'galleryAlbums') {
      data.summary = summary;
      data.body = bodyText;
      if (typeof body.eventDate === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(body.eventDate)) data.eventDate = body.eventDate;
    }
    if (status === 'published') data.publishedAt = now;
    if (collectionName === 'mapPlaces') {
      if (!['RT 01', 'RT 02', 'RT 03', 'RT 04'].includes(category)) return Response.json({ error: 'Pilih wilayah RT untuk tempat ini.' }, { status: 400 });
      data.category = category;
      data.regionCode = category;
      data.summary = summary;
      const xPct = Number(body.xPct);
      const yPct = Number(body.yPct);
      if (!Number.isFinite(xPct) || !Number.isFinite(yPct) || xPct < 0 || xPct > 100 || yPct < 0 || yPct > 100) {
        return Response.json({ error: 'Pilih posisi penanda di dalam peta.' }, { status: 400 });
      }
      data.xPct = xPct;
      data.yPct = yPct;
    }
    const rawImages = Array.isArray(body.images) ? body.images.slice(0, 12) : body.image ? [body.image] : [];
    const images = rawImages.filter((photo: any) => photo && typeof photo.url === 'string' && /^https:\/\//i.test(photo.url) && typeof photo.alt === 'string').map((photo: any) => ({
      fileId: String(photo.fileId || ''), url: photo.url, width: Number(photo.width) || 0, height: Number(photo.height) || 0, alt: photo.alt.slice(0, 180),
    }));
    if (images.length) { data.images = images; data.image = images[0]; }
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
    const now = new Date().toISOString();
    if (body.action === 'delete') {
      await firestoreDelete(request, auth.admin, collectionName, id);
      return Response.json({ success: true }, { headers: { 'Cache-Control': 'no-store' } });
    }
    if (body.action === 'edit') {
      const title = String(body.title || '').trim();
      const slug = String(body.slug || '').trim().toLowerCase();
      if (!title || title.length > 120 || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug) || slug.length > 100) return Response.json({ error: 'Judul atau alamat halaman tidak valid.' }, { status: 400 });
      const status = body.status === 'published' ? 'published' : body.status === 'archived' ? 'archived' : 'draft';
      const data: Record<string, unknown> = { title, name: title, slug, status, updatedAt: now, updatedBy: auth.admin.uid };
      if (status === 'published') data.publishedAt = now;
      const category = String(body.category || '').trim().slice(0, 80);
      data.category = collectionName === 'mapPlaces' ? category : category || (collectionName === 'umkm' ? 'Usaha warga' : 'Informasi');
      if (collectionName === 'mapPlaces' && !['RT 01', 'RT 02', 'RT 03', 'RT 04'].includes(category)) return Response.json({ error: 'Pilih wilayah RT untuk tempat ini.' }, { status: 400 });
      data.summary = String(body.summary || '').trim().slice(0, 300);
      data.body = String(body.body || '').trim().slice(0, 12000);
      if ((collectionName === 'galleryAlbums' || collectionName === 'news') && typeof body.eventDate === 'string') {
        if (body.eventDate === '' || /^\d{4}-\d{2}-\d{2}$/.test(body.eventDate)) data.eventDate = body.eventDate;
      }
      if (collectionName === 'mapPlaces') {
        const xPct = Number(body.xPct); const yPct = Number(body.yPct);
        if (!Number.isFinite(xPct) || !Number.isFinite(yPct) || xPct < 0 || xPct > 100 || yPct < 0 || yPct > 100) return Response.json({ error: 'Pilih posisi penanda di dalam peta.' }, { status: 400 });
        data.regionCode = category; data.xPct = xPct; data.yPct = yPct;
      }
      if (collectionName === 'umkm') {
        const rawItems = Array.isArray(body.menuItems) ? body.menuItems.slice(0, 100) : [];
        data.menuItems = rawItems.map((item: any) => ({ name: String(item?.name || '').trim().slice(0, 100), price: Number(item?.price), photo: menuPhoto(item?.photo || item?.image) })).filter((item: { name: string; price: number }) => item.name && Number.isFinite(item.price) && item.price >= 0).map(({ photo, ...item }: any) => photo ? { ...item, photo } : item);
        if (typeof body.publicContact === 'string') data.publicContact = body.publicContact.replace(/\D/g, '').slice(0, 20);
        if (typeof body.mapUrl === 'string') {
          if (body.mapUrl.trim()) {
            try { const url = new URL(body.mapUrl); if (url.protocol !== 'https:') throw new Error(); data.mapUrl = url.toString(); }
            catch { return Response.json({ error: 'Tautan lokasi harus berupa URL HTTPS yang valid.' }, { status: 400 }); }
          } else data.mapUrl = '';
        }
      }
      const rawImages = Array.isArray(body.images) ? body.images.slice(0, 12) : [];
      if (body.replaceImages === true) {
        const images = rawImages.filter((photo: any) => photo && typeof photo.url === 'string' && /^https:\/\//i.test(photo.url)).map((photo: any) => ({ fileId: String(photo.fileId || ''), url: photo.url, width: Number(photo.width) || 0, height: Number(photo.height) || 0, alt: String(photo.alt || '').slice(0, 180) }));
        data.images = images; data.image = images[0] || { fileId: '', url: '', width: 0, height: 0, alt: '' };
      }
      await firestoreUpdate(request, auth.admin, collectionName, id, data);
      return Response.json({ success: true }, { headers: { 'Cache-Control': 'no-store' } });
    }
    const status = body.status === 'published' ? 'published' : 'archived';
    const data: Record<string, unknown> = { status, updatedAt: now, updatedBy: auth.admin.uid };
    if (status === 'published') data.publishedAt = now;
    await firestoreUpdate(request, auth.admin, collectionName, id, data);
    return Response.json({ success: true }, { headers: { 'Cache-Control': 'no-store' } });
  } catch (error) { return firestoreErrorResponse(error); }
};
