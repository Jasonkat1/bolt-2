import { corsHeaders } from 'npm:@supabase/supabase-js@2/cors';

// Common search engine crawler user agents
const CRAWLER_USER_AGENTS = [
  'googlebot',
  'google-inspectiontool',
  'googleother',
  'google-extended',
  'bingbot',
  'slurp',
  'duckduckbot',
  'baiduspider',
  'yandexbot',
  'sogou',
  'exabot',
  'facebot',
  'facebookexternalhit',
  'ia_archiver',
  'twitterbot',
  'linkedinbot',
  'embedly',
  'quora link preview',
  'showyoubot',
  'outbrain',
  'pinterest',
  'applebot',
  'semrushbot',
  'ahrefsbot',
  'mj12bot',
  'petalbot',
  'dotbot',
  'rogerbot',
  'seznambot',
  'screaming frog',
  'gigabot',
  'robots',
  'google storebot',
];

const BASE_URL = 'https://www.aminofuellabs.com';

// Complete product catalog with SEO-optimized descriptions
const products = [
  { id: 1, slug: 'bpc-157', name: 'BPC-157 10mg', price: '$50.00', purity: '99.1%',
    description: 'Buy BPC-157 peptide 10mg with 99.1% purity. Research-grade Body Protective Compound for gut health, tendon repair & tissue healing. COA verified, fast USA shipping.' },
  { id: 2, slug: 'tb-500', name: 'TB-500 10mg', price: '$65.00', purity: '99.3%',
    description: 'Buy TB-500 peptide 10mg with 99.3% purity. Thymosin Beta-4 for wound healing, tissue repair & angiogenesis research. Lab-verified, COA included, fast US shipping.' },
  { id: 7, slug: 'aod-9604', name: 'AOD-9604 10mg', price: '$75.00', purity: '99.0%',
    description: 'Buy AOD-9604 peptide 10mg with 99.0% purity. Growth hormone fragment for fat metabolism & weight management research. COA verified, fast USA shipping.' },
  { id: 9, slug: 'aicar', name: 'AICAR 50mg', price: '$60.00', purity: '99.4%',
    description: 'Buy AICAR 50mg with 99.4% purity. AMPK activator for endurance & metabolic research. Lab-verified, COA included, fast US shipping.' },
  { id: 10, slug: 'ghk-cu', name: 'GHK-Cu 100mg', price: '$55.00', purity: '99.6%',
    description: 'Buy GHK-Cu copper peptide 100mg with 99.5% purity. Anti-aging peptide for collagen, skin regeneration & wound healing research. COA verified, fast USA shipping.' },
  { id: 11, slug: 'mots-c', name: 'MOTS-C', price: '$50.00', purity: '99.3%',
    description: 'Buy MOTS-c peptide with 99.3% purity. Mitochondrial peptide for exercise mimetic & metabolic research. Lab-verified, COA included, fast USA shipping.' },
  { id: 12, slug: 'retatrutide', name: 'Retatrutide', price: '$105.00', purity: '99.5%',
    description: 'Buy Retatrutide peptide 10mg with 99.5% purity. Triple agonist (GIP/GLP-1/glucagon) for metabolic & weight loss research. COA included, fast USA shipping.' },
  { id: 13, slug: 'retatrutide-30mg', name: 'Retatrutide 30mg', price: '$290.00', purity: '99.8%',
    description: 'Buy Retatrutide 30mg high-dose with 99.8% purity. Triple agonist for advanced metabolic & weight loss research. Lab-verified, COA included, USA shipping.' },
  { id: 14, slug: '5-amino-1mq', name: '5-Amino-1MQ', price: '$60.00', purity: '99.2%',
    description: 'Buy 5-Amino-1MQ 10mg with 99.2% purity. NNMT inhibitor for fat metabolism & body composition research. Lab-verified, COA included, USA shipping.' },
  { id: 15, slug: 'tirzepatide', name: 'Tirzepatide 10mg', price: '$100.00', purity: '99.9%',
    description: 'Buy Tirzepatide peptide 10mg with 99.9% purity. Dual GIP/GLP-1 receptor agonist for weight management & metabolic research. Lab-tested, COA included, USA shipping.' },
  { id: 17, slug: 'cjc-1295-ipamorelin', name: 'CJC-1295/Ipamorelin Blend', price: '$85.00', purity: '99.4%',
    description: 'Buy CJC-1295/Ipamorelin blend with 99.4% purity. Synergistic GHRH/GHRP stack for growth hormone research. COA verified, fast US shipping.' },
  { id: 18, slug: 'selank', name: 'Selank 10mg', price: '$60.00', purity: '99.1%',
    description: 'Buy Selank peptide 10mg with 99.1% purity. Anxiolytic nootropic peptide for stress reduction & cognitive research. Lab-verified, COA included, USA shipping.' },
  { id: 19, slug: 'semax', name: 'Semax 10mg', price: '$60.00', purity: '99.3%',
    description: 'Buy Semax nootropic peptide 10mg with 99.3% purity. BDNF enhancer for cognitive enhancement & neuroprotection. COA verified, fast US shipping.' },
  { id: 22, slug: 'epithalon', name: 'Epithalon 10mg', price: '$50.00', purity: '99.5%',
    description: 'Buy Epithalon peptide 10mg with 99.5% purity. Telomerase activator for longevity & anti-aging research. Lab-tested, COA included, USA shipping.' },
  { id: 21, slug: 'kpv', name: 'KPV 10mg', price: '$60.00', purity: '99.2%',
    description: 'Buy KPV peptide 10mg with 99.2% purity. Alpha-MSH fragment for anti-inflammatory & gut health research. COA verified, fast USA shipping.' },
  { id: 20, slug: 'nad-plus', name: 'NAD+ 500mg', price: '$115.00', purity: '99.8%',
    description: 'Buy NAD+ 500mg with 99.8% purity. Nicotinamide Adenine Dinucleotide for cellular energy & longevity research. Lab-tested, COA included, fast USA shipping.' },
  { id: 23, slug: 'vip', name: 'VIP 10mg', price: '$70.00', purity: '99.1%',
    description: 'Buy VIP peptide 10mg with 99.1% purity. Vasoactive intestinal peptide for immune & neuroprotection research. Lab-verified, COA included, USA shipping.' },
  { id: 24, slug: 'thymalin', name: 'Thymalin 10mg', price: '$60.00', purity: '99.3%',
    description: 'Buy Thymalin peptide 10mg with 99.3% purity. Thymic bioregulator for immune modulation & longevity research. COA verified, fast US shipping.' },
  { id: 25, slug: 'thymosin-alpha-1', name: 'Thymosin Alpha-1 10mg', price: '$80.00', purity: '99.5%',
    description: 'Buy Thymosin Alpha-1 10mg with 99.5% purity. Thymic peptide for immune modulation & viral defense research. COA verified, fast US shipping.' },
  { id: 26, slug: 'll-37', name: 'LL-37 10mg', price: '$60.00', purity: '99.4%',
    description: 'Buy LL-37 peptide 10mg with 99.4% purity. Antimicrobial cathelicidin for immune & wound healing research. Lab-verified, COA included, USA shipping.' },
  { id: 27, slug: 'ss-31', name: 'SS-31 (Elamipretide) 10mg', price: '$65.00', purity: '99.6%',
    description: 'Buy SS-31 Elamipretide 10mg with 99.6% purity. Mitochondria-targeted peptide for cellular energy & cardioprotection research. COA verified, USA shipping.' },
  { id: 28, slug: 'melanotan-1', name: 'Melanotan I 10mg', price: '$55.00', purity: '99.2%',
    description: 'Buy Melanotan I 10mg with 99.2% purity. Alpha-MSH analog for photoprotection & melanogenesis research. Lab-verified, COA included, USA shipping.' },
  { id: 29, slug: 'melanotan-2', name: 'Melanotan II 10mg', price: '$55.00', purity: '99.3%',
    description: 'Buy Melanotan II 10mg with 99.3% purity. Melanocortin peptide for tanning & melanogenesis research. COA verified, fast US shipping.' },
  { id: 36, slug: 'hmg', name: 'HMG 75IU', price: '$60.00', purity: '99.1%',
    description: 'Buy HMG 75IU with 99.1% purity. Human menopausal gonadotropin for fertility research. Lab-verified, COA included, fast USA shipping.' },
  { id: 31, slug: 'ara-290', name: 'ARA-290 10mg', price: '$70.00', purity: '99.2%',
    description: 'Buy ARA-290 peptide 10mg with 99.2% purity. EPO-derived peptide for neuropathy, tissue repair & inflammation research. COA verified, USA shipping.' },
  { id: 32, slug: 'tesamorelin', name: 'Tesamorelin 10mg', price: '$90.00', purity: '99.5%',
    description: 'Buy Tesamorelin peptide 10mg with 99.5% purity. GHRH analog for growth hormone, visceral fat & body composition research. Lab-verified, COA included, fast shipping.' },
  { id: 33, slug: 'hgh', name: 'HGH', price: '$750.00', purity: '99.3%',
    description: 'Buy HGH 100IU kit with 99.3% purity. Recombinant human growth hormone for anti-aging & performance research. Lab-verified, COA included, USA shipping.' },
  { id: 34, slug: 'slu-pp-322', name: 'SLU-PP-322 10mg', price: '$70.00', purity: '99.3%',
    description: 'Buy SLU-PP-322 peptide 10mg with 99.3% purity. Cyclic peptide analog for glucose & lipid metabolism research. COA verified, fast US shipping.' },
  { id: 35, slug: 'hcg', name: 'HCG 5000IU', price: '$60.00', purity: '99.5%',
    description: 'Buy HCG 5000IU with 99.5% purity. Human chorionic gonadotropin for fertility & endocrine research. COA verified, fast US shipping.' },
  { id: 999, slug: 'bac-water', name: 'Reconstitution BA Water & syringes', price: '$37.99', purity: 'USP Grade',
    description: 'Buy Peptide Reconstitution BA Water & syringes with BAC reconstitution water and syringes. USP-grade sterile BAC water. Fast USA shipping.' },
  { id: 37, slug: 'mots-c-40mg', name: 'MOTS-C 40mg', price: '$150.00', purity: '99.3%',
    description: 'Buy MOTS-C 40mg high-dose with 99.3% purity. Mitochondrial peptide for extended metabolic & exercise research protocols. COA verified, USA shipping.' },
  { id: 100, slug: 'dsip', name: 'DSIP 15mg', price: '$50.00', purity: '99.3%',
    description: 'Buy DSIP delta sleep-inducing peptide 15mg with 99.3% purity. Neuropeptide for sleep regulation & stress research. Lab-verified, COA included, USA shipping.' },
  { id: 4, slug: 'pt-141', name: 'PT-141 10mg', price: '$50.00', purity: '99.2%',
    description: 'Buy PT-141 Bremelanotide 10mg with 99.2% purity. Melanocortin receptor agonist for research. COA verified, fast USA shipping.' },
];

// Create product lookup maps for O(1) access
const productBySlug = new Map(products.map(p => [p.slug, p]));
const productById = new Map(products.map(p => [p.id.toString(), p]));

/** Legacy slug spellings that resolve onto a canonical /buy/:slug page. */
const SLUG_ALIASES: Record<string, string> = {
  nad: 'nad-plus',
  epitalon: 'epithalon',
  'slu-pp-332': 'slu-pp-322',
  melanotan: 'melanotan-2',
  'cjc-1295': 'cjc-1295-ipamorelin',
  ipamorelin: 'cjc-1295-ipamorelin',
  bremelanotide: 'pt-141',
};

function canonicalBuySlug(raw: string): string | null {
  const slug = raw.replace(/^\/+|\/+$/g, '').toLowerCase();
  if (!slug) return null;
  const resolved = SLUG_ALIASES[slug] ?? slug;
  return productBySlug.has(resolved) ? resolved : null;
}

/**
 * Legacy product URL patterns that must answer with a real HTTP 301 to the
 * canonical /buy/:slug page instead of a 200 + meta-refresh document.
 * Returns the canonical path, or null when the path is already canonical.
 */
function legacyRedirectTarget(path: string): string | null {
  const clean = path.replace(/\/+$/, '').toLowerCase() || '/';
  const patterns: RegExp[] = [
    /^\/peptides\/(.+)$/,
    /^\/product\/(.+)$/,
    /^\/products\/(.+)$/,
    /^\/buy-(.+)$/,
    /^\/(.+)-research-peptide$/,
  ];
  for (const re of patterns) {
    const m = clean.match(re);
    if (!m) continue;
    const slug = canonicalBuySlug(m[1]);
    if (slug) return `/buy/${slug}`;
  }
  // Alias spellings served under /buy/
  const buyMatch = clean.match(/^\/buy\/(.+)$/);
  if (buyMatch) {
    const raw = buyMatch[1];
    const slug = canonicalBuySlug(raw);
    if (slug && slug !== raw) return `/buy/${slug}`;
  }
  return null;
}

function isCrawler(userAgent: string): boolean {
  const lowerUA = userAgent.toLowerCase();
  return CRAWLER_USER_AGENTS.some(crawler => lowerUA.includes(crawler));
}

function generateProductListHTML(): string {
  return products.slice(0, 20).map((p) => `
    <article itemscope itemtype="https://schema.org/Product">
      <h3 itemprop="name">${p.name}</h3>
      <p itemprop="description">${p.description}</p>
      <span itemprop="offers" itemscope itemtype="https://schema.org/Offer">
        <span itemprop="price" content="${p.price.replace('$', '')}">${p.price}</span>
        <meta itemprop="priceCurrency" content="USD" />
        <link itemprop="availability" href="https://schema.org/InStock" />
      </span>
      <a href="${BASE_URL}/coa/${p.id}" itemprop="url">View Product</a>
    </article>
  `).join('\n');
}

