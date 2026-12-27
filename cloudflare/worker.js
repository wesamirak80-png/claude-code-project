// فنار الأحداث — صفحة الموبايل على Cloudflare
// تعرض نفس ملفات صفحة الموبايل المنشورة بفرع mobile بـ GitHub.
const SRC = 'https://raw.githubusercontent.com/wamirak80-cmd/Events-Lighthouse/mobile';
const TYPES = {
  html: 'text/html; charset=utf-8',
  json: 'application/json; charset=utf-8',
  webmanifest: 'application/manifest+json',
  png: 'image/png',
  pdf: 'application/pdf',
};
export default {
  async fetch(request) {
    const url = new URL(request.url);
    let path = decodeURIComponent(url.pathname);
    if (path.endsWith('/')) path += 'index.html';
    if (path === '/robots.txt') return new Response('User-agent: *\nDisallow: /\n', { headers: { 'content-type': 'text/plain' } });
    if (request.method !== 'GET' && request.method !== 'HEAD') return new Response('Method not allowed', { status: 405 });
    if (path.includes('..')) return new Response('Not found', { status: 404 });
    const res = await fetch(SRC + encodeURI(path), { cf: { cacheTtl: 60, cacheEverything: true } });
    if (!res.ok) return new Response('Not found', { status: 404 });
    const ext = path.split('.').pop().toLowerCase();
    const headers = new Headers();
    headers.set('content-type', TYPES[ext] || 'application/octet-stream');
    headers.set('cache-control', ext === 'json' || ext === 'html' ? 'no-cache' : 'public, max-age=300');
    headers.set('x-robots-tag', 'noindex, nofollow');
    headers.set('x-content-type-options', 'nosniff');
    headers.set('referrer-policy', 'no-referrer');
    headers.set('x-frame-options', 'DENY');
    return new Response(res.body, { status: 200, headers });
  },
};
