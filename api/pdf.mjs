// Study desk: fetches a PDF from a link so the desk can show it without storing a copy.
// GET /api/pdf?url=<https link to a PDF>   (Range requests are passed through, so big PDFs load page by page)
// GET /api/pdf?ping=1                      (lets the page know this helper exists)
// It only ever answers with application/pdf, so it can't be used to serve web pages.

const PRIVATE = /^(localhost|.*\.local|.*\.internal|127\.|10\.|0\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.|169\.254\.|100\.(6[4-9]|[7-9]\d|1[01]\d|12[0-7])\.|\[|metadata\.)/i;

const fail = (status, message) =>
  new Response(JSON.stringify({ error: message }), {
    status,
    headers: { 'content-type': 'application/json', 'cache-control': 'no-store' },
  });

function normalise(raw) {
  let u;
  try { u = new URL(raw); } catch { return null; }
  if (!/^https?:$/.test(u.protocol) || PRIVATE.test(u.hostname) || u.username || u.password) return null;
  // Google Drive "view" links -> direct download
  const drive = u.hostname === 'drive.google.com' && (u.pathname.match(/\/file\/d\/([^/]+)/) || [])[1];
  if (drive) return new URL(`https://drive.google.com/uc?export=download&id=${drive}`);
  // Dropbox share links -> direct download
  if (/(^|\.)dropbox\.com$/.test(u.hostname)) { u.searchParams.set('dl', '1'); }
  return u;
}

export async function GET(request) {
  const params = new URL(request.url).searchParams;
  if (params.has('ping')) return Response.json({ ok: true });

  let target = normalise(params.get('url') || '');
  if (!target) return fail(400, 'That is not a public web link.');

  const headers = { 'user-agent': 'Mozilla/5.0 (compatible; StudyDesk PDF viewer)', accept: 'application/pdf,*/*;q=0.8' };
  const range = request.headers.get('range');
  if (range) headers.range = range;

  let up;
  try {
    for (let hop = 0; ; hop++) {
      up = await fetch(target, { headers, redirect: 'manual' });
      const loc = up.status >= 300 && up.status < 400 && up.headers.get('location');
      if (!loc) break;
      if (hop >= 5) return fail(502, 'That link redirects too many times.');
      const next = normalise(new URL(loc, target).href);
      if (!next) return fail(400, 'That link redirects somewhere the desk cannot open.');
      target = next;
    }
  } catch {
    return fail(502, 'The site holding that PDF did not answer.');
  }

  if (!up.ok) return fail(up.status === 404 ? 404 : 502, up.status === 403 || up.status === 401 ? 'That PDF is private or needs a sign-in.' : `The site answered ${up.status}.`);
  const type = (up.headers.get('content-type') || '').toLowerCase();
  if (type.includes('text/html')) {
    try { await up.body?.cancel(); } catch {}
    return fail(415, 'That link opens a web page, not a PDF file.');
  }

  const out = new Headers({
    'content-type': 'application/pdf',
    'x-content-type-options': 'nosniff',
    'content-security-policy': "sandbox; default-src 'none'",
    'cache-control': 'public, max-age=3600, s-maxage=86400',
  });
  // fetch() unzips compressed answers, so sizes and ranges only hold for uncompressed ones
  if (!up.headers.get('content-encoding')) {
    for (const k of ['content-length', 'content-range', 'accept-ranges']) {
      const v = up.headers.get(k);
      if (v) out.set(k, v);
    }
  }
  return new Response(up.body, { status: up.status, headers: out });
}
