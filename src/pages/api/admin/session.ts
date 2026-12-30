import type { APIRoute } from 'astro';
import { verifyAdminRequest } from '../../../lib/firebase/verifyAdmin';

const cookieName = '__Host-admin_session';
const clearCookie = `${cookieName}=; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=0`;

export const POST: APIRoute = async ({ request, locals }) => {
  const admin = await verifyAdminRequest(request, (locals as any).runtime?.env);
  if (!admin.verified) return Response.json({ error: admin.error, code: admin.code }, { status: admin.status, headers: { 'Cache-Control': 'no-store' } });
  const token = /^Bearer\s+(.+)$/i.exec(request.headers.get('Authorization') || '')?.[1]?.trim();
  if (!token) return Response.json({ error: 'Token login tidak ditemukan.' }, { status: 401 });
  return Response.json({ success: true, email: admin.email }, {
    headers: {
      'Cache-Control': 'no-store',
      'Set-Cookie': `${cookieName}=${encodeURIComponent(token)}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=3600`,
    },
  });
};

export const DELETE: APIRoute = async () => new Response(null, { status: 204, headers: { 'Cache-Control': 'no-store', 'Set-Cookie': clearCookie } });