function generateHomePageHTML(): string {
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Buy Research Peptides Online | Amino Fuel Labs</title>
  <meta name="description" content="Buy lab tested peptides, #1 US supplier. GLP-1-3, Retatrutide Tirz, Glow stack, BPC-157, TB-500, GHK-Cu, MOTS-c, NAD+. 99%+ purity, COA, fast shipping.">
  <meta name="keywords" content="lab tested peptides, best priced peptides, pharmaceutical grade peptides, buy peptides online, research peptides USA, peptide supplier, BPC-157, TB-500, Tirzepatide, GHK-Cu, high purity peptides, peptides for sale, pharma grade peptides">
  <link rel="canonical" href="${BASE_URL}">
  
  <!-- Open Graph -->
  <meta property="og:title" content="Buy Research Peptides Online | Amino Fuel Labs">
  <meta property="og:description" content="Buy lab tested peptides, #1 US supplier. GLP-1-3, Retatrutide Tirz, Glow stack, BPC-157, TB-500, GHK-Cu, MOTS-c, NAD+. 99%+ purity, COA, fast shipping.">
  <meta property="og:url" content="${BASE_URL}">
  <meta property="og:type" content="website">
  <meta property="og:site_name" content="Amino Fuel Labs">
  <meta property="og:image" content="${BASE_URL}/og-image.png">
  
  <!-- Twitter Card -->
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="Lab Tested Peptides | Best Priced Pharmaceutical Grade | Amino Fuel Labs">
  <meta name="twitter:image" content="${BASE_URL}/og-image.png">
  
  <!-- Schema.org Organization -->
  <script type="application/ld+json">
  {
    "@context": "https://schema.org",
    "@type": "Organization",
    "name": "Amino Fuel Labs",
    "url": "${BASE_URL}",
    "logo": {
      "@type": "ImageObject",
      "url": "${BASE_URL}/og-image.png",
      "representativeOfPage": true
    },
    "description": "America's most trusted lab tested, pharmaceutical grade peptide supplier with the best prices",
    "sameAs": ["https://www.instagram.com/aminofuellab"],
    "contactPoint": {
      "@type": "ContactPoint",
      "email": "info@aminofuellabs.com",
      "contactType": "customer service"
    }
  }
  </script>
</head>
<body>
  <header>
    <nav>
      <a href="${BASE_URL}">Home</a>
      <a href="${BASE_URL}/#products">Products</a>
      <a href="${BASE_URL}/blog">Blog</a>
      <a href="${BASE_URL}/coa">COA</a>
      <a href="mailto:info@aminofuellabs.com">Contact</a>
    </nav>
  </header>
  
  <main>
    <section id="hero">
      <h1>Buy Lab Tested, Pharmaceutical Grade Peptides | Best Priced Peptides Online</h1>
      <p>America's most trusted lab tested peptide supplier. Pharmaceutical grade, third-party verified, COA included with every order. Best prices guaranteed with same-day shipping.</p>
    </section>
    
    <section id="products" itemscope itemtype="https://schema.org/ItemList">
      <h2>Research Peptides for Sale</h2>
      <p itemprop="description">Browse our complete catalog of 99%+ purity research peptides including BPC-157, TB-500, Tirzepatide, GHK-Cu, Semaglutide, and more.</p>
      ${generateProductListHTML()}
    </section>
    
    <section id="benefits">
      <h2>Why Choose Amino Fuel Labs?</h2>
      <ul>
        <li><strong>99%+ Purity</strong> - All peptides verified by third-party HPLC and Mass Spectrometry testing</li>
        <li><strong>COA Included</strong> - Certificate of Analysis provided with every order</li>
        <li><strong>Same-Day Shipping</strong> - Orders placed before 2PM EST ship same day</li>
        <li><strong>USA-Based</strong> - Domestic shipping from our US facility</li>
        <li><strong>Secure Checkout</strong> - Encrypted payment processing</li>
        <li><strong>Research Grade</strong> - For laboratory and research use only</li>
      </ul>
    </section>
    
    <section id="popular-peptides">
      <h2>Popular Research Peptides</h2>
      <article>
        <h3><a href="${BASE_URL}/buy/bpc-157">BPC-157 (Body Protection Compound)</a></h3>
        <p>BPC-157 is a pentadecapeptide consisting of 15 amino acids. It's one of our most popular research peptides for tissue repair and healing studies.</p>
      </article>
      <article>
        <h3><a href="${BASE_URL}/buy/tb-500">TB-500 (Thymosin Beta-4 Fragment)</a></h3>
        <p>TB-500 is a synthetic fraction of thymosin beta-4 used extensively in muscle regeneration and recovery research.</p>
      </article>
      <article>
        <h3><a href="${BASE_URL}/buy/retatrutide">Retatrutide (Triple Agonist)</a></h3>
        <p>Retatrutide is a novel triple agonist (GIP/GLP-1/glucagon) for advanced metabolic and weight management research.</p>
      </article>
      <article>
        <h3>Tirzepatide (GIP/GLP-1 Dual Agonist)</h3>
        <p>Tirzepatide is a dual glucose-dependent insulinotropic polypeptide (GIP) and glucagon-like peptide-1 (GLP-1) receptor agonist for metabolic research.</p>
      </article>
      <article>
        <h3>GHK-Cu (Copper Peptide)</h3>
        <p>GHK-Cu is a naturally occurring copper complex of the tripeptide glycyl-L-histidyl-L-lysine used in anti-aging and skin regeneration research.</p>
      </article>
    </section>
    
    <section id="faq" itemscope itemtype="https://schema.org/FAQPage">
      <h2>Frequently Asked Questions</h2>
      <div itemscope itemprop="mainEntity" itemtype="https://schema.org/Question">
        <h3 itemprop="name">What purity are your peptides?</h3>
        <div itemscope itemprop="acceptedAnswer" itemtype="https://schema.org/Answer">
          <p itemprop="text">All our peptides are verified at 99%+ purity through third-party HPLC and Mass Spectrometry testing. COA included with every order.</p>
        </div>
      </div>
      <div itemscope itemprop="mainEntity" itemtype="https://schema.org/Question">
        <h3 itemprop="name">How fast do you ship?</h3>
        <div itemscope itemprop="acceptedAnswer" itemtype="https://schema.org/Answer">
          <p itemprop="text">Orders placed before 2PM EST ship same day. We offer priority and express shipping options for faster delivery.</p>
        </div>
      </div>
      <div itemscope itemprop="mainEntity" itemtype="https://schema.org/Question">
        <h3 itemprop="name">Are your peptides for human use?</h3>
        <div itemscope itemprop="acceptedAnswer" itemtype="https://schema.org/Answer">
          <p itemprop="text">Our peptides are sold for research and laboratory use only. They are not intended for human consumption or medical use.</p>
        </div>
      </div>
    </section>
  </main>
  
  <footer>
    <p>&copy; 2025 Amino Fuel Labs. All rights reserved. Research peptides for laboratory use only.</p>
    <nav>
      <a href="${BASE_URL}">Home</a>
      <a href="${BASE_URL}/#products">Products</a>
      <a href="${BASE_URL}/blog">Research Blog</a>
      <a href="${BASE_URL}/coa">Certificates of Analysis</a>
      <a href="mailto:info@aminofuellabs.com">Contact Us</a>
    </nav>
  </footer>
</body>
</html>`;
}

const ALL_BLOG_POSTS: Array<{
  slug: string; title: string; description: string;
  image: string; publishedAt: string; keywords: string;
}> = [
  {
    slug: "therapeutic-peptides-healthy-aging-gerontology-2026",
    title: "Healthy Aging Peptides: BPC-157, GHK-Cu, NAD+ Stack",
    description: "2026 healthy aging peptide toolkit: BPC-157, TB-500, GHK-Cu, NAD+, 5-Amino-1MQ, MOTS-c. How researchers build stacks for the hallmarks of aging.",
    image: "https://images.unsplash.com/photo-1559757175-5700dde675bc?w=800&h=400&fit=crop",
    publishedAt: "2026-04-28",
    keywords: "healthy aging peptides, buy BPC-157, buy TB-500, buy GHK-Cu, peptide gerontology, longevity peptide stack, hallmarks of aging, research peptides 2026",
  },
  {
    slug: "nad-plus-peptides-cellular-regulators-2026-frontier",
    title: "NAD+ Peptides 2026: Cellular Regulator Frontier",
    description: "NAD+ is now studied as an informational molecule. 2026 research on NAD+ peptides, sirtuins, DNA repair, and the 5-Amino-1MQ / MOTS-c stack.",
    image: "https://images.unsplash.com/photo-1530026405186-ed1f139313f8?w=800&h=400&fit=crop",
    publishedAt: "2026-04-22",
    keywords: "buy NAD+, NAD+ peptide, NAD+ longevity, sirtuin research, 5-Amino-1MQ NAD+, MOTS-c NAD+, NAD+ DNA repair, longevity peptides 2026, NNMT inhibitor",
  },
  {
    slug: "glp1-agonists-longevity-metabolic-research-2026",
    title: "GLP-1, Tirzepatide & Retatrutide for Longevity 2026",
    description: "GLP-1, Tirzepatide & Retatrutide are reshaping metabolic longevity research in 2026. Mechanisms, comparative data, and sourcing guidance.",
    image: "https://images.unsplash.com/photo-1576086213369-97a306d36557?w=800&h=400&fit=crop",
    publishedAt: "2026-04-18",
    keywords: "GLP-1 longevity, Tirzepatide longevity, Retatrutide longevity, buy Tirzepatide, buy Retatrutide, metabolic longevity peptides, visceral fat research, GLP-1 GIP glucagon, longevity pharmacology 2026",
  },
  {
    slug: "ghk-cu-bpc-157-tb-500-multi-peptide-wound-healing-review-2026",
    title: "GHK-Cu, BPC-157 & TB-500 Wound Healing Review 2026",
    description: "2026 review: GHK-Cu + BPC-157 + TB-500 multi-peptide stack for wound healing and tissue repair. Mechanisms, comparative data, sourcing guidance.",
    image: "https://images.unsplash.com/photo-1581595220892-b0739db3ba8c?w=800&h=400&fit=crop",
    publishedAt: "2026-04-15",
    keywords: "GHK-Cu BPC-157 TB-500, buy BPC-157, buy TB-500, buy GHK-Cu, wound healing peptides, regenerative peptide stack, multi peptide complex, tissue repair 2026",
  },
  {
    slug: "retatrutide-transcend-t2d-1-phase-3-results-2026",
    title: "Retatrutide Phase 3 Results 2026 | TRANSCEND-T2D-1",
    description: "Retatrutide TRANSCEND-T2D-1 Phase 3 results: 2.0% A1C reduction, 16.8% weight loss. 2026 research analysis. Buy Retatrutide 10mg with COA.",
    image: "https://images.unsplash.com/photo-1559757148-5c350d0d3c56?w=800&h=400&fit=crop",
    publishedAt: "2026-04-10",
    keywords: "Retatrutide TRANSCEND-T2D-1, Retatrutide phase 3 results, buy Retatrutide, Retatrutide 2026, LY3437943, triple agonist, GLP-1 GIP glucagon, Retatrutide vs Tirzepatide, research peptides 2026",
  },
  {
    slug: "oral-semaglutide-soul-trial-cardiovascular-outcomes-2026",
    title: "SOUL Trial: Oral Semaglutide CV Outcomes 2026",
    description: "SOUL trial: oral semaglutide reduced MACE in T2D patients with ASCVD or CKD. 2026 implications for oral GLP-1, Tirzepatide, and Retatrutide research.",
    image: "https://images.unsplash.com/photo-1606206873764-fd15e242df52?w=800&h=400&fit=crop",
    publishedAt: "2026-02-08",
    keywords: "SOUL trial, oral semaglutide, semaglutide cardiovascular, GLP-1 oral, buy Tirzepatide, buy Retatrutide, incretin oral bioavailability, GLP-1 CKD ASCVD",
  },
  {
    slug: "5-amino-1mq-nnmt-inhibitor-research-guide",
    title: "5-Amino-1MQ: NNMT Inhibitor Research Guide for Body Composition & Metabolism 2026",
    description: "Buy 5-Amino-1MQ for research. Complete 2026 guide to NNMT inhibitor science, adipocyte energy expenditure, NAD+ preservation, and body composition research.",
    image: "https://images.unsplash.com/photo-1559757175-5700dde675bc?w=800&h=400&fit=crop",
    publishedAt: "2026-02-03",
    keywords: "5-Amino-1MQ, buy 5-Amino-1MQ, NNMT inhibitor, NAD+ research, adipocyte metabolism, body composition peptide, research peptides USA, metabolic research",
  },
  {
    slug: "what-is-bpc-157-complete-guide",
    title: "BPC-157 Peptide: Complete Guide to Buy & Research in 2026",
    description: "Buy BPC-157 peptide online. Complete 2026 guide covering structure, research applications, and where to buy high-purity BPC-157. 99%+ purity with COA.",
    image: "https://images.unsplash.com/photo-1532187863486-abf9dbad1b69?w=800&h=400&fit=crop",
    publishedAt: "2026-02-01",
    keywords: "buy BPC-157, BPC-157 peptide, BPC-157 for sale, where to buy peptides, peptide research, body protection compound, regenerative research, research peptides USA, buy peptides online",
  },
  {
    slug: "tb-500-thymosin-beta-4-research-overview",
    title: "Buy TB-500 Peptide: Thymosin Beta-4 Research Guide 2026",
    description: "Buy TB-500 peptide online. Complete guide to Thymosin Beta-4 research applications, molecular profile, and where to buy TB-500 with 99%+ purity.",
    image: "https://images.unsplash.com/photo-1576086213369-97a306d36557?w=800&h=400&fit=crop",
    publishedAt: "2026-02-01",
    keywords: "buy TB-500, TB-500 peptide, TB-500 for sale, Thymosin Beta-4, buy peptides online, cell migration research, tissue repair peptides, research peptides USA",
  },
  {
    slug: "ghk-cu-copper-peptide-research",
    title: "Buy GHK-Cu Peptide: Copper Peptide Research Guide 2026",
    description: "Buy GHK-Cu copper peptide online. Complete guide to copper peptide research, skin biology applications, and where to buy GHK-Cu with 99%+ purity.",
    image: "https://images.unsplash.com/photo-1530026405186-ed1f139313f8?w=800&h=400&fit=crop",
    publishedAt: "2026-02-01",
    keywords: "buy GHK-Cu, GHK-Cu peptide, copper peptide for sale, buy copper peptide, skin research peptides, collagen synthesis, research peptides online, peptide supplier USA",
  },
  {
    slug: "tirzepatide-dual-agonist-glp1-gip-research",
    title: "Tirzepatide: The Dual GLP-1/GIP Agonist Advancing Metabolic Science",
    description: "Research guide on Tirzepatide dual GLP-1/GIP agonist. Explore its mechanism, clinical evidence, and advantages in metabolic and obesity research.",
    image: "https://images.unsplash.com/photo-1582719471384-894fbb16e074?w=800&h=400&fit=crop",
    publishedAt: "2026-02-01",
    keywords: "Tirzepatide, dual agonist, GLP-1, GIP, Mounjaro, Zepbound, metabolic research",
  },
  {
    slug: "glp1-peptides-comprehensive-comparison",
    title: "GLP-1 Peptides: A Comprehensive Research Comparison",
    description: "Complete comparison of GLP-1 peptides from single to triple agonists. Understand Semaglutide, Tirzepatide, Retatrutide and the evolution of incretin research.",
    image: "https://images.unsplash.com/photo-1614935151651-0bea6508db6b?w=800&h=400&fit=crop",
    publishedAt: "2026-01-28",
    keywords: "GLP-1 comparison, incretin peptides, Semaglutide, Tirzepatide, Retatrutide, metabolic research, weight loss peptides",
  },
  {
    slug: "aod-9604-fat-metabolism-research-guide",
    title: "AOD-9604: The Fat Metabolism Peptide - Complete Research Guide",
    description: "Complete research guide on AOD-9604 peptide. Learn about its fat metabolism effects, molecular profile, and laboratory protocols for metabolic research.",
    image: "https://images.unsplash.com/photo-1559757175-5700dde675bc?w=800&h=400&fit=crop",
    publishedAt: "2026-01-25",
    keywords: "AOD-9604, fat metabolism, lipolysis, metabolic peptide, growth hormone fragment, research peptides",
  },
  {
    slug: "buy-tirzepatide-peptide-dual-agonist-research-guide",
    title: "Buy Tirzepatide Peptide: Dual GLP-1/GIP Agonist Research Guide 2026",
    description: "Buy Tirzepatide peptide online. Complete 2026 guide to dual GLP-1/GIP agonist research, metabolic studies, and where to buy Tirzepatide with 99%+ purity.",
    image: "https://images.unsplash.com/photo-1585435557343-3b092031a831?w=800&h=400&fit=crop",
    publishedAt: "2026-01-23",
    keywords: "buy Tirzepatide, Tirzepatide peptide, Tirzepatide for sale, dual agonist, GLP-1 GIP, Mounjaro research, metabolic peptide, buy peptides online, weight loss research",
  },
  {
    slug: "buy-mots-c-peptide-mitochondrial-research-guide",
    title: "Buy MOTS-c Peptide: Mitochondrial-Derived Peptide Research Guide 2026",
    description: "Buy MOTS-c peptide online. Complete 2026 guide to mitochondrial-derived peptide research, metabolic studies, and where to buy MOTS-c with 99%+ purity.",
    image: "https://images.unsplash.com/photo-1628595351029-c2bf17511435?w=800&h=400&fit=crop",
    publishedAt: "2026-01-23",
    keywords: "buy MOTS-c, MOTS-c peptide, MOTS-c for sale, mitochondrial peptide, mitokine research, metabolic research, longevity peptide, buy peptides online, exercise mimetic",
  },
  {
    slug: "buy-nad-plus-peptide-longevity-research-guide",
    title: "Buy NAD+ Peptide: Complete Longevity & Cellular Research Guide 2026",
    description: "Buy NAD+ for research. Complete 2026 guide to nicotinamide adenine dinucleotide, sirtuin activation, longevity studies, and where to buy high-purity NAD+ online.",
    image: "https://images.unsplash.com/photo-1530026405186-ed1f139313f8?w=800&h=400&fit=crop",
    publishedAt: "2026-01-22",
    keywords: "buy NAD+, NAD+ peptide, NAD+ for sale, longevity research, sirtuin activation, cellular energy, anti-aging research, buy peptides online, NAD metabolism",
  },
  {
    slug: "glp1-peptides-dementia-real-world-evidence-2026",
    title: "GLP-1 & Dementia: 2026 Real-World Evidence",
    description: "January 2026 target-trial emulation: Tirzepatide and semaglutide associated with reduced dementia risk vs SGLT2 inhibitors. Buy Tirzepatide research-grade.",
    image: "https://images.unsplash.com/photo-1559757175-7cb036bd4d31?w=800&h=400&fit=crop",
    publishedAt: "2026-01-22",
    keywords: "GLP-1 dementia, Tirzepatide dementia, semaglutide dementia, buy Tirzepatide, GLP-1 cognition, incretin neuroprotection, Tirzepatide brain, GLP-1 Alzheimer 2026",
  },
  {
    slug: "buy-retatrutide-peptide-triple-agonist-research-guide",
    title: "Buy Retatrutide Peptide: Triple Agonist Research Guide 2026",
    description: "Buy Retatrutide peptide online. Complete 2026 guide to triple agonist research, GLP-1/GIP/Glucagon receptor studies, and where to buy Retatrutide with 99%+ purity.",
    image: "https://images.unsplash.com/photo-1576086213369-97a306d36557?w=800&h=400&fit=crop",
    publishedAt: "2026-01-21",
    keywords: "buy Retatrutide, Retatrutide peptide, Retatrutide for sale, triple agonist, GLP-1 GIP Glucagon, metabolic research peptide, weight loss research, buy peptides online, incretin research",
  },
  {
    slug: "peptide-purity-testing-hplc-mass-spec",
    title: "Understanding Peptide Purity: HPLC and Mass Spectrometry Testing",
    description: "Learn about peptide purity testing methods including HPLC and mass spectrometry. Understand COA documentation and quality standards.",
    image: "https://images.unsplash.com/photo-1582719471384-894fbb16e074?w=800&h=400&fit=crop",
    publishedAt: "2026-01-20",
    keywords: "peptide purity, HPLC testing, mass spectrometry, COA, quality control, research peptides",
  },
  {
    slug: "cjc-1295-ipamorelin-synergy-research",
    title: "CJC-1295 and Ipamorelin: The Science of Synergistic Growth Hormone Release",
    description: "Research guide on CJC-1295 and Ipamorelin synergy. Learn how these peptides work together for enhanced growth hormone release in research settings.",
    image: "https://images.unsplash.com/photo-1576086213369-97a306d36557?w=800&h=400&fit=crop",
    publishedAt: "2026-01-20",
    keywords: "CJC-1295, Ipamorelin, growth hormone, GHRH, ghrelin receptor, peptide synergy",
  },
  {
    slug: "buy-aod-9604-peptide-fat-metabolism-research-guide",
    title: "Buy AOD-9604 Peptide: Complete Fat Metabolism Research Guide 2026",
    description: "Buy AOD-9604 peptide online. Complete 2026 guide to HGH fragment 177-191 research, fat metabolism studies, and where to buy AOD-9604 with 99%+ purity.",
    image: "https://images.unsplash.com/photo-1559757175-0eb30cd8c063?w=800&h=400&fit=crop",
    publishedAt: "2026-01-20",
    keywords: "buy AOD-9604, AOD-9604 peptide, AOD-9604 for sale, HGH fragment, fat metabolism peptide, lipolysis research, metabolic peptides, buy peptides online, research peptides USA",
  },
  {
    slug: "tesamorelin-ghrh-analog-research-guide",
    title: "Tesamorelin: FDA-Recognized GHRH Analog for Lipodystrophy Research",
    description: "Comprehensive research guide on Tesamorelin GHRH analog. Explore its FDA-recognized status, mechanism of action, and applications in lipodystrophy research.",
    image: "https://images.unsplash.com/photo-1579165466741-7f35e4755182?w=800&h=400&fit=crop",
    publishedAt: "2026-01-18",
    keywords: "Tesamorelin, GHRH analog, lipodystrophy, growth hormone, visceral fat, metabolic research",
  },
  {
    slug: "peptide-storage-handling-best-practices",
    title: "Peptide Storage and Handling: Best Practices for Researchers",
    description: "Essential guide to peptide storage and handling. Learn proper reconstitution, storage conditions, and best practices for research peptides.",
    image: "https://images.unsplash.com/photo-1579165466741-7f35e4755182?w=800&h=400&fit=crop",
    publishedAt: "2026-01-15",
    keywords: "peptide storage, peptide handling, reconstitution, laboratory methods, research protocols",
  },
  {
    slug: "dsip-delta-sleep-inducing-peptide-research",
    title: "DSIP: Delta Sleep-Inducing Peptide Research and Applications",
    description: "Research guide on DSIP (Delta Sleep-Inducing Peptide). Explore its effects on sleep architecture, stress response, and endocrine function in research settings.",
    image: "https://images.unsplash.com/photo-1541781774459-bb2af2f05b55?w=800&h=400&fit=crop",
    publishedAt: "2026-01-15",
    keywords: "DSIP, delta sleep, sleep peptide, stress research, circadian rhythm, nonapeptide",
  },
  {
    slug: "surpass-cvot-tirzepatide-vs-dulaglutide-cardiorenal-2026",
    title: "SURPASS-CVOT 2026: Tirzepatide vs Dulaglutide",
    description: "SURPASS-CVOT 2026 head-to-head: Tirzepatide noninferior to dulaglutide on MACE, superior on weight, A1C, and cardiorenal markers. Buy Tirzepatide research-grade.",
    image: "https://images.unsplash.com/photo-1582719471384-894fbb16e074?w=800&h=400&fit=crop",
    publishedAt: "2026-01-15",
    keywords: "SURPASS-CVOT, Tirzepatide vs dulaglutide, buy Tirzepatide, Tirzepatide cardiovascular, Tirzepatide cardiorenal, GLP-1 GIP CVOT 2026, incretin head to head, Tirzepatide JAMA Cardiology",
  },
  {
    slug: "ara-290-innate-repair-receptor-research",
    title: "ARA-290: The Selective Innate Repair Receptor Agonist",
    description: "Comprehensive guide to ARA-290 peptide research. Explore its selective innate repair receptor activation, neuroprotective effects, and tissue repair applications.",
    image: "https://images.unsplash.com/photo-1530026405186-ed1f139313f8?w=800&h=400&fit=crop",
    publishedAt: "2026-01-12",
    keywords: "ARA-290, innate repair receptor, neuropathy, tissue repair, EPO derivative, neuroprotection",
  },
  {
    slug: "mots-c-benefits-mitochondrial-peptide",
    title: "MOTS-c Benefits: The Mitochondrial Peptide Transforming Metabolic and Anti-Aging Research",
    description: "Explore MOTS-c benefits in metabolic and anti-aging research. Learn about exercise mimetic effects, cellular energy, fat loss, and research-grade MOTS-c at 99%+ purity.",
    image: "https://images.unsplash.com/photo-1532187863486-abf9dbad1b69?w=800&h=400&fit=crop",
    publishedAt: "2026-05-23",
    keywords: "MOTS-c benefits, mitochondrial peptide, MOTS-c research, metabolic peptide, anti-aging peptide, exercise mimetic, buy MOTS-c, research peptides",
  },
  {
    slug: "wolverine-stack-bpc-157-tb-500-research",
    title: "The Wolverine Stack: BPC-157 and TB-500 Research Overview",
    description: "The Wolverine Stack pairs BPC-157 and TB-500, two research peptides frequently studied together in animal models for tissue repair and recovery pathways.",
    image: "https://images.unsplash.com/photo-1532187863486-abf9dbad1b69?w=800&h=400&fit=crop",
    publishedAt: "2026-05-23",
    keywords: "wolverine stack, BPC-157 and TB-500, BPC-157 TB-500 stack, buy BPC-157, buy TB-500, peptide stack for healing, tissue repair peptides, research peptides",
  },
  {
    slug: "ghk-cu-copper-peptide-glow-stack",
    title: "GHK-Cu Copper Peptide: The Science Behind the Glow Stack",
    description: "Discover the science behind GHK-Cu, the most studied peptide in skin and tissue research, and how it powers the Glow Stack for collagen, antioxidant, and tissue remodeling studies.",
    image: "https://images.unsplash.com/photo-1532187863486-abf9dbad1b69?w=800&h=400&fit=crop",
    publishedAt: "2026-05-23",
    keywords: "GHK-Cu, copper peptide, GHK-Cu peptide, glow stack, collagen research, peptide research, skin peptide, buy GHK-Cu, research peptides",
  },
  {
    slug: "retatrutide-benefits-triple-agonist-weight-loss-research",
    title: "Retatrutide Benefits: Why This Triple Agonist Peptide Is Dominating Weight Loss Research",
    description: "Discover why retatrutide is dominating weight loss research. Explore triple agonist benefits, clinical trial results, and how it compares to tirzepatide.",
    image: "https://images.unsplash.com/photo-1532187863486-abf9dbad1b69?w=800&h=400&fit=crop",
    publishedAt: "2026-05-23",
    keywords: "retatrutide benefits, retatrutide research, triple agonist peptide, weight loss research, GLP-1 GIP glucagon, buy retatrutide, retatrutide vs tirzepatide, metabolic research peptides",
  },
  {
    slug: "aod9604-benefits-fat-burning-hgh-fragment",
    title: "AOD9604 Benefits: The Fat-Burning HGH Fragment for Metabolic Research",
    description: "Discover AOD9604, the synthetic HGH fragment peptide studied for targeted fat metabolism, lipolysis, and body composition research without IGF-1 elevation.",
    image: "https://images.unsplash.com/photo-1532187863486-abf9dbad1b69?w=800&h=400&fit=crop",
    publishedAt: "2026-05-23",
    keywords: "AOD9604 benefits, AOD 9604, HGH fragment, fat burning peptide, lipolysis peptide, metabolic research, buy AOD9604, research peptides",
  },
  {
    slug: "5-amino-1mq-benefits-nnmt-inhibitor-fat-loss-longevity",
    title: "5-Amino-1MQ Benefits: The NNMT Inhibitor Revolutionizing Fat Loss and Longevity Research",
    description: "Discover 5-Amino-1MQ, the potent NNMT inhibitor transforming metabolic and anti-aging research with dramatic fat loss, improved insulin sensitivity, and NAD+ boosting effects.",
    image: "https://images.unsplash.com/photo-1532187863486-abf9dbad1b69?w=800&h=400&fit=crop",
    publishedAt: "2026-05-23",
    keywords: "5-Amino-1MQ benefits, NNMT inhibitor, fat loss research, longevity research, metabolic research, buy 5-Amino-1MQ, NAD+ research, research peptides",
  },
  {
    slug: "slu-pp-332-benefits-exercise-mimetic-metabolic-endurance",
    title: "SLU-PP-332 Benefits: The Exercise Mimetic Revolutionizing Metabolic and Endurance Research",
    description: "Discover SLU-PP-332, the first-in-class ERRα agonist and exercise mimetic transforming metabolic, endurance, and longevity research with mitochondrial biogenesis and fat oxidation.",
    image: "https://images.unsplash.com/photo-1532187863486-abf9dbad1b69?w=800&h=400&fit=crop",
    publishedAt: "2026-05-23",
    keywords: "SLU-PP-332 benefits, ERRα agonist, exercise mimetic, metabolic research, endurance research, mitochondrial biogenesis, buy SLU-PP-332, research peptides",
  },
  {
    slug: "cjc-1295-ipamorelin-benefits-growth-hormone-research",
    title: "CJC-1295 Ipamorelin Benefits: The Powerful Peptide Stack for Growth Hormone Research",
    description: "Discover the CJC-1295 Ipamorelin stack, a synergistic combination for growth hormone research. Learn about GH elevation, muscle recovery, body composition, and anti-aging applications.",
    image: "https://images.unsplash.com/photo-1532187863486-abf9dbad1b69?w=800&h=400&fit=crop",
    publishedAt: "2026-05-23",
    keywords: "CJC-1295 Ipamorelin benefits, growth hormone peptide, GH secretagogue, CJC-1295 Ipamorelin stack, body composition research, anti-aging peptide, buy CJC-1295, buy Ipamorelin, research peptides",
  },
  {
    slug: "epithalon-benefits-telomere-peptide-longevity",
    title: "Epithalon Benefits: The Telomere Peptide for Longevity and Anti-Aging Research",
    description: "Discover Epithalon, the synthetic telomerase-activating peptide studied for telomere elongation, melatonin regulation, DNA protection, and longevity research.",
    image: "https://images.unsplash.com/photo-1532187863486-abf9dbad1b69?w=800&h=400&fit=crop",
    publishedAt: "2026-05-23",
    keywords: "Epithalon benefits, Epitalon, telomere peptide, telomerase activator, longevity peptide, anti-aging research, pineal gland peptide, buy Epithalon, research peptides",
  },
  {
    slug: "kpv-peptide-benefits-anti-inflammatory-gut-immune",
    title: "KPV Peptide Benefits: The Powerful Anti-Inflammatory Tripeptide for Gut and Immune Research",
    description: "Discover KPV, the potent α-MSH-derived tripeptide studied for anti-inflammatory effects, gut barrier repair, wound healing, and immune modulation in research settings.",
    image: "https://images.unsplash.com/photo-1532187863486-abf9dbad1b69?w=800&h=400&fit=crop",
    publishedAt: "2026-05-23",
    keywords: "KPV peptide benefits, KPV tripeptide, alpha-MSH peptide, anti-inflammatory peptide, gut health peptide, immune modulation, IBD research, wound healing peptide, buy KPV, research peptides",
  },
  {
    slug: "pt-141-benefits-sexual-function-libido-research",
    title: "PT-141 Benefits: The Research Peptide for Sexual Function and Libido Studies",
    description: "Discover PT-141 (Bremelanotide), the melanocortin receptor agonist peptide studied for sexual arousal, libido enhancement, and central nervous system pathways in research settings.",
    image: "https://images.unsplash.com/photo-1532187863486-abf9dbad1b69?w=800&h=400&fit=crop",
    publishedAt: "2026-05-23",
    keywords: "PT-141 benefits, Bremelanotide, melanocortin receptor agonist, MC4R peptide, sexual arousal peptide, libido research, sexual dysfunction research, female sexual dysfunction, buy PT-141, research peptides",
  },
  {
    slug: "ghk-cu-benefits-copper-peptide-skin-anti-aging",
    title: "GHK-Cu Benefits: The Copper Peptide for Skin, Anti-Aging, and Tissue Repair Research",
    description: "Discover GHK-Cu, the naturally occurring copper tripeptide studied for collagen production, skin regeneration, wound healing, and anti-aging research.",
    image: "https://images.unsplash.com/photo-1532187863486-abf9dbad1b69?w=800&h=400&fit=crop",
    publishedAt: "2026-05-23",
    keywords: "GHK-Cu benefits, copper peptide, GHK-Cu skin research, collagen peptide, anti-aging peptide, wound healing peptide, tissue repair peptide, hair growth research, buy GHK-Cu, research peptides",
  },
  {
    slug: "bpc-157-benefits-body-protection-compound-healing-recovery",
    title: "BPC-157 Benefits: The Body Protection Compound for Healing and Recovery Research 2026",
    description: "Discover BPC-157, the synthetic pentadecapeptide studied for tendon healing, gut repair, muscle recovery, neuroprotection, and tissue regeneration in research settings.",
    image: "https://images.unsplash.com/photo-1532187863486-abf9dbad1b69?w=800&h=400&fit=crop",
    publishedAt: "2026-05-23",
    keywords: "BPC-157 benefits, Body Protection Compound, BPC-157 healing, tendon repair peptide, gut health peptide, muscle recovery peptide, neuroprotective peptide, wound healing peptide, buy BPC-157, research peptides",
  },
  {
    slug: "tb-500-benefits-thymosin-beta-4-recovery-repair",
    title: "TB-500 Benefits: The Actin-Binding Peptide for Muscle Recovery and Tissue Repair Research",
    description: "Discover TB-500, the Thymosin Beta-4 peptide studied for actin regulation, muscle recovery, wound healing, tissue regeneration, and cardiovascular repair research.",
    image: "https://images.unsplash.com/photo-1532187863486-abf9dbad1b69?w=800&h=400&fit=crop",
    publishedAt: "2026-05-23",
    keywords: "TB-500 benefits, Thymosin Beta-4, actin-binding peptide, muscle recovery peptide, tissue repair peptide, wound healing peptide, angiogenesis peptide, sports recovery peptide, buy TB-500, research peptides",
  },
  {
    slug: "tirzepatide-benefits-dual-agonist-weight-loss-research",
    title: "Tirzepatide Benefits: The Dual Agonist Peptide Outperforming Semaglutide in Weight Loss Research",
    description: "Discover Tirzepatide, the dual GIP/GLP-1 receptor agonist peptide studied for superior weight loss, blood sugar control, cardiovascular health, and metabolic research.",
    image: "https://images.unsplash.com/photo-1532187863486-abf9dbad1b69?w=800&h=400&fit=crop",
    publishedAt: "2026-05-23",
    keywords: "Tirzepatide benefits, dual agonist peptide, GIP GLP-1, weight loss research, metabolic research, semaglutide comparison, obesity research peptide, blood sugar peptide, buy Tirzepatide, research peptides",
  },
  {
    slug: "thymosin-alpha-1-benefits-immune-modulating-research",
    title: "Thymosin Alpha-1 Benefits: The Immune-Modulating Peptide for Immune Research and Longevity Studies",
    description: "Discover Thymosin Alpha-1, the naturally occurring thymic peptide studied for immune modulation, T-cell function, antiviral research, and longevity applications.",
    image: "https://images.unsplash.com/photo-1532187863486-abf9dbad1b69?w=800&h=400&fit=crop",
    publishedAt: "2026-05-23",
    keywords: "Thymosin Alpha-1 benefits, Thymosin Alpha-1, TA1 peptide, immune modulating peptide, T-cell peptide, antiviral peptide, longevity peptide, immune research, thymus peptide, buy Thymosin Alpha-1, research peptides",
  },
  {
    slug: "melanotan-ii-benefits-tanning-libido-appetite-research",
    title: "Melanotan II Benefits: The Multifunctional Peptide for Tanning, Libido, and Appetite Research",
    description: "Discover Melanotan II, the synthetic melanocortin peptide studied for tanning, sexual function, appetite suppression, and melanocortin receptor research.",
    image: "https://images.unsplash.com/photo-1532187863486-abf9dbad1b69?w=800&h=400&fit=crop",
    publishedAt: "2026-05-23",
    keywords: "Melanotan II benefits, Melanotan 2, MT-II peptide, tanning peptide, melanocortin receptor agonist, libido peptide, appetite suppression peptide, PT-141 comparison, fat loss peptide, buy Melanotan II, research peptides",
  },
  {
    slug: "ll-37-benefits-antimicrobial-cathelicidin-immune-defense",
    title: "LL-37 Benefits: The Antimicrobial Cathelicidin Peptide for Immune Defense and Wound Healing Research",
    description: "Discover LL-37, the human cathelicidin antimicrobial peptide studied for immune defense, wound healing, biofilm disruption, and broad-spectrum pathogen resistance.",
    image: "https://images.unsplash.com/photo-1532187863486-abf9dbad1b69?w=800&h=400&fit=crop",
    publishedAt: "2026-05-23",
    keywords: "LL-37 benefits, cathelicidin peptide, antimicrobial peptide, immune defense peptide, wound healing peptide, anti-biofilm peptide, innate immunity peptide, buy LL-37, research peptides",
  },
  {
    slug: "semax-benefits-nootropic-cognitive-neuroprotection-research",
    title: "Semax Benefits: The Nootropic Peptide for Cognitive Enhancement and Neuroprotection Research",
    description: "Discover Semax, the synthetic ACTH-derived nootropic peptide studied for cognitive enhancement, neuroprotection, BDNF modulation, and brain health research.",
    image: "https://images.unsplash.com/photo-1532187863486-abf9dbad1b69?w=800&h=400&fit=crop",
    publishedAt: "2026-05-23",
    keywords: "Semax benefits, nootropic peptide, cognitive enhancement peptide, neuroprotection peptide, BDNF peptide, brain health peptide, stroke recovery peptide, Selank comparison, buy Semax, research peptides",
  },
  {
    slug: "selank-benefits-anxiolytic-stress-immune-research",
    title: "Selank Benefits: The Anxiolytic Peptide for Anxiety, Stress, and Immune Research",
    description: "Discover Selank, the synthetic heptapeptide studied for anxiety reduction, stress resilience, mood balance, cognitive performance under stress, and immune system modulation.",
    image: "https://images.unsplash.com/photo-1532187863486-abf9dbad1b69?w=800&h=400&fit=crop",
    publishedAt: "2026-05-23",
    keywords: "Selank benefits, anxiolytic peptide, anti-anxiety peptide, stress research peptide, immune modulation peptide, nootropic peptide, tuftsin analog, intranasal peptide, Semax comparison, buy Selank, research peptides",
  },
  {
    slug: "tesamorelin-benefits-ghrh-analog-visceral-fat-anti-aging",
    title: "Tesamorelin Benefits: The GHRH Analog for Visceral Fat Reduction and Anti-Aging Research",
    description: "Discover Tesamorelin, the synthetic GHRH analog studied for visceral fat reduction, body composition, metabolic health, cognitive support, and anti-aging research.",
    image: "https://images.unsplash.com/photo-1532187863486-abf9dbad1b69?w=800&h=400&fit=crop",
    publishedAt: "2026-05-23",
    keywords: "Tesamorelin benefits, GHRH analog, visceral fat peptide, growth hormone releasing hormone, anti-aging peptide, body composition peptide, metabolic research peptide, HIV lipodystrophy research, buy Tesamorelin, research peptides",
  },
  {
    slug: "nmn-benefits-nad-precursor-longevity-cellular-energy",
    title: "NMN Benefits: The NAD+ Precursor Powering Longevity and Cellular Energy Research",
    description: "Discover NMN, the powerful NAD+ precursor widely studied for longevity, metabolic health, mitochondrial function, cognitive support, and anti-aging research.",
    image: "https://images.unsplash.com/photo-1532187863486-abf9dbad1b69?w=800&h=400&fit=crop",
    publishedAt: "2026-05-23",
    keywords: "NMN benefits, Nicotinamide Mononucleotide, NAD+ precursor, longevity compound, anti-aging research, mitochondrial health, cellular energy, sirtuin activator, NMN vs NR, buy NMN, research peptides",
  },
  {
    slug: "ara-290-benefits-erythropoietin-derived-nerve-repair-inflammation",
    title: "ARA-290 Benefits: The Erythropoietin-Derived Peptide for Nerve Repair and Inflammation Research",
    description: "Discover ARA-290, the synthetic erythropoietin-derived peptide studied for neuropathic pain relief, nerve regeneration, chronic inflammation, and tissue repair research.",
    image: "https://images.unsplash.com/photo-1532187863486-abf9dbad1b69?w=800&h=400&fit=crop",
    publishedAt: "2026-05-23",
    keywords: "ARA-290 benefits, Cibinetide, EPO derived peptide, innate repair receptor, neuropathic pain peptide, nerve regeneration peptide, anti-inflammatory peptide, diabetic neuropathy research, small fiber neuropathy, buy ARA-290, research peptides",
  },
  {
    slug: "kisspeptin-benefits-master-regulator-reproductive-health-hormone",
    title: "Kisspeptin Benefits: The Master Regulator Peptide for Reproductive Health and Hormone Research",
    description: "Discover Kisspeptin, the naturally occurring neuropeptide studied for fertility, hormone regulation, testosterone elevation, PCOS, and HPG axis stimulation research.",
    image: "https://images.unsplash.com/photo-1532187863486-abf9dbad1b69?w=800&h=400&fit=crop",
    publishedAt: "2026-05-23",
    keywords: "Kisspeptin benefits, metastin, GnRH peptide, reproductive health peptide, fertility peptide, testosterone peptide, HPG axis peptide, hormone regulation peptide, KISS1R peptide, neuroendocrine peptide, buy Kisspeptin, research peptides",
  },
  {
    slug: "hcg-benefits-testosterone-fertility-hormone-recovery-research",
    title: "HCG Benefits: The Key Peptide for Testosterone, Fertility, and Hormone Recovery Research",
    description: "Discover HCG, the glycoprotein hormone studied for testosterone production, male fertility, testicular function, and post-cycle hormone recovery research.",
    image: "https://images.unsplash.com/photo-1532187863486-abf9dbad1b69?w=800&h=400&fit=crop",
    publishedAt: "2026-05-23",
    keywords: "HCG benefits, Human Chorionic Gonadotropin, testosterone peptide, fertility peptide, male fertility research, testicular protection peptide, hormone recovery peptide, post cycle research, spermatogenesis peptide, LH mimetic, buy HCG, research peptides",
  },
  {
    slug: "vip-peptide-benefits-anti-inflammatory-immune-neuroprotection-research",
    title: "VIP Peptide Benefits: The Vasoactive Intestinal Peptide for Inflammation, Immune, and Neuroprotection Research",
    description: "Discover VIP, the 28-amino acid neuropeptide studied for anti-inflammatory, immune-balancing, and neuroprotective properties in chronic inflammation, autoimmune, and gut-brain axis research.",
    image: "https://images.unsplash.com/photo-1532187863486-abf9dbad1b69?w=800&h=400&fit=crop",
    publishedAt: "2026-05-23",
    keywords: "VIP benefits, Vasoactive Intestinal Peptide, anti-inflammatory peptide, immune modulation peptide, neuroprotective peptide, VPAC1 peptide, VPAC2 peptide, pulmonary peptide, gut health peptide, IBD peptide, sarcoidosis peptide, buy VIP peptide, research peptides",
  },
  {
    slug: "hmg-benefits-fertility-hormone-peptide-reproductive-research",
    title: "HMG Benefits: The Fertility and Hormone Peptide for Reproductive Research",
    description: "Discover HMG, the gonadotropin peptide containing FSH and LH, studied for fertility, hormone balance, sperm production, and reproductive endocrinology research.",
    image: "https://images.unsplash.com/photo-1532187863486-abf9dbad1b69?w=800&h=400&fit=crop",
    publishedAt: "2026-05-23",
    keywords: "HMG benefits, Human Menopausal Gonadotropin, FSH LH peptide, fertility peptide, spermatogenesis peptide, ovulation peptide, testosterone peptide, reproductive health peptide, male fertility peptide, female fertility peptide, hypogonadism peptide, buy HMG peptide, research peptides",
  },
  {
    slug: "thymalin-benefits-immune-restoration-longevity-research",
    title: "Thymalin Benefits: The Thymus Peptide for Immune Restoration and Longevity Research",
    description: "Discover Thymalin, the natural thymus-derived peptide complex studied for immune restoration, T-cell support, anti-aging, and longevity research.",
    image: "https://images.unsplash.com/photo-1532187863486-abf9dbad1b69?w=800&h=400&fit=crop",
    publishedAt: "2026-05-23",
    keywords: "Thymalin benefits, thymus peptide, immune restoration peptide, T-cell peptide, anti-aging peptide, longevity peptide, thymic bioregulator, immune modulation peptide, thymosin comparison, buy Thymalin peptide, research peptides",
  },
  {
    slug: "dsip-benefits-delta-sleep-inducing-peptide-sleep-stress-research",
    title: "DSIP Benefits: The Delta Sleep-Inducing Peptide for Sleep and Stress Research",
    description: "Discover DSIP, the naturally occurring neuropeptide studied for sleep quality, stress reduction, cortisol balance, recovery, and neuroprotection research.",
    image: "https://images.unsplash.com/photo-1532187863486-abf9dbad1b69?w=800&h=400&fit=crop",
    publishedAt: "2026-05-23",
    keywords: "DSIP benefits, Delta Sleep-Inducing Peptide, sleep peptide, stress reduction peptide, cortisol peptide, recovery peptide, GABA peptide, growth hormone sleep, insomnia research peptide, buy DSIP peptide, research peptides",
  },
  {
    slug: "best-peptide-stacks-weight-loss-2026-research-combinations",
    title: "Best Peptide Stacks for Weight Loss in 2026: Top Research Combinations for Maximum Fat Loss",
    description: "Discover the most effective peptide stacks for weight loss research in 2026, including Retatrutide + 5-Amino-1MQ, Tirzepatide + AOD9604, and advanced metabolic combinations.",
    image: "https://images.unsplash.com/photo-1532187863486-abf9dbad1b69?w=800&h=400&fit=crop",
    publishedAt: "2026-05-23",
    keywords: "peptide stacks for weight loss, best peptide stack 2026, Retatrutide stack, Tirzepatide stack, AOD9604 stack, 5-Amino-1MQ stack, MOTS-c stack, SLU-PP-332 stack, fat loss peptide stack, metabolic peptide research, weight loss peptide combinations, buy research peptides, research peptides",
  },
  {
    slug: "ss-31-benefits-mitochondria-peptide-energy-heart-anti-aging-research",
    title: "SS-31 Benefits: The Mitochondria Peptide for Energy, Heart, and Anti-Aging Research",
    description: "SS-31 (Elamipretide) benefits: the mitochondria peptide for energy, heart, kidney, and anti-aging research. 99%+ purity with COA. Research use only.",
    image: "https://images.unsplash.com/photo-1532187863486-abf9dbad1b69?w=800&h=400&fit=crop",
    publishedAt: "2026-05-23",
    keywords: "SS-31 benefits, Elamipretide peptide, mitochondria peptide, cardiolipin peptide, anti-aging peptide, heart health peptide, kidney protection peptide, cellular energy peptide, oxidative stress peptide, exercise recovery peptide, mitochondrial dysfunction peptide, buy SS-31 peptide, research peptides",
  },
  {
    slug: "aicar-benefits-ampk-activator-endurance-fat-loss-metabolic-research",
    title: "AICAR Benefits: The AMPK Activator for Endurance, Fat Loss, and Metabolic Research",
    description: "AICAR benefits: the AMPK activator for endurance, fat loss, and metabolic research. 99%+ purity with COA. Research use only.",
    image: "https://images.unsplash.com/photo-1532187863486-abf9dbad1b69?w=800&h=400&fit=crop",
    publishedAt: "2026-05-23",
    keywords: "AICAR benefits, Acadesine peptide, AMPK activator, exercise mimetic, fat loss peptide, endurance peptide, metabolic peptide, insulin sensitivity peptide, mitochondrial function peptide, heart protection peptide, AMPK research, buy AICAR peptide, research peptides",
  },
];

function generateBlogPageHTML(): string {
  const blogPostsData = ALL_BLOG_POSTS;

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Peptide Research Blog | Scientific Articles & Guides | Amino Fuel Labs</title>
  <meta name="description" content="Expert peptide research articles covering BPC-157, TB-500, Retatrutide, GHK-Cu, Tirzepatide, MOTS-c, and more. Scientific guides with 99%+ purity research peptides.">
  <link rel="canonical" href="${BASE_URL}/blog">
  <meta property="og:title" content="Peptide Research Blog | Amino Fuel Labs">
  <meta property="og:description" content="Expert peptide research articles covering BPC-157, TB-500, Retatrutide, GHK-Cu, Tirzepatide, MOTS-c, and more.">
  <meta property="og:url" content="${BASE_URL}/blog">
  <meta property="og:type" content="website">
  <meta property="og:image" content="${BASE_URL}/og-image.png">
  
  <script type="application/ld+json">
  {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    "name": "Peptide Research Blog",
    "description": "Expert peptide research articles and scientific guides",
    "url": "${BASE_URL}/blog",
    "publisher": {"@type": "Organization", "name": "Amino Fuel Labs", "logo": {"@type": "ImageObject", "url": "${BASE_URL}/logo-google.png"}},
    "mainEntity": {
      "@type": "ItemList",
      "numberOfItems": ${blogPostsData.length},
      "itemListElement": [${blogPostsData.map((p, i) => `{"@type":"ListItem","position":${i+1},"url":"${BASE_URL}/blog/${p.slug}","name":"${p.title}"}`).join(',')}]
    }
  }
  </script>
  <script type="application/ld+json">
  {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    "itemListElement": [
      {"@type": "ListItem", "position": 1, "name": "Home", "item": "${BASE_URL}"},
      {"@type": "ListItem", "position": 2, "name": "Blog", "item": "${BASE_URL}/blog"}
    ]
  }
  </script>
</head>
<body>
  <header>
    <nav>
      <a href="${BASE_URL}" style="font-weight:bold;font-size:1.2em;">← Visit Amino Fuel Labs Homepage</a>
    </nav>
  </header>
  <main>
    <section style="background:#f0f9ff;padding:20px;margin-bottom:20px;border-radius:8px;">
      <h2>Welcome to Amino Fuel Labs</h2>
      <p><strong><a href="${BASE_URL}">Click here to visit our homepage</a></strong> - America's #1 trusted research peptide supplier with 99%+ purity peptides, COA included, and same-day shipping.</p>
    </section>
    <h1>Peptide Research Blog</h1>
    <p>Expert peptide research articles, scientific guides, and educational content for researchers. <a href="${BASE_URL}">Browse our full peptide catalog →</a></p>
    <section>
      ${blogPostsData.map(p => `<article>
        <h2><a href="${BASE_URL}/blog/${p.slug}">${p.title}</a></h2>
        <p>${p.description}</p>
      </article>`).join('\n      ')}
    </section>
  </main>
  <footer>
    <p>&copy; 2026 Amino Fuel Labs. Research peptides for laboratory use only.</p>
    <nav>
      <a href="${BASE_URL}">Home</a> |
      <a href="${BASE_URL}/#products">Products</a> |
      <a href="${BASE_URL}/coa">COA</a> |
      <a href="${BASE_URL}/research-peptides">Research Peptides</a> |
      <a href="mailto:info@aminofuellabs.com">Contact Us</a>
    </nav>
  </footer>
</body>
</html>`;
}

