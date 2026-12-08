const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Content-Type': 'application/xml; charset=utf-8',
  'Cache-Control': 'public, max-age=3600, s-maxage=86400',
};

const BASE_URL = 'https://www.aminofuellabs.com';

const publicPages = [
  { path: '/', priority: '1.0' },
  { path: '/shop', priority: '0.9' },
  { path: '/shop-by-peptide', priority: '0.9' },
  { path: '/about', priority: '0.8' },
  { path: '/blog', priority: '0.8' },
  { path: '/lab-reports', priority: '0.8' },
  { path: '/coa', priority: '0.8' },
  { path: '/contact', priority: '0.7' },
  { path: '/peptide-information', priority: '0.7' },
];

function generateSitemap(): string {
  const urls = publicPages.map((page) => `
  <url>
    <loc>${BASE_URL}${page.path}</loc>
    <priority>${page.priority}</priority>
  </url>`).join('');

  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls}
</urlset>`;
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const sitemap = generateSitemap();
    
    return new Response(sitemap, {
      headers: corsHeaders,
    });
  } catch (error) {
    console.error('Sitemap generation error:', error);
    return new Response(
      JSON.stringify({ error: 'Failed to generate sitemap' }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});