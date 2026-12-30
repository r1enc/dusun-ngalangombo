import type { APIRoute } from 'astro';
import ImageKit from '@imagekit/nodejs';
import { verifyAdminSession } from '../../../lib/firebase/verifyAdmin';

export const POST: APIRoute = async ({ request, locals }) => {
  const admin = await verifyAdminSession(request, (locals as any).runtime?.env);
  if (!admin.verified) return Response.json({ error: admin.error, code: admin.code }, { status: admin.status, headers: { 'Cache-Control': 'no-store' } });
  const env = (locals as any).runtime?.env as Record<string, string | undefined> | undefined;
  const privateKey = env?.IMAGEKIT_PRIVATE_KEY || import.meta.env.IMAGEKIT_PRIVATE_KEY;
  if (!privateKey) return Response.json({ error: 'ImageKit Private Key belum dipasang di environment server.', code: 'imagekit-not-configured' }, { status: 503 });
  try {
    const imagekit = new ImageKit({ privateKey });
    return Response.json(imagekit.helper.getAuthenticationParameters(), { headers: { 'Cache-Control': 'no-store' } });
  } catch { return Response.json({ error: 'Token upload ImageKit gagal dibuat.', code: 'imagekit-signature-failed' }, { status: 502 }); }
};
