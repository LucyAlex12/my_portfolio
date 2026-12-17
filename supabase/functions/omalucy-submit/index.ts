const allowedOrigins = new Set([
  'https://lucyalex12.github.io',
  'http://localhost:8000',
  'http://127.0.0.1:8000'
]);

const recentRequests = new Map<string, number[]>();
const WINDOW_MS = 60 * 60 * 1000;
const MAX_PER_WINDOW = 8;

function json(body: Record<string, unknown>, status: number, origin: string) {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      'Content-Type': 'application/json',
      'Access-Control-Allow-Origin': origin,
      'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
      'Access-Control-Allow-Methods': 'POST, OPTIONS',
      'Vary': 'Origin'
    }
  });
}

function defaultSecret(name: string, legacyName: string) {
  const raw = Deno.env.get(name);
  if (raw) {
    try { return JSON.parse(raw).default as string | undefined; } catch { /* legacy fallback below */ }
  }
  return Deno.env.get(legacyName);
}

Deno.serve(async (request) => {
  const origin = request.headers.get('Origin') || '';
  const responseOrigin = allowedOrigins.has(origin) ? origin : 'https://lucyalex12.github.io';
  if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: {
    'Access-Control-Allow-Origin': responseOrigin,
    'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Vary': 'Origin'
  }});
  if (!allowedOrigins.has(origin)) return json({ error: 'Origin not allowed' }, 403, responseOrigin);
  if (request.method !== 'POST') return json({ error: 'Method not allowed' }, 405, responseOrigin);
  const bodyText = await request.text();
  if (bodyText.length > 5000) return json({ error: 'Request is too large' }, 413, responseOrigin);

  const publicKeys = defaultSecret('SUPABASE_PUBLISHABLE_KEYS', 'SUPABASE_ANON_KEY');
  const suppliedKey = request.headers.get('apikey');
  if (!publicKeys || !suppliedKey || suppliedKey !== publicKeys) return json({ error: 'Not authorized' }, 401, responseOrigin);

  const forwarded = request.headers.get('x-forwarded-for') || 'unknown';
  const clientKey = forwarded.split(',')[0].trim();
  const now = Date.now();
  const liveRequests = (recentRequests.get(clientKey) || []).filter(time => now - time < WINDOW_MS);
  if (liveRequests.length >= MAX_PER_WINDOW) return json({ error: 'Please try again later' }, 429, responseOrigin);
  liveRequests.push(now);
  recentRequests.set(clientKey, liveRequests);

  let payload: Record<string, unknown>;
  try { payload = JSON.parse(bodyText); } catch { return json({ error: 'Invalid JSON' }, 400, responseOrigin); }
  if (typeof payload.trap === 'string' && payload.trap) return json({ ok: true }, 200, responseOrigin);
  const question = typeof payload.question === 'string' ? payload.question.trim().slice(0, 300) : '';
  const contribution = typeof payload.contribution === 'string' ? payload.contribution.trim().slice(0, 1200) : '';
  const rawName = typeof payload.visitorName === 'string' ? payload.visitorName.trim().slice(0, 80) : '';
  if (!question || !contribution || payload.consent !== true) return json({ error: 'A question, contribution, and consent are required' }, 400, responseOrigin);

  const projectUrl = Deno.env.get('SUPABASE_URL');
  const serviceKey = defaultSecret('SUPABASE_SECRET_KEYS', 'SUPABASE_SERVICE_ROLE_KEY');
  if (!projectUrl || !serviceKey) return json({ error: 'Storage is not configured' }, 503, responseOrigin);
  const insert = await fetch(`${projectUrl}/rest/v1/omalucy_submissions`, {
    method: 'POST',
    headers: {
      'apikey': serviceKey,
      'Authorization': `Bearer ${serviceKey}`,
      'Content-Type': 'application/json',
      'Prefer': 'return=minimal'
    },
    body: JSON.stringify({
      visitor_name: rawName || null,
      question,
      contribution,
      consent: true,
      status: 'pending'
    })
  });
  if (!insert.ok) {
    console.error('Omalucy submission insert failed:', insert.status);
    return json({ error: 'Could not save suggestion' }, 502, responseOrigin);
  }
  return json({ ok: true, status: 'pending' }, 201, responseOrigin);
});
