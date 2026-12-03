// Pilot: validate the Google Tag Gateway route without changing live analytics.
// Only the two documented health checks are exposed; no tracking events or cookies are forwarded.
export async function onRequest({ request }) {
  const original = new URL(request.url);
  const healthy = original.pathname === '/qjwk/healthy' && !original.search;
  const geo = (original.pathname === '/qjwk/' || original.pathname === '/qjwk') &&
    original.search === '?validate_geo=healthy';
  if (request.method !== 'GET' || (!healthy && !geo)) {
    return new Response('Not found', { status: 404, headers: { 'Cache-Control': 'no-store' } });
  }
  const upstream = new URL(original);
  upstream.hostname = 'fps.goog';
  const headers = new Headers({
    'X-Gtg-Implementation': 'Snippet',
    'X-Gtg-Tag-Id': 'GTM-K2ZHS7DB',
  });
  // The geography health check uses only Cloudflare's network-level geographic metadata.
  // No visitor cookies or Authorization headers are forwarded.
  const cf = request.cf || {};
  if (geo) {
    if (cf.country) headers.set('X-Forwarded-Country', cf.country);
    if (cf.regionCode) headers.set('X-Forwarded-Region', cf.regionCode);
    if (cf.latitude != null && cf.longitude != null && cf.city) {
      headers.set('X-Forwarded-Geolocation', `latlong=${cf.latitude},${cf.longitude};city=${cf.city}`);
    }
  }
  try {
    const response = await fetch(upstream, { method: 'GET', headers, redirect: 'manual' });
    const body = await response.text();
    return new Response(body, {status: response.status, headers: {
      'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-store',
      'X-Content-Type-Options': 'nosniff'
    }});
  } catch {
    return new Response('Gateway validation unavailable', {status: 502, headers:{'Cache-Control':'no-store'}});
  }
}
