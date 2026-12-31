import type { APIRoute } from 'astro';
import { getPublishedContent } from '../lib/public-content';

const xmlEscape = (value: string) => value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&apos;');
const staticPaths = ['/', '/profil/', '/umkm/', '/berita/', '/galeri/', '/penduduk/', '/kontak/'];

export const GET: APIRoute = async ({ url }) => {
  const origin = (import.meta.env.PUBLIC_SITE_URL || url.origin).replace(/\/$/, '');
  const paths = new Map<string, string>();
  for (const path of staticPaths) paths.set(path, '');

  try {
    const [news, umkm] = await Promise.all([getPublishedContent('news'), getPublishedContent('umkm')]);
    for (const [collectionName, items] of [['berita', news], ['umkm', umkm]] as const) {
      for (const item of items) {
        const slug = String(item.slug || item.id || '').trim();
        if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/i.test(slug)) continue;
        const path = `/${collectionName}/${slug}/`;
        const value = item.updatedAt || item.publishedAt;
        const date = value?.toDate instanceof Function ? value.toDate() : typeof value === 'string' ? new Date(value) : null;
        paths.set(path, date && !Number.isNaN(date.getTime()) ? date.toISOString().slice(0, 10) : '');
      }
    }
  } catch {
    // Keep the public page sitemap available even if Firestore is temporarily offline.
  }

  const entries = [...paths].map(([path, lastmod]) => `  <url><loc>${xmlEscape(`${origin}${path}`)}</loc>${lastmod ? `<lastmod>${xmlEscape(lastmod)}</lastmod>` : ''}</url>`).join('\n');
  return new Response(`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${entries}\n</urlset>`, {
    headers: { 'Content-Type': 'application/xml; charset=utf-8', 'Cache-Control': 'public, max-age=300, s-maxage=300' },
  });
};
