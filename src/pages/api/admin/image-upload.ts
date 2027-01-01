import type { APIRoute } from 'astro';
import { verifyAdminSession } from '../../../lib/firebase/verifyAdmin';

const allowedTypes = new Set(['image/jpeg', 'image/png', 'image/webp', 'image/avif']);
const allowedCollections = new Set(['news', 'umkm', 'galleryAlbums']);

export const POST: APIRoute = async ({ request, locals }) => {
  const admin = await verifyAdminSession(request, (locals as any).runtime?.env);
  if (!admin.verified) return Response.json({ error: admin.error, code: admin.code }, { status: admin.status, headers: { 'Cache-Control': 'no-store' } });
  const env = (locals as any).runtime?.env as Record<string, string | undefined> | undefined;
  const privateKey = env?.IMAGEKIT_PRIVATE_KEY || import.meta.env.IMAGEKIT_PRIVATE_KEY;
  if (!privateKey) return Response.json({ error: 'ImageKit Private Key belum dipasang di environment server.', code: 'imagekit-not-configured' }, { status: 503 });
  try {
    const input = await request.formData();
    const file = input.get('file');
    const collection = String(input.get('collection') || '');
    const kind = String(input.get('kind') || 'cover');
    const requestedName = String(input.get('fileName') || 'foto');
    const fileName = requestedName.normalize('NFKD').replace(/[^a-zA-Z0-9._-]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 120) || 'foto';
    if (!(file instanceof File)) return Response.json({ error: 'Pilih foto yang akan diunggah.' }, { status: 400 });
    if (!allowedCollections.has(collection) || !['cover', 'menu'].includes(kind)) return Response.json({ error: 'Folder unggah tidak valid.' }, { status: 400 });
    if (!allowedTypes.has(file.type) || file.size <= 0 || file.size > 8 * 1024 * 1024) return Response.json({ error: 'Foto harus JPG, PNG, WebP, atau AVIF maksimal 8 MB.' }, { status: 400 });
    const folder = `ngalangombo/${collection}${kind === 'menu' ? '/menu' : ''}`;
    const upload = new FormData();
    upload.append('file', file, fileName);
    upload.append('fileName', fileName);
    upload.append('folder', folder);
    upload.append('useUniqueFileName', 'true');
    let upstream: Response;
    try {
      upstream = await fetch('https://upload.imagekit.io/api/v1/files/upload', {
        method: 'POST',
        headers: { Authorization: `Basic ${btoa(`${privateKey}:`)}` },
        body: upload,
      });
    } catch {
      return Response.json({ error: 'Koneksi server ke ImageKit gagal. Coba lagi sebentar.', code: 'imagekit-network-error' }, { status: 502 });
    }
    const asset = await upstream.json().catch(() => ({}));
    if (!upstream.ok || typeof asset.url !== 'string') return Response.json({ error: String(asset.message || 'ImageKit menolak foto. Periksa konfigurasi akun lalu coba lagi.'), code: 'imagekit-upload-failed' }, { status: 502 });
    return Response.json({ image: { fileId: String(asset.fileId || ''), url: asset.url, width: Number(asset.width) || 0, height: Number(asset.height) || 0 } }, { headers: { 'Cache-Control': 'no-store, private' } });
  } catch {
    return Response.json({ error: 'Permintaan unggah foto tidak valid.', code: 'invalid-image-upload' }, { status: 400 });
  }
};
