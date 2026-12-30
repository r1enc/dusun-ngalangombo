import { defineMiddleware } from 'astro:middleware';
import { verifyAdminSession } from './lib/firebase/verifyAdmin';

const sessionCookie = '__Host-admin_session';

function privateResponse(response: Response): Response {
  const headers = new Headers(response.headers);
  headers.set('Cache-Control', 'no-store, private');
  headers.set('X-Content-Type-Options', 'nosniff');
  headers.set('X-Frame-Options', 'DENY');
  headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');
  return new Response(response.body, { status: response.status, statusText: response.statusText, headers });
}

export const onRequest = defineMiddleware(async (context, next) => {
  const path = context.url.pathname.replace(/\/$/, '') || '/';
  if (path.startsWith('/admin') && path !== '/admin/login') {
    const env = (context.locals as any).runtime?.env as Record<string, string> | undefined;
    const admin = await verifyAdminSession(context.request, env);
    if (!admin.verified) {
      const response = context.redirect('/admin/login/', 302);
      response.headers.append('Set-Cookie', `${sessionCookie}=; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=0`);
      return privateResponse(response);
    }
    (context.locals as any).admin = { uid: admin.uid, email: admin.email, role: admin.role };
    return privateResponse(await next());
  }
  return next();
});
