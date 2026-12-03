// Google Tag Gateway on Cloudflare Pages Functions (free-plan eligible).
// Route only the reserved /qjwk path to Google's gateway. Never forward
// unrelated cookies, authorization credentials, or client-supplied proxy headers.
export async function onRequest({ request }) {
  const original = new URL(request.url);
  if (!(original.pathname === '/qjwk' || original.pathname.startsWith('/qjwk/')) ||
      !['GET', 'POST', 'OPTIONS'].includes(request.method)) {
    return new Response('Not found', { status: 404, headers: { 'Cache-Control': 'no-store' } });
  }
  const upstream = new URL(original);
  upstream.hostname = 'fps.goog';
  const headers = new Headers();
  for (const key of ['accept', 'accept-language', 'content-type', 'user-agent', 'referer', 'origin', 'sec-fetch-site', 'sec-fetch-mode', 'sec-fetch-dest']) {
    const value = request.headers.get(key);
    if (value) headers.set(key, value);
  }
  const cookies = (request.headers.get('Cookie') || '').split(';').map(s => s.trim())
    .filter(s => /^(?:_ga(?:_[^=]+)?|_gid|_gat(?:_[^=]+)?|_gcl_[^=]+|_gac_[^=]+|FPID|FPLC|FPAU|FPGCL[^=]*)=/.test(s));
  if (cookies.length) headers.set('Cookie', cookies.join('; '));
  headers.set('X-Gtg-Implementation', 'Snippet');
  headers.set('X-Gtg-Tag-Id', 'GTM-K2ZHS7DB');
  const ip = request.headers.get('CF-Connecting-IP');
  if (ip) headers.set('X-Forwarded-For', ip);
  const cf = request.cf || {};
  if (cf.country) headers.set('X-Forwarded-Country', cf.country);
  if (cf.regionCode) headers.set('X-Forwarded-Region', cf.regionCode);
  if (cf.latitude != null && cf.longitude != null && cf.city) {
    headers.set('X-Forwarded-Geolocation', `latlong=${cf.latitude},${cf.longitude};city=${cf.city}`);
  }
  try {
    const init = { method: request.method, headers, redirect: 'manual' };
    if (request.method === 'POST') init.body = request.body;
    return await fetch(upstream, init);
  } catch {
    return new Response('Gateway unavailable', { status: 502, headers: { 'Cache-Control': 'no-store' } });
  }
}
