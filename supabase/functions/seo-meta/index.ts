const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Content-Type': 'application/json',
  'Cache-Control': 'public, max-age=3600, s-maxage=86400',
};

const BASE_URL = 'https://www.aminofuellabs.com';

// SEO-optimized meta data for all pages
const pageMeta: Record<string, {
  title: string;
  description: string;
  keywords: string[];
  ogType: string;
}> = {
  '/': {
    title: 'Lab Tested Peptides | Best Priced Pharmaceutical Grade Peptides | 99%+ Purity',
    description: 'Shop premium research peptides including Retatrutide, BPC-157, GHK-Cu, NAD+, Tirzepatide, MOTS-C and more. Lab-tested with COAs, 99%+ purity, fast US shipping, and trusted research quality.',
    keywords: ['lab tested peptides', 'best priced peptides', 'pharmaceutical grade peptides', 'buy peptides online', 'research peptides USA', 'peptide supplier', 'BPC-157', 'TB-500', 'Tirzepatide', 'GHK-Cu', 'high purity peptides', 'pharma grade peptides'],
    ogType: 'website',
  },
  '/blog': {
    title: 'Peptide Research Blog | Scientific Articles & Guides',
    description: 'Expert peptide research articles, scientific guides, and educational content. Learn about BPC-157, TB-500, GHK-Cu benefits, storage, and research protocols.',
    keywords: ['peptide research', 'peptide blog', 'peptide articles', 'BPC-157 guide', 'peptide science'],
    ogType: 'website',
  },
  '/coa': {
    title: 'Certificates of Analysis (COA) | Third-Party Lab Testing',
    description: 'View third-party lab test results and Certificates of Analysis for all Amino Fuel Labs peptides. HPLC and Mass Spectrometry verified purity.',
    keywords: ['peptide COA', 'certificate of analysis', 'lab testing', 'HPLC testing', 'peptide purity'],
    ogType: 'website',
  },
};

