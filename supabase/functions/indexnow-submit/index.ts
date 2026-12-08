import { corsHeaders } from 'npm:@supabase/supabase-js@2/cors';

const HOST = 'www.aminofuellabs.com';
const KEY = '0d3f783948609bfb7e8904ff0ddf2db0d9f746822e1c866758a2e2912d82991a';
const KEY_LOCATION = `https://${HOST}/${KEY}.txt`;
const SITEMAP_URL = `https://${HOST}/sitemap.xml`;

async function getUrlsFromSitemap(): Promise<string[]> {
  const res = await fetch(SITEMAP_URL, { headers: { 'User-Agent': 'IndexNowSubmitter/1.0' } });
  const xml = await res.text();
  const matches = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)];
  return [...new Set(matches.map((m) => m[1].trim()))];
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });

  try {
    let urlList: string[] = [];
    if (req.method === 'POST') {
      const body = await req.json().catch(() => ({}));
      if (Array.isArray(body?.urls) && body.urls.length) {
        urlList = body.urls
          .filter((u: unknown): u is string => typeof u === 'string' && u.length <= 2048)
          .filter((u: string) => {
            try { const x = new URL(u); return x.protocol === 'https:' && x.host === HOST; } catch { return false; }
          })
          .slice(0, 10000);
        if (!urlList.length) {
          return new Response(JSON.stringify({ error: 'Only site URLs are allowed' }), {
            status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          });
        }
      }
    }
    if (!urlList.length) urlList = await getUrlsFromSitemap();
    if (!urlList.length) {
      return new Response(JSON.stringify({ error: 'No URLs found in sitemap' }), {
        status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    // IndexNow accepts max 10,000 URLs per request. Batch in 1000s to stay safe.
    const results: Array<{ batch: number; status: number; count: number }> = [];
    for (let i = 0; i < urlList.length; i += 1000) {
      const batch = urlList.slice(i, i + 1000);
      const resp = await fetch('https://api.indexnow.org/IndexNow', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json; charset=utf-8' },
        body: JSON.stringify({
          host: HOST,
          key: KEY,
          keyLocation: KEY_LOCATION,
          urlList: batch,
        }),
      });
      results.push({ batch: i / 1000 + 1, status: resp.status, count: batch.length });
    }

    return new Response(JSON.stringify({
      ok: true,
      totalUrls: urlList.length,
      keyLocation: KEY_LOCATION,
      results,
      note: 'IndexNow distributes to Bing, Yandex, Seznam, Naver. Status 200/202 = accepted.',
    }, null, 2), { headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
  } catch (err) {
    return new Response(JSON.stringify({ error: String(err) }), {
      status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});