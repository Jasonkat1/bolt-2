import { corsHeaders } from 'npm:@supabase/supabase-js@2/cors';
import { createClient } from 'npm:@supabase/supabase-js@2.57.2';

const SITE = 'https://www.aminofuellabs.com';
const ALERT_TO = 'info@aminofuellabs.com';
const ALERT_FROM = 'Site Monitor <info@aminofuellabs.com>';

// [path, required-marker, min-bytes]
// Because the site is an SPA, all HTML routes return the same shell.
// We verify each route still serves the shell (id="root" + Amino Fuel)
// plus the static SEO assets render correctly.
const SHELL = 'id="root"';
const PAGES: Array<[string, string, number]> = [
  ['/', SHELL, 1000],
  ['/shop', SHELL, 1000],
  ['/cart', SHELL, 1000],
  ['/checkout', SHELL, 1000],
  ['/blog', SHELL, 1000],
  ['/lab-reports', SHELL, 1000],
  ['/about', SHELL, 1000],
  ['/faq', SHELL, 1000],
  ['/wholesale', SHELL, 1000],
  ['/buy/bpc-157', SHELL, 1000],
  ['/buy/retatrutide', SHELL, 1000],
  ['/buy/tirzepatide', SHELL, 1000],
  ['/buy/tb-500', SHELL, 1000],
  ['/sitemap.xml', '<urlset', 500],
  ['/robots.txt', 'Sitemap:', 50],
];

// Edge functions to ping (OPTIONS — reachability only, no side effects)
const FUNCTIONS = [
  'create-order',
  'create-payment',
  'send-transactional-email',
  'chat',
  'seo-sitemap',
  'seo-meta',
  'seo-structured-data',
  'prerender',
  'indexnow-submit',
];

const SUPABASE_URL = Deno.env.get('SUPABASE_URL')!;
const ANON = Deno.env.get('SUPABASE_ANON_KEY')!;
const LOVABLE_API_KEY = Deno.env.get('LOVABLE_API_KEY');
const RESEND_API_KEY = Deno.env.get('RESEND_API_KEY');
// Shared secret that lets this monitor pass the US-only geo block
// (it runs from a non-US server region).
const GEO_BYPASS = Deno.env.get('HEALTH_CHECK_BYPASS_SECRET');

type Result = { check: string; ok: boolean; detail: string };

async function checkPage(path: string, marker: string, minBytes: number): Promise<Result> {
  const url = `${SITE}${path}`;
  try {
    const r = await fetch(url, {
      headers: {
        'User-Agent': 'AminoFuel-HealthBot/1.0',
        ...(GEO_BYPASS ? { 'x-health-check-secret': GEO_BYPASS } : {}),
      },
      redirect: 'follow',
    });
    const body = await r.text();
    if (!r.ok) return { check: `PAGE ${path}`, ok: false, detail: `HTTP ${r.status}` };
    if (body.length < minBytes)
      return { check: `PAGE ${path}`, ok: false, detail: `Body too small (${body.length} bytes)` };
    if (!body.includes(marker))
      return { check: `PAGE ${path}`, ok: false, detail: `Missing marker "${marker}"` };
    return { check: `PAGE ${path}`, ok: true, detail: `OK ${r.status} ${body.length}b` };
  } catch (e) {
    return { check: `PAGE ${path}`, ok: false, detail: `Fetch error: ${(e as Error).message}` };
  }
}

async function checkFunction(name: string): Promise<Result> {
  const url = `${SUPABASE_URL}/functions/v1/${name}`;
  try {
    const r = await fetch(url, {
      method: 'OPTIONS',
      headers: { 'Access-Control-Request-Method': 'POST', Origin: SITE },
    });
    await r.text().catch(() => '');
    // OPTIONS should return 2xx (CORS preflight). 404 / 5xx = problem.
    if (r.status >= 500 || r.status === 404)
      return { check: `FN ${name}`, ok: false, detail: `HTTP ${r.status}` };
    return { check: `FN ${name}`, ok: true, detail: `OK ${r.status}` };
  } catch (e) {
    return { check: `FN ${name}`, ok: false, detail: `Fetch error: ${(e as Error).message}` };
  }
}

