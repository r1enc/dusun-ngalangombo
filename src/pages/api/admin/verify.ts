import type { APIRoute } from 'astro';
import { verifyAdminRequest } from '../../../lib/firebase/verifyAdmin';

export const POST: APIRoute = async ({ request, locals }) => {
  const env = (locals as any).runtime?.env as Record<string, string> | undefined;
  const admin = await verifyAdminRequest(request, env);
  return Response.json(
    admin.verified
      ? { verified: true, uid: admin.uid, email: admin.email, role: admin.role }
      : { verified: false, code: admin.code, error: admin.error },
    { status: admin.status, headers: { 'Cache-Control': 'no-store' } },
  );
};