function generateBlogPostHTML(slug: string): string {
  const post = ALL_BLOG_POSTS.find(p => p.slug === slug);
  if (!post) return generateBlogPageHTML();

  const ogImage = post.image.startsWith('http') ? post.image : `${BASE_URL}${post.image}`;
  const fullTitle = `${post.title} | Amino Fuel Labs`;
  const isoDate = `${post.publishedAt}T00:00:00Z`;

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${fullTitle}</title>
  <meta name="description" content="${post.description}">
  <meta name="keywords" content="${post.keywords}">
  <link rel="canonical" href="${BASE_URL}/blog/${slug}">
  <meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1">
  <meta property="og:title" content="${fullTitle}">
  <meta property="og:description" content="${post.description}">
  <meta property="og:url" content="${BASE_URL}/blog/${slug}">
  <meta property="og:type" content="article">
  <meta property="og:image" content="${ogImage}">
  <meta property="og:image:secure_url" content="${ogImage}">
  <meta property="og:image:alt" content="${post.title}">
  <meta property="og:site_name" content="Amino Fuel Labs">
  <meta property="og:locale" content="en_US">
  <meta property="article:published_time" content="${isoDate}">
  <meta property="article:modified_time" content="${isoDate}">
  <meta property="article:author" content="Amino Fuel Labs Research Team">
  <meta property="article:section" content="Peptide Research">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:site" content="@AminoFuelLabs">
  <meta name="twitter:title" content="${fullTitle}">
  <meta name="twitter:image" content="${ogImage}">
  <meta name="twitter:image:alt" content="${post.title}">

  <script type="application/ld+json">
  {
    "@context": "https://schema.org",
    "@type": "Article",
    "headline": "${post.title}",
    "description": "${post.description}",
    "image": "${ogImage}",
    "author": {"@type": "Organization", "name": "Amino Fuel Labs Research Team", "url": "${BASE_URL}"},
    "publisher": {"@type": "Organization", "name": "Amino Fuel Labs", "logo": {"@type": "ImageObject", "url": "${BASE_URL}/logo-google.png"}},
    "datePublished": "${isoDate}",
    "dateModified": "${isoDate}",
    "mainEntityOfPage": {"@type": "WebPage", "@id": "${BASE_URL}/blog/${slug}"},
    "keywords": "${post.keywords}",
    "inLanguage": "en-US",
    "isAccessibleForFree": true
  }
  </script>
  <script type="application/ld+json">
  {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    "itemListElement": [
      {"@type": "ListItem", "position": 1, "name": "Home", "item": "${BASE_URL}"},
      {"@type": "ListItem", "position": 2, "name": "Blog", "item": "${BASE_URL}/blog"},
      {"@type": "ListItem", "position": 3, "name": "${post.title}", "item": "${BASE_URL}/blog/${slug}"}
    ]
  }
  </script>
</head>
<body>
  <header>
    <nav>
      <a href="${BASE_URL}" style="font-weight:bold;font-size:1.2em;">← Visit Amino Fuel Labs Homepage</a> |
      <a href="${BASE_URL}/blog">← Back to Blog</a>
    </nav>
  </header>
  <main>
    <section style="background:#f0f9ff;padding:20px;margin-bottom:20px;border-radius:8px;">
      <h2>Welcome to Amino Fuel Labs</h2>
      <p><strong><a href="${BASE_URL}">Click here to visit our homepage</a></strong> - America's #1 trusted research peptide supplier with 99%+ purity peptides, COA included, and same-day shipping.</p>
    </section>
    <article>
      <h1>${post.title}</h1>
      <img src="${ogImage}" alt="${post.title}" style="max-width:100%;height:auto;border-radius:8px;margin:16px 0;">
      <p>${post.description}</p>
      <p><strong>Published:</strong> ${post.publishedAt} | <strong>Author:</strong> Amino Fuel Labs Research Team</p>
      <p><a href="${BASE_URL}/#products">Browse our full peptide catalog →</a></p>
    </article>
    <nav>
      <h2>Related Articles</h2>
      <ul>
        ${ALL_BLOG_POSTS.filter(p => p.slug !== slug).slice(0, 6).map(p => `<li><a href="${BASE_URL}/blog/${p.slug}">${p.title}</a></li>`).join('\n        ')}
      </ul>
      <h2>Related Products</h2>
      <ul>
        <li><a href="${BASE_URL}/buy/bpc-157">Buy BPC-157</a></li>
        <li><a href="${BASE_URL}/buy/tb-500">Buy TB-500</a></li>
        <li><a href="${BASE_URL}/buy/retatrutide">Buy Retatrutide</a></li>
        <li><a href="${BASE_URL}/buy/tirzepatide">Buy Tirzepatide</a></li>
        <li><a href="${BASE_URL}/research-peptides">Browse All Research Peptides</a></li>
      </ul>
    </nav>
  </main>
  <footer>
    <p>&copy; 2026 Amino Fuel Labs. Research peptides for laboratory use only.</p>
    <nav>
      <a href="${BASE_URL}">Home</a> |
      <a href="${BASE_URL}/blog">Blog</a> |
      <a href="${BASE_URL}/#products">Products</a> |
      <a href="${BASE_URL}/coa">COA</a> |
      <a href="mailto:info@aminofuellabs.com">Contact Us</a>
    </nav>
  </footer>
</body>
</html>`;
}
function generateCOAPageHTML(): string {
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Certificates of Analysis (COA) | Third-Party Lab Testing | Amino Fuel Labs</title>
  <meta name="description" content="View third-party lab test results and Certificates of Analysis for all Amino Fuel Labs peptides. HPLC and Mass Spectrometry verified purity.">
  <link rel="canonical" href="${BASE_URL}/coa">
  <meta property="og:title" content="Peptide Certificates of Analysis | Amino Fuel Labs">
  <meta property="og:url" content="${BASE_URL}/coa">
  <meta property="og:image" content="${BASE_URL}/og-image.png">
</head>
<body>
  <header>
    <nav>
      <a href="${BASE_URL}" style="font-weight:bold;font-size:1.2em;">← Visit Amino Fuel Labs Homepage</a>
    </nav>
  </header>
  <main>
    <section style="background:#f0f9ff;padding:20px;margin-bottom:20px;border-radius:8px;">
      <h2>Welcome to Amino Fuel Labs</h2>
      <p><strong><a href="${BASE_URL}">Click here to visit our homepage</a></strong> - America's #1 trusted research peptide supplier with 99%+ purity peptides, COA included, and same-day shipping.</p>
    </section>
    <h1>Certificates of Analysis</h1>
    <p>All Amino Fuel Labs peptides undergo rigorous third-party testing. <a href="${BASE_URL}">Browse our full peptide catalog →</a></p>
    <section>
      <h2>Available COA Documents</h2>
      <ul>
        ${products.map(p => `<li><a href="${BASE_URL}/coa/${p.id}">${p.name} - ${p.purity} Purity</a></li>`).join('\n        ')}
      </ul>
    </section>
    <section>
      <h2>Our Testing Standards</h2>
      <ul>
        <li><strong>HPLC Testing</strong> - High-Performance Liquid Chromatography for purity verification</li>
        <li><strong>Mass Spectrometry</strong> - Molecular weight confirmation</li>
        <li><strong>Third-Party Labs</strong> - Independent verification by accredited laboratories</li>
        <li><strong>Batch Testing</strong> - Every batch tested before release</li>
      </ul>
    </section>
  </main>
  <footer>
    <p>&copy; 2025 Amino Fuel Labs. Research peptides for laboratory use only.</p>
    <p><strong><a href="${BASE_URL}">Visit Homepage</a></strong> | <a href="mailto:info@aminofuellabs.com">Contact Us</a></p>
  </footer>
</body>
</html>`;
}