async function sendAlert(failures: Result[], all: Result[]) {
  if (!RESEND_API_KEY) {
    console.error('Missing RESEND_API_KEY — cannot send alert');
    return;
  }
  const rows = (rs: Result[]) =>
    rs.map((r) => `<tr><td style="padding:6px 10px;border-bottom:1px solid #eee">${r.ok ? '✅' : '❌'}</td><td style="padding:6px 10px;border-bottom:1px solid #eee;font-family:monospace">${r.check}</td><td style="padding:6px 10px;border-bottom:1px solid #eee;color:#555">${r.detail}</td></tr>`).join('');

  const html = `
    <div style="font-family:Arial,sans-serif;max-width:700px;margin:auto;padding:20px;color:#111">
      <h2 style="color:#b91c1c;margin:0 0 6px">Amino Fuel Labs — Site Health Check FAILED</h2>
      <p style="margin:0 0 14px;color:#555">${failures.length} of ${all.length} checks failed at ${new Date().toISOString()}</p>
      <h3 style="margin:18px 0 6px">Failures</h3>
      <table style="width:100%;border-collapse:collapse;font-size:14px">${rows(failures)}</table>
      <h3 style="margin:24px 0 6px">All checks</h3>
      <table style="width:100%;border-collapse:collapse;font-size:13px">${rows(all)}</table>
    </div>`;

  const subject = `🚨 AminoFuel site health: ${failures.length} failure(s)`;

  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${RESEND_API_KEY}`,
    },
    body: JSON.stringify({ from: ALERT_FROM, to: [ALERT_TO], subject, html }),
  });
  if (!res.ok) console.error('Resend alert failed:', res.status); // provider body may echo recipient addresses
}

// Retry a check up to 3 times with backoff — clears transient blips
// (cold starts, CDN hiccups) so only real, persistent failures alert.
async function withRetry(run: () => Promise<Result>): Promise<Result> {
  let last = await run();
  for (let attempt = 1; attempt < 3 && !last.ok; attempt++) {
    await new Promise((r) => setTimeout(r, attempt * 1500));
    const retried = await run();
    last = retried.ok
      ? { ...retried, detail: `${retried.detail} (recovered on retry ${attempt + 1})` }
      : retried;
  }
  return last;
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });

  // Require a shared secret so this endpoint cannot be enumerated publicly.
  // Accepts either the env secret (bearer) or the rotatable cron secret in
  // internal_config (x-cron-secret), which is what the daily 5am job uses.
  const expectedSecret = Deno.env.get('HEALTH_CHECK_SECRET');
  let cronSecret: string | null = null;
  try {
    const admin = createClient(SUPABASE_URL, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!);
    const { data } = await admin
      .from('internal_config').select('value').eq('key', 'site_health_secret').maybeSingle();
    cronSecret = (data?.value as string) ?? null;
  } catch (_e) { /* ignore */ }
  const auth = req.headers.get('authorization') ?? '';
  const provided = auth.toLowerCase().startsWith('bearer ') ? auth.slice(7).trim() : '';
  const headerSecret = req.headers.get('x-cron-secret')?.trim() ?? '';
  const authorized =
    (!!expectedSecret && provided === expectedSecret) ||
    (!!cronSecret && (headerSecret === cronSecret || provided === cronSecret));
  if (!authorized) {
    return new Response(JSON.stringify({ error: 'Unauthorized' }), {
      status: 401,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }

  const startedAt = new Date().toISOString();
  console.log(`[site-health-check] started ${startedAt}`);

  const pageResults = await Promise.all(
    PAGES.map(([p, m, b]) => withRetry(() => checkPage(p, m, b))),
  );
  const fnResults = await Promise.all(FUNCTIONS.map((f) => withRetry(() => checkFunction(f))));
  const all = [...pageResults, ...fnResults];
  const failures = all.filter((r) => !r.ok);

  // Self-heal: if the sitemap or robots file looked wrong, re-submit the
  // sitemap to search engines so indexing recovers without manual work.
  const seoBroken = failures.some((f) => f.check.includes('sitemap') || f.check.includes('robots'));
  if (seoBroken) {
    try {
      await fetch(`${SUPABASE_URL}/functions/v1/indexnow-submit`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', apikey: ANON, Authorization: `Bearer ${ANON}` },
        body: JSON.stringify({ urls: [`${SITE}/`, `${SITE}/shop`, `${SITE}/sitemap.xml`] }),
      });
      console.log('[site-health-check] re-submitted sitemap URLs to IndexNow');
    } catch (e) {
      console.error('[site-health-check] IndexNow resubmit failed:', (e as Error).message);
    }
  }

  console.log(`[site-health-check] ${all.length - failures.length}/${all.length} passed`);
  for (const f of failures) console.error(`[site-health-check] FAIL ${f.check}: ${f.detail}`);

  if (failures.length > 0) await sendAlert(failures, all);

  return new Response(
    JSON.stringify({
      startedAt,
      total: all.length,
      passed: all.length - failures.length,
      failed: failures.length,
      failures,
      results: all,
    }),
    { headers: { ...corsHeaders, 'Content-Type': 'application/json' } },
  );
});