// Complete product-specific SEO meta data with unique descriptions
const productMeta: Record<string, {
  title: string;
  description: string;
  keywords: string[];
  purity: string;
  price: string;
}> = {
  'bpc-157': {
    title: 'Buy BPC-157 10mg | 99.1% Purity | Healing Peptide',
    description: 'Buy BPC-157 peptide 10mg with 99.1% purity. Research-grade Body Protective Compound for gut health, tendon repair & tissue healing. COA verified, fast USA shipping.',
    keywords: ['buy BPC-157', 'BPC-157 for sale', 'body protection compound', 'healing peptide', 'tissue repair peptide'],
    purity: '99.1%',
    price: '60.00',
  },
  'tb-500': {
    title: 'Buy TB-500 10mg | 99.3% Purity | Recovery Peptide',
    description: 'Buy TB-500 peptide 10mg with 99.3% purity. Thymosin Beta-4 for wound healing, tissue repair & angiogenesis research. Lab-verified, COA included, fast US shipping.',
    keywords: ['buy TB-500', 'TB-500 for sale', 'thymosin beta-4', 'recovery peptide', 'wound healing'],
    purity: '99.3%',
    price: '65.00',
  },
  'tirzepatide': {
    title: 'Buy Tirzepatide 30mg | 99.6% Purity | GLP-1/GIP Peptide',
    description: 'Buy Tirzepatide peptide 30mg with 99.6% purity. Dual GIP/GLP-1 receptor agonist for weight management & metabolic research. Lab-tested, COA included, USA shipping.',
    keywords: ['buy Tirzepatide', 'Tirzepatide for sale', 'GLP-1 peptide', 'weight loss peptide', 'metabolic peptide'],
    purity: '99.6%',
    price: '290.00',
  },
  'semaglutide': {
    title: 'Buy Semaglutide 5mg | 99.5% Purity | GLP-1 Receptor Agonist',
    description: 'Buy Semaglutide peptide 5mg with 99.5% purity. GLP-1 receptor agonist for appetite & glucose regulation research. COA verified, fast USA shipping.',
    keywords: ['buy Semaglutide', 'Semaglutide for sale', 'GLP-1 agonist', 'Ozempic peptide', 'weight management'],
    purity: '99.5%',
    price: '125.00',
  },
  'ghk-cu': {
    title: 'Buy GHK-Cu 100mg | 99.2% Purity | Copper Peptide',
    description: 'Buy GHK-Cu copper peptide 100mg with 99.2% purity. Research-grade for skin regeneration, collagen & anti-aging research. COA verified, fast US shipping.',
    keywords: ['buy GHK-Cu', 'GHK-Cu for sale', 'copper peptide', 'anti-aging peptide', 'skin regeneration'],
    purity: '99.2%',
    price: '55.00',
  },
  'epithalon': {
    title: 'Buy Epithalon 10mg | 99.1% Purity | Telomerase Peptide',
    description: 'Buy Epithalon peptide 10mg with 99.1% purity. Telomerase activator for longevity & anti-aging research. Lab-tested, COA included, USA shipping.',
    keywords: ['buy Epithalon', 'Epitalon for sale', 'telomerase peptide', 'longevity peptide', 'anti-aging research'],
    purity: '99.1%',
    price: '38.00',
  },
  'nad-plus': {
    title: 'Buy NAD+ 500mg | 99.4% Purity | Cellular Energy',
    description: 'Buy NAD+ 500mg with 99.4% purity. Nicotinamide Adenine Dinucleotide for cellular energy & longevity research. Lab-tested, COA included, fast USA shipping.',
    keywords: ['buy NAD+', 'NAD plus for sale', 'cellular energy', 'anti-aging NAD', 'longevity compound'],
    purity: '99.4%',
    price: '125.00',
  },
  'semax': {
    title: 'Buy Semax 10mg | 99.2% Purity | Nootropic Peptide',
    description: 'Buy Semax nootropic peptide 10mg with 99.2% purity. Research-grade for cognitive enhancement & neuroprotection. COA verified, fast US shipping.',
    keywords: ['buy Semax', 'Semax for sale', 'nootropic peptide', 'cognitive enhancement', 'brain peptide'],
    purity: '99.2%',
    price: '58.00',
  },
  'selank': {
    title: 'Buy Selank 10mg | 99.1% Purity | Anxiolytic Peptide',
    description: 'Buy Selank peptide 10mg with 99.1% purity. Anxiolytic peptide for stress reduction & cognitive research. Lab-verified, COA included, USA shipping.',
    keywords: ['buy Selank', 'Selank for sale', 'anxiolytic peptide', 'stress reduction', 'anti-anxiety peptide'],
    purity: '99.1%',
    price: '58.00',
  },
  'retatrutide': {
    title: 'Buy Retatrutide 10mg | 99.4% Purity | Triple Agonist',
    description: 'Buy Retatrutide peptide 10mg with 99.4% purity. Triple agonist (GIP/GLP-1/glucagon) for metabolic & weight loss research. COA included, fast USA shipping.',
    keywords: ['buy Retatrutide', 'Retatrutide for sale', 'triple agonist', 'weight loss peptide', 'metabolic research'],
    purity: '99.4%',
    price: '189.00',
  },
  'cjc-1295-ipamorelin': {
    title: 'Buy CJC-1295/Ipamorelin 10mg | 99.2% Purity | Growth Peptide',
    description: 'Buy CJC-1295/Ipamorelin blend 10mg with 99.2% purity. Synergistic GHRH/GHRP stack for growth hormone research. COA verified, fast US shipping.',
    keywords: ['buy CJC-1295', 'Ipamorelin for sale', 'GHRP blend', 'growth hormone peptide', 'HGH peptide'],
    purity: '99.2%',
    price: '75.00',
  },
  'mots-c': {
    title: 'Buy MOTS-c 10mg | 99.1% Purity | Mitochondrial Peptide',
    description: 'Buy MOTS-c peptide 10mg with 99.1% purity. Mitochondrial peptide for exercise mimetic & metabolic research. Lab-verified, COA included, fast USA shipping.',
    keywords: ['buy MOTS-C', 'MOTS-C for sale', 'mitochondrial peptide', 'exercise mimetic', 'AMPK activator'],
    purity: '99.1%',
    price: '62.00',
  },
  'mots-c-40mg': {
    title: 'Buy MOTS-c 40mg | 99.1% Purity | High-Dose Mitochondrial',
    description: 'Buy MOTS-c 40mg high-dose with 99.1% purity. Mitochondrial peptide for extended metabolic & exercise research protocols. COA verified, USA shipping.',
    keywords: ['buy MOTS-C 40mg', 'MOTS-C high dose', 'mitochondrial peptide', 'exercise mimetic', 'metabolic research'],
    purity: '99.1%',
    price: '149.00',
  },
  'aod-9604': {
    title: 'Buy AOD-9604 10mg | 99.2% Purity | HGH Fragment',
    description: 'Buy AOD-9604 peptide 10mg with 99.2% purity. HGH fragment for fat metabolism & weight management research. COA verified, fast USA shipping.',
    keywords: ['buy AOD-9604', 'AOD-9604 for sale', 'HGH fragment', 'fat metabolism', 'weight loss peptide'],
    purity: '99.2%',
    price: '52.00',
  },
  'tesamorelin': {
    title: 'Buy Tesamorelin 5mg | 99.3% Purity | GHRH Analog',
    description: 'Buy Tesamorelin peptide 5mg with 99.3% purity. GHRH analog for growth hormone release & body composition research. Lab-verified, COA included.',
    keywords: ['buy Tesamorelin', 'Tesamorelin for sale', 'GHRH analog', 'growth hormone peptide', 'body composition'],
    purity: '99.3%',
    price: '85.00',
  },
  'kpv': {
    title: 'Buy KPV 10mg | 99.1% Purity | Anti-Inflammatory Peptide',
    description: 'Buy KPV peptide 10mg with 99.1% purity. Alpha-MSH fragment for anti-inflammatory & gut health research. COA verified, fast USA shipping.',
    keywords: ['buy KPV', 'KPV for sale', 'alpha-MSH', 'anti-inflammatory peptide', 'gut health peptide'],
    purity: '99.1%',
    price: '55.00',
  },
  'vip': {
    title: 'Buy VIP 10mg | 98.9% Purity | Neuroprotective Peptide',
    description: 'Buy VIP peptide 10mg with 98.9% purity. Vasoactive intestinal peptide for immune & neuroprotection research. Lab-verified, COA included, USA shipping.',
    keywords: ['buy VIP', 'VIP peptide for sale', 'vasoactive intestinal peptide', 'neuroprotection', 'immune modulation'],
    purity: '98.9%',
    price: '75.00',
  },
  'thymalin': {
    title: 'Buy Thymalin 10mg | 99.0% Purity | Thymic Peptide',
    description: 'Buy Thymalin peptide 10mg with 99.0% purity. Thymic bioregulator for immune modulation & longevity research. COA verified, fast US shipping.',
    keywords: ['buy Thymalin', 'Thymalin for sale', 'thymic peptide', 'immune modulation', 'bioregulator'],
    purity: '99.0%',
    price: '62.00',
  },
  'thymosin-alpha-1': {
    title: 'Buy Thymosin Alpha-1 10mg | 99.2% Purity | Immune Peptide',
    description: 'Buy Thymosin Alpha-1 10mg with 99.2% purity. Thymic peptide for immune modulation & viral defense research. COA verified, fast US shipping.',
    keywords: ['buy Thymosin Alpha-1', 'Thymosin Alpha-1 for sale', 'immune peptide', 'T-cell modulator', 'viral defense'],
    purity: '99.2%',
    price: '68.00',
  },
  'll-37': {
    title: 'Buy LL-37 5mg | 99.0% Purity | Antimicrobial Peptide',
    description: 'Buy LL-37 peptide 5mg with 99.0% purity. Antimicrobial cathelicidin for immune & wound healing research. Lab-verified, COA included, USA shipping.',
    keywords: ['buy LL-37', 'LL-37 for sale', 'cathelicidin', 'antimicrobial peptide', 'immune research'],
    purity: '99.0%',
    price: '72.00',
  },
  'ss-31': {
    title: 'Buy SS-31 Elamipretide 10mg | 99.0% Purity | Mitochondrial',
    description: 'Buy SS-31 Elamipretide 10mg with 99.0% purity. Mitochondria-targeted peptide for cellular energy & cardioprotection research. COA verified, USA shipping.',
    keywords: ['buy SS-31', 'Elamipretide for sale', 'mitochondrial peptide', 'cellular energy', 'cardioprotection'],
    purity: '99.0%',
    price: '72.00',
  },
  'dsip': {
    title: 'Buy DSIP 5mg | 99.0% Purity | Delta Sleep Peptide',
    description: 'Buy DSIP delta sleep peptide 5mg with 99.0% purity. Neuropeptide for sleep regulation & stress research. Lab-verified, COA included, USA shipping.',
    keywords: ['buy DSIP', 'DSIP for sale', 'delta sleep peptide', 'sleep research', 'stress reduction'],
    purity: '99.0%',
    price: '48.00',
  },
  'aicar': {
    title: 'Buy AICAR 50mg | 99.3% Purity | AMPK Activator',
    description: 'Buy AICAR 50mg with 99.3% purity. AMPK activator for endurance & metabolic research. Lab-verified, COA included, fast US shipping.',
    keywords: ['buy AICAR', 'AICAR for sale', 'AMPK activator', 'exercise mimetic', 'endurance research'],
    purity: '99.3%',
    price: '65.00',
  },
  'pt-141': {
    title: 'Buy PT-141 10mg | 99.0% Purity | Bremelanotide',
    description: 'Buy PT-141 Bremelanotide 10mg with 99.0% purity. Melanocortin receptor agonist for sexual function research. COA verified, fast USA shipping.',
    keywords: ['buy PT-141', 'PT-141 for sale', 'Bremelanotide', 'melanocortin peptide', 'research peptide'],
    purity: '99.0%',
    price: '42.00',
  },
  'melanotan-1': {
    title: 'Buy Melanotan 1 10mg | 99.1% Purity | Tanning Peptide',
    description: 'Buy Melanotan-I 10mg with 99.1% purity. Alpha-MSH analog for photoprotection & melanogenesis research. Lab-verified, COA included, USA shipping.',
    keywords: ['buy Melanotan 1', 'Melanotan I for sale', 'tanning peptide', 'melanogenesis', 'photoprotection'],
    purity: '99.1%',
    price: '42.00',
  },
  'melanotan-2': {
    title: 'Buy Melanotan 2 10mg | 99.0% Purity | MT-2 Peptide',
    description: 'Buy Melanotan-II 10mg with 99.0% purity. Melanocortin peptide for tanning & melanogenesis research. COA verified, fast US shipping.',
    keywords: ['buy Melanotan 2', 'MT-2 for sale', 'Melanotan II', 'tanning peptide', 'melanocortin'],
    purity: '99.0%',
    price: '36.00',
  },
  'hmg': {
    title: 'Buy HMG 75IU | 99.1% Purity | Fertility Peptide',
    description: 'Buy HMG 75IU with 99.1% purity. Human menopausal gonadotropin for fertility research. Lab-verified, COA included, fast USA shipping.',
    keywords: ['buy HMG', 'HMG 75IU', 'HMG for sale', 'human menopausal gonadotropin', 'fertility peptide', 'FSH LH'],
    purity: '99.1%',
    price: '52.00',
  },
  'hcg': {
    title: 'Buy HCG 5000IU | 99.3% Purity | Gonadotropin',
    description: 'Buy HCG 5000IU with 99.3% purity. Human chorionic gonadotropin for fertility & endocrine research. COA verified, fast US shipping.',
    keywords: ['buy HCG', 'HCG for sale', 'human chorionic gonadotropin', 'fertility hormone', 'endocrine research'],
    purity: '99.3%',
    price: '48.00',
  },
  'hgh': {
    title: 'Buy HGH 100IU | 99.5% Purity | Growth Hormone',
    description: 'Buy HGH 100IU kit with 99.5% purity. Recombinant human growth hormone for anti-aging & performance research. Lab-verified, COA included, USA shipping.',
    keywords: ['buy HGH', 'HGH for sale', 'human growth hormone', 'somatotropin', 'growth hormone research'],
    purity: '99.5%',
    price: '285.00',
  },
  'ara-290': {
    title: 'Buy ARA-290 10mg | 99.1% Purity | Neuroprotective',
    description: 'Buy ARA-290 peptide 10mg with 99.1% purity. Innate repair receptor agonist for neuropathy & tissue repair research. COA verified, USA shipping.',
    keywords: ['buy ARA-290', 'ARA-290 for sale', 'cibinetide', 'neuroprotection', 'tissue repair peptide'],
    purity: '99.1%',
    price: '68.00',
  },
  'slu-pp-322': {
    title: 'Buy SLU-PP-322 10mg | 99.0% Purity | Metabolic Modulator',
    description: 'Buy SLU-PP-322 peptide 10mg with 99.0% purity. Novel metabolic modulator for glucose & lipid metabolism research. COA verified, fast US shipping.',
    keywords: ['buy SLU-PP-322', 'SLU-PP-322 for sale', 'metabolic modulator', 'metabolic research', 'research peptide'],
    purity: '99.0%',
    price: '80.00',
  },
  '5-amino-1mq': {
    title: 'Buy 5-Amino-1MQ 50mg | 99.2% Purity | NNMT Inhibitor',
    description: 'Buy 5-Amino-1MQ 50mg with 99.2% purity. NNMT inhibitor for fat metabolism & body composition research. Lab-verified, COA included, USA shipping.',
    keywords: ['buy 5-Amino-1MQ', '5-Amino-1MQ for sale', 'NNMT inhibitor', 'metabolic research', 'body composition'],
    purity: '99.2%',
    price: '58.00',
  },
  'bac-water': {
    title: 'Buy Reconstitution BA Water & syringes | USP Grade | Peptide Supplies',
    description: 'Buy Peptide Starter Kit with BAC reconstitution water and syringes. USP-grade sterile BAC water with 0.9% benzyl alcohol. Fast USA shipping.',
    keywords: ['buy starter kit', 'bac water for sale', 'peptide supplies', 'peptide reconstitution', 'syringes'],
    purity: 'USP Grade',
    price: '37.99',
  },
  'retatrutide-30mg': {
    title: 'Buy Retatrutide 30mg | 99.4% Purity | High-Dose Triple Agonist',
    description: 'Buy Retatrutide 30mg high-dose with 99.4% purity. Triple agonist for advanced metabolic & weight loss research. Lab-verified, COA included, USA shipping.',
    keywords: ['buy Retatrutide 30mg', 'Retatrutide high dose', 'triple agonist', 'weight loss peptide', 'metabolic research'],
    purity: '99.4%',
    price: '300.00',
  },
};

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const url = new URL(req.url);
    const path = url.searchParams.get('path') || '/';
    const productSlug = url.searchParams.get('product');

    let meta;

    if (productSlug && productMeta[productSlug]) {
      const product = productMeta[productSlug];
      meta = {
        title: product.title,
        description: product.description,
        keywords: product.keywords,
        ogType: 'product',
        canonical: `${BASE_URL}/coa/${productSlug}`,
        image: `${BASE_URL}/favicon.png`,
        price: product.price,
        purity: product.purity,
      };
    } else if (pageMeta[path]) {
      meta = {
        ...pageMeta[path],
        canonical: `${BASE_URL}${path === '/' ? '' : path}`,
        image: `${BASE_URL}/favicon.png`,
      };
    } else {
      // Default meta
      meta = {
        ...pageMeta['/'],
        canonical: BASE_URL,
        image: `${BASE_URL}/favicon.png`,
      };
    }

    // Add common meta properties
    const fullMeta = {
      ...meta,
      siteName: 'Amino Fuel Labs',
      twitterHandle: '@AminoFuelLabs',
      locale: 'en_US',
      robots: path.includes('cart') || path.includes('checkout') || path.includes('auth') || path.includes('profile')
        ? 'noindex, nofollow'
        : 'index, follow, max-image-preview:large, max-snippet:-1',
    };

    return new Response(JSON.stringify(fullMeta, null, 2), {
      headers: corsHeaders,
    });
  } catch (error) {
    console.error('Meta generation error:', error);
    return new Response(
      JSON.stringify({ error: 'Failed to generate meta data' }),
      { status: 500, headers: corsHeaders }
    );
  }
});