function generateProductPageHTML(productId: string): string {
  // Try by ID first, then by slug
  const product = productById.get(productId) || productBySlug.get(productId);
  if (!product) return generateHomePageHTML();
  
  const priceValidUntil = new Date(Date.now() + 90 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
  
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Buy ${product.name} | ${product.purity} Purity | Amino Fuel Labs</title>
  <meta name="description" content="${product.description}">
  <link rel="canonical" href="${BASE_URL}/coa/${product.id}">
  <meta property="og:title" content="Buy ${product.name} | Amino Fuel Labs">
  <meta property="og:description" content="${product.description}">
  <meta property="og:url" content="${BASE_URL}/coa/${product.id}">
  <meta property="og:type" content="product">
  <meta property="og:image" content="${BASE_URL}/og-image.png">
  <meta property="product:price:amount" content="${product.price.replace('$', '')}">
  <meta property="product:price:currency" content="USD">
  

  <script type="application/ld+json">
  {
    "@context": "https://schema.org",
    "@type": "Product",
    "name": "${product.name}",
    "description": "${product.description}",
    "image": "${BASE_URL}/og-image.png",
    "brand": {"@type": "Brand", "name": "Amino Fuel Labs"},
    "offers": {
      "@type": "Offer",
      "price": "${product.price.replace('$', '')}",
      "priceCurrency": "USD",
      "priceValidUntil": "${priceValidUntil}",
      "availability": "https://schema.org/InStock",
      "seller": {"@type": "Organization", "name": "Amino Fuel Labs"}
    },
    "aggregateRating": {
      "@type": "AggregateRating",
      "ratingValue": "4.9",
      "reviewCount": "127"
    }
  }
  </script>
</head>
<body>
  <header>
    <nav>
      <a href="${BASE_URL}" style="font-weight:bold;font-size:1.2em;">← Visit Amino Fuel Labs Homepage</a>
    </nav>
  </header>
  <main itemscope itemtype="https://schema.org/Product">
    <section style="background:#f0f9ff;padding:20px;margin-bottom:20px;border-radius:8px;">
      <h2>Welcome to Amino Fuel Labs</h2>
      <p><strong><a href="${BASE_URL}">Click here to visit our homepage</a></strong> - America's #1 trusted research peptide supplier with 99%+ purity peptides, COA included, and same-day shipping.</p>
    </section>
    <h1 itemprop="name">${product.name}</h1>
    <p itemprop="description">${product.description}</p>
    <p><strong><a href="${BASE_URL}">Buy ${product.name} on our homepage →</a></strong></p>
    <div itemprop="offers" itemscope itemtype="https://schema.org/Offer">
      <span itemprop="price" content="${product.price.replace('$', '')}">${product.price}</span>
      <meta itemprop="priceCurrency" content="USD">
      <link itemprop="availability" href="https://schema.org/InStock">
    </div>
    <section>
      <h2>Product Details</h2>
      <ul>
        <li>Purity: ${product.purity} HPLC verified</li>
        <li>Form: Lyophilized powder</li>
        <li>Storage: -20°C recommended</li>
        <li>COA included with order</li>
      </ul>
    </section>
    <a href="${BASE_URL}">Browse All Peptides at Amino Fuel Labs</a>
  </main>
  <footer>
    <p>&copy; 2025 Amino Fuel Labs. Research peptides for laboratory use only.</p>
    <p><strong><a href="${BASE_URL}">Visit Homepage</a></strong> | <a href="mailto:info@aminofuellabs.com">Contact Us</a></p>
  </footer>
</body>
</html>`;
}

function escapeHtml(value: string | number | undefined): string {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function safeJsonLd(data: unknown): string {
  return JSON.stringify(data).replace(/</g, '\\u003c');
}

function priceNumber(price: string): string {
  return price.replace('$', '').trim();
}

const PEPTIDE_PAGE_OVERRIDES: Record<string, {
  title: string;
  h1: string;
  intro: string;
  keywords: string[];
  benefits: string[];
}> = {
  'bpc-157': {
    title: 'Buy BPC-157 10mg | 99.1% Purity, COA Included — Amino Fuel Labs',
    h1: 'BPC-157 Peptide 10mg',
    intro: 'BPC-157 is a pentadecapeptide research compound studied for tissue repair, gut integrity, tendon recovery, and inflammatory response pathways.',
    keywords: ['buy BPC-157', 'BPC-157 peptide', 'BPC-157 10mg', 'BPC-157 for sale', 'BPC-157 USA', 'lab tested BPC-157', 'BPC-157 COA'],
    benefits: ['Tissue repair research', 'Gut barrier studies', 'Tendon and ligament models', 'Inflammation pathway research', 'Wound-healing protocols'],
  },
  'tb-500': {
    title: 'Buy TB-500 10mg | 99.3% Purity, COA Included — Amino Fuel Labs',
    h1: 'TB-500 Peptide 10mg',
    intro: 'TB-500 is a thymosin beta-4 fragment studied for cell migration, actin regulation, angiogenesis, and tissue-repair research models.',
    keywords: ['buy TB-500', 'TB-500 peptide', 'TB-500 10mg', 'TB-500 for sale', 'Thymosin Beta-4', 'lab tested TB-500', 'TB-500 COA'],
    benefits: ['Cell migration research', 'Angiogenesis models', 'Soft-tissue repair studies', 'Muscle recovery research', 'Thymosin beta-4 pathway studies'],
  },
  'retatrutide': {
    title: 'Buy Retatrutide 10mg | 99.5% Purity, COA Included — Amino Fuel Labs',
    h1: 'Retatrutide Peptide 10mg',
    intro: 'Retatrutide (LY3437943) is a triple GIP, GLP-1, and glucagon receptor agonist studied for metabolic, incretin, body-composition, and energy-expenditure research.',
    keywords: ['buy Retatrutide', 'Retatrutide peptide', 'Retatrutide 10mg', 'Retatrutide for sale', 'LY3437943', 'triple agonist peptide', 'lab tested Retatrutide'],
    benefits: ['Triple receptor activation', 'Metabolic research', 'Weight-management studies', 'Glucose regulation research', 'Energy expenditure models'],
  },
  'tirzepatide': {
    title: 'Buy Tirzepatide 10mg | 99.9% Purity, COA Included — Amino Fuel Labs',
    h1: 'Tirzepatide Peptide 10mg',
    intro: 'Tirzepatide is a dual GIP and GLP-1 receptor agonist studied for incretin signaling, glucose metabolism, body-composition, and metabolic research.',
    keywords: ['buy Tirzepatide', 'Tirzepatide peptide', 'Tirzepatide 10mg', 'Tirzepatide for sale', 'GLP-1 GIP peptide', 'dual agonist peptide', 'lab tested Tirzepatide'],
    benefits: ['Dual incretin research', 'Glucose metabolism studies', 'Body-composition models', 'GLP-1/GIP receptor research', 'Metabolic pathway studies'],
  },
  'ghk-cu': {
    title: 'Buy GHK-Cu 100mg | 99.5% Purity, COA Included — Amino Fuel Labs',
    h1: 'GHK-Cu Copper Peptide 100mg',
    intro: 'GHK-Cu is a copper-binding tripeptide studied for collagen signaling, skin biology, wound-healing, extracellular matrix, and tissue remodeling research.',
    keywords: ['buy GHK-Cu', 'GHK-Cu peptide', 'copper peptide for sale', 'GHK-Cu 100mg', 'lab tested GHK-Cu', 'GHK-Cu COA'],
    benefits: ['Collagen research', 'Skin biology studies', 'Tissue remodeling models', 'Wound-healing research', 'Copper peptide signaling'],
  },
  'aod-9604': {
    title: 'Buy AOD-9604 10mg | 99.0% Purity, COA Included — Amino Fuel Labs',
    h1: 'AOD-9604 Peptide 10mg',
    intro: 'AOD-9604 is a modified growth hormone fragment studied for lipolysis, fat metabolism, metabolic signaling, and body-composition research.',
    keywords: ['buy AOD-9604', 'AOD-9604 peptide', 'AOD-9604 10mg', 'AOD-9604 for sale', 'HGH fragment 177-191', 'lab tested AOD-9604'],
    benefits: ['Fat metabolism research', 'Lipolysis pathway studies', 'Growth hormone fragment models', 'Body-composition research', 'Metabolic signaling studies'],
  },
  'nad-plus': {
    title: 'Buy NAD+ 500mg | 99.8% Purity, COA Included — Amino Fuel Labs',
    h1: 'NAD+ 500mg',
    intro: 'NAD+ is a cellular coenzyme studied for mitochondrial function, sirtuin activity, cellular energy, DNA repair, and longevity research.',
    keywords: ['buy NAD+', 'NAD+ 500mg', 'NAD+ for sale', 'NAD+ longevity', 'cellular energy research', 'lab tested NAD+'],
    benefits: ['Cellular energy research', 'Mitochondrial studies', 'Sirtuin pathway research', 'DNA repair models', 'Longevity protocols'],
  },
  '5-amino-1mq': {
    title: 'Buy 5-Amino-1MQ 10mg | 99.2% Purity, COA Included — Amino Fuel Labs',
    h1: '5-Amino-1MQ 10mg',
    intro: '5-Amino-1MQ is an NNMT inhibitor studied for adipocyte metabolism, NAD+ preservation, energy expenditure, and body-composition research.',
    keywords: ['buy 5-Amino-1MQ', '5-Amino-1MQ 10mg', 'NNMT inhibitor', '5-Amino-1MQ for sale', 'lab tested 5-Amino-1MQ'],
    benefits: ['NNMT inhibition research', 'Adipocyte metabolism studies', 'NAD+ preservation models', 'Energy expenditure research', 'Body-composition protocols'],
  },
};

function generatePeptideLandingPageHTML(peptideSlug: string): string {
  const cleanSlug = peptideSlug.replace(/^\/+|\/+$/g, '').toLowerCase();
  const product = productBySlug.get(cleanSlug);
  if (!product) return generateHomePageHTML();

  const override = PEPTIDE_PAGE_OVERRIDES[cleanSlug];
  const canonicalUrl = `${BASE_URL}/buy/${cleanSlug}`;
  const productName = override?.h1 || product.name;
  const title = override?.title || `Buy ${product.name} | ${product.purity} Purity, COA Included — Amino Fuel Labs`;
  const description = product.description;
  const intro = override?.intro || `${product.name} is a lab-tested research compound available from Amino Fuel Labs with ${product.purity} HPLC-verified purity, third-party COA documentation, and fast USA shipping.`;
  const benefits = override?.benefits || [
    `${product.purity} HPLC-verified purity`,
    'Third-party COA documentation',
    'Research-grade lyophilized powder',
    'Same-day USA processing before 2PM EST',
    'For in-vitro laboratory research use only',
  ];
  const keywords = [
    ...(override?.keywords || []),
    `buy ${product.name}`,
    `${product.name} for sale`,
    `${product.name} peptide`,
    `${product.name} USA`,
    `lab tested ${product.name}`,
    'research peptides',
    'peptides for sale',
    'Amino Fuel Labs',
  ];
  const priceValidUntil = new Date(Date.now() + 90 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
  const image = `${BASE_URL}/og-image.png`;
  const numericPrice = priceNumber(product.price);

  const productJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: productName,
    description,
    image,
    url: canonicalUrl,
    brand: { '@type': 'Brand', name: 'Amino Fuel Labs' },
    sku: `AFL-${cleanSlug.toUpperCase()}`,
    offers: {
      '@type': 'Offer',
      price: numericPrice,
      priceCurrency: 'USD',
      priceValidUntil,
      availability: 'https://schema.org/InStock',
      url: canonicalUrl,
      seller: { '@type': 'Organization', name: 'Amino Fuel Labs' },
    },
    aggregateRating: {
      '@type': 'AggregateRating',
      ratingValue: '4.9',
      reviewCount: '127',
      bestRating: '5',
    },
  };

  const faqJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: [
      {
        '@type': 'Question',
        name: `Where can I buy ${product.name}?`,
        acceptedAnswer: {
          '@type': 'Answer',
          text: `You can buy ${product.name} from Amino Fuel Labs for research use. Each order includes third-party COA documentation and ${product.purity} purity verification.`,
        },
      },
      {
        '@type': 'Question',
        name: `Does ${product.name} include a COA?`,
        acceptedAnswer: {
          '@type': 'Answer',
          text: `Yes. Amino Fuel Labs provides Certificate of Analysis documentation for ${product.name}, with HPLC or mass spectrometry verification depending on the product batch.`,
        },
      },
      {
        '@type': 'Question',
        name: `Is ${product.name} for human use?`,
        acceptedAnswer: {
          '@type': 'Answer',
          text: `${product.name} is sold strictly for in-vitro laboratory research use only and is not intended for human consumption, medical, veterinary, or household use.`,
        },
      },
    ],
  };

  const breadcrumbJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: BASE_URL },
      { '@type': 'ListItem', position: 2, name: 'Peptides', item: `${BASE_URL}/research-peptides` },
      { '@type': 'ListItem', position: 3, name: productName, item: canonicalUrl },
    ],
  };

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${escapeHtml(title)}</title>
  <meta name="description" content="${escapeHtml(description)}">
  <meta name="keywords" content="${escapeHtml(Array.from(new Set(keywords)).join(', '))}">
  <meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1">
  <link rel="canonical" href="${escapeHtml(canonicalUrl)}">
  <meta property="og:title" content="${escapeHtml(title.replace(' — Amino Fuel Labs', ''))}">
  <meta property="og:description" content="${escapeHtml(description)}">
  <meta property="og:url" content="${escapeHtml(canonicalUrl)}">
  <meta property="og:type" content="product">
  <meta property="og:image" content="${image}">
  <meta property="og:image:alt" content="${escapeHtml(`${productName} - Amino Fuel Labs`)}">
  <meta property="og:site_name" content="Amino Fuel Labs">
  <meta property="og:locale" content="en_US">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="${escapeHtml(title.replace(' — Amino Fuel Labs', ''))}">
  <meta name="twitter:image" content="${image}">
  <meta property="product:price:amount" content="${escapeHtml(numericPrice)}">
  <meta property="product:price:currency" content="USD">
  <meta property="product:availability" content="InStock">
  <meta property="product:brand" content="Amino Fuel Labs">
  <script type="application/ld+json">${safeJsonLd(productJsonLd)}</script>
  <script type="application/ld+json">${safeJsonLd(faqJsonLd)}</script>
  <script type="application/ld+json">${safeJsonLd(breadcrumbJsonLd)}</script>
</head>
<body>
  <header>
    <nav>
      <a href="${BASE_URL}" style="font-weight:bold;font-size:1.2em;">Amino Fuel Labs</a> |
      <a href="${BASE_URL}/research-peptides">Research Peptides</a> |
      <a href="${BASE_URL}/coa/${product.id}">View COA</a> |
      <a href="mailto:info@aminofuellabs.com">Contact</a>
    </nav>
  </header>
  <main itemscope itemtype="https://schema.org/Product">
    <article>
      <h1 itemprop="name">${escapeHtml(productName)}</h1>
      <p>${escapeHtml(intro)}</p>
      <p itemprop="description">${escapeHtml(description)}</p>
      <p><strong>${escapeHtml(product.purity)} purity</strong> · <strong>COA included</strong> · <strong>Same-day USA shipping before 2PM EST</strong></p>
      <section>
        <h2>${escapeHtml(product.name)} Research Applications</h2>
        <ul>
          ${benefits.map((benefit) => `<li>${escapeHtml(benefit)}</li>`).join('\n          ')}
        </ul>
      </section>
      <section>
        <h2>Product Information</h2>
        <div itemprop="offers" itemscope itemtype="https://schema.org/Offer">
          <p><strong>Price:</strong> <span itemprop="price" content="${escapeHtml(numericPrice)}">${escapeHtml(product.price)}</span></p>
          <meta itemprop="priceCurrency" content="USD">
          <link itemprop="availability" href="https://schema.org/InStock">
        </div>
        <ul>
          <li>Purity: ${escapeHtml(product.purity)} HPLC verified</li>
          <li>Form: Lyophilized powder or research-grade preparation as labeled</li>
          <li>Storage: Store cold and protected from light per COA guidance</li>
          <li>Documentation: Certificate of Analysis included with order</li>
          <li>Use: For in-vitro laboratory research use only</li>
        </ul>
      </section>
      <section>
        <h2>Frequently Asked Questions</h2>
        ${faqJsonLd.mainEntity.map((faq) => `<div><h3>${escapeHtml(faq.name)}</h3><p>${escapeHtml(faq.acceptedAnswer.text)}</p></div>`).join('\n        ')}
      </section>
      <p><strong><a href="${BASE_URL}/#products">Buy ${escapeHtml(product.name)} at Amino Fuel Labs →</a></strong></p>
    </article>
  </main>
  <footer>
    <p>&copy; 2026 Amino Fuel Labs. Research peptides for laboratory use only.</p>
    <p><a href="${BASE_URL}">Home</a> | <a href="${BASE_URL}/research-peptides">All Peptides</a> | <a href="${BASE_URL}/blog">Research Blog</a> | <a href="${BASE_URL}/coa">COA</a></p>
  </footer>
</body>
</html>`;
}

function generateLegalPageHTML(pageType: 'terms' | 'disclaimer'): string {
  const pages = {
    terms: {
      title: 'Terms of Service | Amino Fuel Labs',
      h1: 'Terms of Service',
      description: 'Terms of service and conditions for using Amino Fuel Labs research peptide products and website.',
      content: `<p>By using our website and purchasing products from Amino Fuel Labs, you agree to these terms of service.</p>
        <h2>Research Use Only</h2>
        <p>All products sold by Amino Fuel Labs are intended for research and laboratory use only. They are not intended for human consumption, medical, veterinary, or household use.</p>
        <h2>Age Requirement</h2>
        <p>You must be at least 18 years of age to purchase products from our website.</p>
        <h2>Shipping Policy</h2>
        <p>Orders placed before 2PM EST ship same day. We ship to all 50 US states.</p>`
    },
    disclaimer: {
      title: 'Disclaimer | Amino Fuel Labs',
      h1: 'Disclaimer',
      description: 'Legal disclaimer for Amino Fuel Labs research peptides. Products are for research purposes only.',
      content: `<p>The information provided on this website is for educational and research purposes only.</p>
        <h2>Research Use Only</h2>
        <p>All products sold by Amino Fuel Labs are intended strictly for in-vitro research and laboratory use. They are NOT for human consumption.</p>
        <h2>No Medical Claims</h2>
        <p>We make no medical claims about our products. Any information provided should not be considered medical advice.</p>
        <h2>Regulatory Status</h2>
        <p>These products have not been evaluated by the FDA and are not intended to diagnose, treat, cure, or prevent any disease.</p>`
    }
  };
  
  const page = pages[pageType];
  
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${page.title}</title>
  <meta name="description" content="${page.description}">
  <link rel="canonical" href="${BASE_URL}/${pageType}">
  <meta property="og:title" content="${page.title}">
  <meta property="og:url" content="${BASE_URL}/${pageType}">
  <meta property="og:image" content="${BASE_URL}/og-image.png">
  
</head>
<body>
  <header>
    <nav>
      <a href="${BASE_URL}" style="font-weight:bold;font-size:1.2em;">← Visit Amino Fuel Labs Homepage</a>
    </nav>
  </header>
  <main>
    <section style="background:#f0f9ff;padding:20px;margin-bottom:20px;border-radius:8px;">
      <h2>Welcome to Amino Fuel Labs</h2>
      <p><strong><a href="${BASE_URL}">Click here to visit our homepage</a></strong> - America's #1 trusted research peptide supplier.</p>
    </section>
    <h1>${page.h1}</h1>
    ${page.content}
    <p><a href="${BASE_URL}">Return to Homepage</a></p>
  </main>
  <footer>
    <p>&copy; 2025 Amino Fuel Labs. Research peptides for laboratory use only.</p>
    <p><strong><a href="${BASE_URL}">Visit Homepage</a></strong> | <a href="mailto:info@aminofuellabs.com">Contact Us</a></p>
  </footer>
</body>
</html>`;
}

// -------------------- /buy/:slug prerender --------------------
// Titles + meta descriptions mirror src/data/buyLandingPages.ts so JS-disabled
// crawlers see the same per-page SEO as hydrated React.
const BUY_LANDING_META: Record<string, { title: string; description: string }> = {
  'retatrutide': {
    title: 'Retatrutide for Sale | 99.5% HPLC + COA | Amino Fuel Labs',
    description: 'Retatrutide for sale — 99.5%+ HPLC purity LY3437943 triple GLP-1/GIP/glucagon agonist. Third-party COA, same-day USA shipping, free shipping over $300.',
  },
  'tirzepatide': {
    title: 'Tirzepatide for Sale | 99.9% HPLC + COA | Amino Fuel Labs',
    description: 'Tirzepatide for sale — 99.9% HPLC purity LY3298176 dual GIP/GLP-1 agonist. Third-party COA, same-day USA shipping, free shipping over $300.',
  },
  'bpc-157': {
    title: 'BPC-157 for Sale | 99.1% HPLC + COA | Amino Fuel Labs',
    description: 'BPC-157 for sale — 99.1% HPLC purity Body Protective Compound 157 for tissue repair, gut, and tendon research. Third-party COA, same-day USA shipping.',
  },
  'tb-500': {
    title: 'TB-500 for Sale | 99.3% HPLC + COA | Amino Fuel Labs',
    description: 'TB-500 for sale — 99.3% HPLC purity Thymosin Beta-4 for tissue repair, angiogenesis, and recovery research. Third-party COA, same-day USA shipping.',
  },
  'ghk-cu': {
    title: 'GHK-Cu for Sale | 99.5% HPLC + COA | Amino Fuel Labs',
    description: 'GHK-Cu for sale — 99.5% HPLC purity copper tripeptide for collagen, skin regeneration, and anti-aging research. Third-party COA, same-day USA shipping.',
  },
  'nad-plus': {
    title: 'Buy NAD+ Online | 99.8% Purity | COA Included | USA Shipping',
    description: 'Buy NAD+ (Nicotinamide Adenine Dinucleotide) online — 99.8% purity for cellular energy and longevity research. Third-party COA, same-day USA shipping, free shipping over $300.',
  },
  'aod-9604': {
    title: 'AOD-9604 for Sale | 99.0% HPLC + COA | Amino Fuel Labs',
    description: 'AOD-9604 for sale — 99.0% HPLC purity growth-hormone fragment (176–191) for fat-metabolism research. Third-party COA, same-day USA shipping.',
  },
  '5-amino-1mq': {
    title: 'Buy 5-Amino-1MQ Online | 99.2% Purity | COA Included | USA Shipping',
    description: 'Buy 5-Amino-1MQ online — 99.2% purity NNMT inhibitor for fat-metabolism and body-composition research. Third-party COA, same-day USA shipping.',
  },
  'slu-pp-322': {
    title: 'SLU-PP-322 for Sale | 99.0% HPLC + COA | Amino Fuel Labs',
    description: 'SLU-PP-322 for sale — 99.0% HPLC purity ERR agonist for exercise-mimetic and mitochondrial research. Third-party COA, same-day USA shipping.',
  },
  'peptides': {
    title: 'Buy Research Peptides Online | 99%+ HPLC Purity | COA Included | USA Shipping',
    description: 'Buy research peptides online from Amino Fuel Labs — 99%+ HPLC purity, third-party COA on every order, same-day USA shipping.',
  },
  'glp1-peptides': {
    title: 'Buy GLP-1 Peptides Online | Retatrutide, Tirzepatide, Semaglutide | USA Shipping',
    description: 'Buy GLP-1 research peptides online — Retatrutide (triple agonist), Tirzepatide (dual GIP/GLP-1), and related metabolic compounds. 99%+ HPLC purity, third-party COA.',
  },
  'wolverine-stack': {
    title: 'Wolverine Stack for Sale | BPC-157 + TB-500 + COA | Amino Fuel Labs',
    description: 'Wolverine Stack for sale — BPC-157 + TB-500 at 99%+ HPLC purity for soft-tissue repair research. Third-party COA on every vial, same-day USA shipping.',
  },
  'glow-stack': {
    title: 'Glow Stack for Sale | GHK-Cu + BPC-157 + TB-500 | Amino Fuel Labs',
    description: 'Glow Stack for sale — GHK-Cu + BPC-157 + TB-500 at 99%+ HPLC purity for skin, collagen, and connective-tissue research. Third-party COA, same-day USA shipping.',
  },
  'retatrutide-vs-tirzepatide': {
    title: 'Retatrutide vs Tirzepatide | Buy Both at 99%+ Purity | Amino Fuel Labs',
    description: 'Retatrutide vs Tirzepatide — full mechanism, weight-outcome, and purity comparison. Buy both at 99%+ HPLC purity with third-party COAs and same-day USA shipping.',
  },
  'tirzepatide-vs-semaglutide': {
    title: 'Tirzepatide vs Semaglutide | Mechanism, Outcomes, Where to Buy',
    description: 'Tirzepatide vs Semaglutide — full mechanism and weight-outcome comparison. Buy lab-tested Tirzepatide at 99.9% HPLC purity with third-party COA and same-day USA shipping.',
  },
  'retatrutide-vs-semaglutide': {
    title: 'Retatrutide vs Semaglutide | Triple Agonist vs GLP-1 | Buy Lab-Tested',
    description: 'Retatrutide vs Semaglutide — triple agonist vs single GLP-1 comparison. Buy lab-tested Retatrutide at 99.5% HPLC purity with third-party COA and same-day USA shipping.',
  },
};

function generateBuyLandingPageHTML(rawSlug: string): string {
  const slug = rawSlug.replace(/^\/+|\/+$/g, '').toLowerCase();
  if (!slug) return generateHomePageHTML();

  // Prefer the curated table; fall back to the product catalog for any remaining slug.
  const meta = BUY_LANDING_META[slug];
  const product = productBySlug.get(slug);
  const displayName = product?.name || slug.replace(/-/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());
  const title = meta?.title || `Buy ${displayName} | ${product?.purity || '99%+'} HPLC + COA | Amino Fuel Labs`;
  const description = meta?.description
    || `Buy ${displayName} research peptide from Amino Fuel Labs with third-party COA testing, ${product?.purity || '99%+'} verified purity, and fast US shipping for research use only.`;
  const canonicalUrl = `${BASE_URL}/buy/${slug}`;
  const image = `${BASE_URL}/og-image.png`;

  const productJsonLd = product ? {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: displayName,
    description,
    image,
    url: canonicalUrl,
    brand: { '@type': 'Brand', name: 'Amino Fuel Labs' },
    offers: {
      '@type': 'Offer',
      price: priceNumber(product.price),
      priceCurrency: 'USD',
      availability: 'https://schema.org/InStock',
      url: canonicalUrl,
      seller: { '@type': 'Organization', name: 'Amino Fuel Labs' },
    },
  } : null;

  const breadcrumbJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: BASE_URL },
      { '@type': 'ListItem', position: 2, name: 'Buy', item: `${BASE_URL}/research-peptides` },
      { '@type': 'ListItem', position: 3, name: displayName, item: canonicalUrl },
    ],
  };

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${escapeHtml(title)}</title>
  <meta name="description" content="${escapeHtml(description)}">
  <meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1">
  <link rel="canonical" href="${escapeHtml(canonicalUrl)}">
  <meta property="og:title" content="${escapeHtml(title)}">
  <meta property="og:description" content="${escapeHtml(description)}">
  <meta property="og:url" content="${escapeHtml(canonicalUrl)}">
  <meta property="og:type" content="product">
  <meta property="og:image" content="${image}">
  <meta property="og:site_name" content="Amino Fuel Labs">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="${escapeHtml(title)}">
  <meta name="twitter:description" content="${escapeHtml(description)}">
  <meta name="twitter:image" content="${image}">
  ${productJsonLd ? `<script type="application/ld+json">${safeJsonLd(productJsonLd)}</script>` : ''}
  <script type="application/ld+json">${safeJsonLd(breadcrumbJsonLd)}</script>
</head>
<body>
  <header>
    <nav>
      <a href="${BASE_URL}">Amino Fuel Labs</a> |
      <a href="${BASE_URL}/research-peptides">Research Peptides</a> |
      ${product ? `<a href="${BASE_URL}/coa/${product.id}">View COA</a> |` : ''}
      <a href="mailto:info@aminofuellabs.com">Contact</a>
    </nav>
  </header>
  <main>
    <article>
      <h1>${escapeHtml(displayName)} — Buy Lab-Tested Research Peptide</h1>
      <p>${escapeHtml(description)}</p>
      ${product ? `<p><strong>${escapeHtml(product.purity)} HPLC purity</strong> · <strong>Third-party COA included</strong> · <strong>Same-day USA shipping</strong> · <strong>Free shipping over $300</strong></p>` : ''}
      <section>
        <h2>Why buy ${escapeHtml(displayName)} from Amino Fuel Labs</h2>
        <ul>
          <li>Independently HPLC-verified purity — batch-specific third-party COA in every box.</li>
          <li>Mass-spectrometry identity confirmation on every Certificate of Analysis.</li>
          <li>Same-day dispatch on orders placed before 2:00 PM ET from our USA facility.</li>
          <li>Free shipping on orders over $300.</li>
          <li>Sold strictly for in-vitro laboratory research use — not for human consumption.</li>
        </ul>
      </section>
      ${product ? `<section>
        <h2>${escapeHtml(displayName)} Product Details</h2>
        <p><strong>Price:</strong> ${escapeHtml(product.price)}</p>
        <p><strong>Purity:</strong> ${escapeHtml(product.purity)} HPLC verified</p>
        <p>${escapeHtml(product.description)}</p>
        <p><a href="${BASE_URL}/buy/${slug}">Shop ${escapeHtml(displayName)} →</a></p>
      </section>` : ''}
    </article>
  </main>
  <footer>
    <p>&copy; 2026 Amino Fuel Labs. Research peptides for laboratory use only.</p>
    <p><a href="${BASE_URL}">Home</a> | <a href="${BASE_URL}/research-peptides">All Peptides</a> | <a href="${BASE_URL}/lab-reports">Lab Reports</a> | <a href="${BASE_URL}/blog">Blog</a></p>
  </footer>
</body>
</html>`;
}

Deno.serve(async (req) => {
  // Handle CORS preflight
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    const url = new URL(req.url);
    const path = url.searchParams.get('path') || '/';
    const force = url.searchParams.get('force') === 'true';
    
    // Check user agent for crawlers
    const userAgent = req.headers.get('user-agent') || '';
    const shouldPrerender = force || isCrawler(userAgent);
    
    console.log(`Prerender request: path=${path}, force=${force}, isCrawler=${isCrawler(userAgent)}`);
    
    if (!shouldPrerender) {
      return new Response(
        JSON.stringify({ 
          prerender: false,
          message: 'Request not from a recognized crawler',
          userAgent: userAgent.substring(0, 100)
        }),
        { 
          headers: { 
            ...corsHeaders,
            'Content-Type': 'application/json'
          }
        }
      );
    }

    // Redirect stray /index to canonical homepage
    if (path === '/index') {
      return new Response(null, {
        status: 301,
        headers: {
          ...corsHeaders,
          'Location': `${BASE_URL}/`,
          'Cache-Control': 'public, max-age=86400',
        },
      });
    }

    // Legacy product URLs → permanent redirect to the canonical /buy/:slug.
    const legacyTarget = legacyRedirectTarget(path);
    if (legacyTarget) {
      return new Response(null, {
        status: 301,
        headers: {
          ...corsHeaders,
          'Location': `${BASE_URL}${legacyTarget}`,
          'Cache-Control': 'public, max-age=86400',
        },
      });
    }


    let html: string;

    // Route to appropriate page generator
    if (path === '/' || path === '') {
      html = generateHomePageHTML();
    } else if (path === '/blog') {
      html = generateBlogPageHTML();
    } else if (path.startsWith('/blog/')) {
      html = generateBlogPostHTML(path.replace('/blog/', ''));
    } else if (path === '/coa') {
      html = generateCOAPageHTML();
    } else if (path.startsWith('/coa/')) {
      const productId = path.replace('/coa/', '');
      html = generateProductPageHTML(productId);
    } else if (path.startsWith('/buy/')) {
      const buySlug = path.replace('/buy/', '').replace(/\/+$/, '').toLowerCase();
      // Single-product slugs get the rich product landing markup; editorial
      // slugs (comparisons, stacks, category guides) get their own buy page.
      html = productBySlug.has(buySlug)
        ? generatePeptideLandingPageHTML(buySlug)
        : generateBuyLandingPageHTML(buySlug);

    } else if (path.startsWith('/products/')) {
      const productSlug = path.replace('/products/', '');
      html = generateProductPageHTML(productSlug);
    } else if (path === '/terms') {
      html = generateLegalPageHTML('terms');
    } else if (path === '/disclaimer') {
      html = generateLegalPageHTML('disclaimer');
    } else {
      html = generateHomePageHTML();
    }

    return new Response(html, {
      headers: {
        ...corsHeaders,
        'Content-Type': 'text/html; charset=utf-8',
        'Cache-Control': 'public, max-age=3600, s-maxage=86400',
        'X-Prerendered': 'true',
        'X-Robots-Tag': 'index, follow',
      },
    });
  } catch (error) {
    console.error('Prerender error:', error);
    return new Response(
      JSON.stringify({ error: 'Failed to generate prerendered content' }),
      { 
        status: 500, 
        headers: { 
          ...corsHeaders,
          'Content-Type': 'application/json'
        }
      }
    );
  }
});
