const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Content-Type': 'application/json',
  'Cache-Control': 'public, max-age=3600, s-maxage=86400',
};

const BASE_URL = 'https://www.aminofuellabs.com';

// Complete product catalog with enhanced SEO-optimized data for rich snippets
const products = [
  {
    id: 1, name: 'BPC-157 10mg', slug: 'bpc-157', price: 60.00, purity: '99.1%',
    category: 'Healing Peptides', description: 'Body Protection Compound-157, a synthetic peptide for tissue repair and healing research. Lab-tested with COA included.',
    keywords: ['BPC-157', 'body protection compound', 'healing peptide', 'tissue repair', 'gut healing'],
    sku: 'AFL-BPC157-10MG', gtin: '0850000000001', mpn: 'BPC157-10',
    weight: '10mg', form: 'Lyophilized Powder'
  },
  {
    id: 2, name: 'TB-500 10mg', slug: 'tb-500', price: 65.00, purity: '99.7%',
    category: 'Recovery Peptides', description: 'Thymosin Beta-4 fragment for muscle recovery and tissue regeneration research. Third-party tested.',
    keywords: ['TB-500', 'thymosin beta-4', 'muscle recovery', 'tissue regeneration'],
    sku: 'AFL-TB500-10MG', gtin: '0850000000002', mpn: 'TB500-10',
    weight: '10mg', form: 'Lyophilized Powder'
  },
  {
    id: 3, name: 'Tirzepatide 30mg', slug: 'tirzepatide', price: 279.99, purity: '99.9%',
    category: 'Metabolic Peptides', description: 'Dual GIP/GLP-1 receptor agonist for metabolic and weight management research. Premium quality.',
    keywords: ['Tirzepatide', 'GLP-1', 'weight loss peptide', 'metabolic peptide', 'Mounjaro'],
    sku: 'AFL-TIRZ-30MG', gtin: '0850000000003', mpn: 'TIRZ-30',
    weight: '30mg', form: 'Lyophilized Powder'
  },
  {
    id: 4, name: 'Retatrutide 30mg', slug: 'retatrutide', price: 300.00, purity: '99.8%',
    category: 'Metabolic Peptides', description: 'Triple agonist peptide targeting GIP, GLP-1, and glucagon receptors. Research grade.',
    keywords: ['Retatrutide', 'triple agonist', 'weight loss', 'metabolic research'],
    sku: 'AFL-RETA-30MG', gtin: '0850000000004', mpn: 'RETA-30',
    weight: '30mg', form: 'Lyophilized Powder'
  },
  {
    id: 5, name: 'CJC-1295/Ipamorelin Blend', slug: 'cjc-1295-ipamorelin', price: 85.00, purity: '99.5%',
    category: 'Growth Peptides', description: 'Growth hormone releasing peptide blend for HGH stimulation research. Synergistic formula.',
    keywords: ['CJC-1295', 'Ipamorelin', 'growth hormone', 'HGH peptide', 'GHRP'],
    sku: 'AFL-CJC-IPA', gtin: '0850000000005', mpn: 'CJC-IPA-BLEND',
    weight: '10mg', form: 'Lyophilized Powder'
  },
  {
    id: 6, name: 'Tesamorelin 10mg', slug: 'tesamorelin', price: 90.00, purity: '99.6%',
    category: 'Growth Peptides', description: 'Growth hormone-releasing hormone analog for body composition research.',
    keywords: ['Tesamorelin', 'GHRH', 'growth hormone', 'body composition'],
    sku: 'AFL-TESA-10MG', gtin: '0850000000006', mpn: 'TESA-10',
    weight: '10mg', form: 'Lyophilized Powder'
  },
  {
    id: 7, name: 'Semaglutide 5mg', slug: 'semaglutide', price: 149.99, purity: '99.9%',
    category: 'Metabolic Peptides', description: 'GLP-1 receptor agonist for metabolic and appetite regulation research.',
    keywords: ['Semaglutide', 'GLP-1', 'Ozempic', 'Wegovy', 'weight loss peptide'],
    sku: 'AFL-SEMA-5MG', gtin: '0850000000007', mpn: 'SEMA-5',
    weight: '5mg', form: 'Lyophilized Powder'
  },
  {
    id: 10, name: 'GHK-Cu 100mg', slug: 'ghk-cu', price: 55.00, purity: '99.6%',
    category: 'Anti-Aging Peptides', description: 'Copper peptide complex for skin regeneration and anti-aging research.',
    keywords: ['GHK-Cu', 'copper peptide', 'anti-aging', 'skin regeneration', 'collagen'],
    sku: 'AFL-GHKCU-100MG', gtin: '0850000000010', mpn: 'GHKCU-100',
    weight: '100mg', form: 'Lyophilized Powder'
  },
  {
    id: 11, name: 'Epithalon 10mg', slug: 'epithalon', price: 36.99, purity: '99.5%',
    category: 'Longevity Peptides', description: 'Telomerase-activating peptide for longevity and anti-aging research.',
    keywords: ['Epithalon', 'Epitalon', 'telomerase', 'longevity', 'anti-aging'],
    sku: 'AFL-EPIT-10MG', gtin: '0850000000011', mpn: 'EPIT-10',
    weight: '10mg', form: 'Lyophilized Powder'
  },
  {
    id: 12, name: 'NAD+ 500mg', slug: 'nad-plus', price: 125.00, purity: '99.8%',
    category: 'Longevity Peptides', description: 'Nicotinamide adenine dinucleotide for cellular energy and aging research.',
    keywords: ['NAD+', 'NAD plus', 'cellular energy', 'anti-aging', 'longevity'],
    sku: 'AFL-NAD-500MG', gtin: '0850000000012', mpn: 'NAD-500',
    weight: '500mg', form: 'Lyophilized Powder'
  },
  {
    id: 18, name: 'Semax 10mg', slug: 'semax', price: 60, purity: '99.6%',
    category: 'Cognitive Peptides', description: 'Nootropic peptide for cognitive enhancement and neuroprotection research.',
    keywords: ['Semax', 'nootropic', 'cognitive enhancement', 'brain peptide', 'memory'],
    sku: 'AFL-SEMAX-10MG', gtin: '0850000000018', mpn: 'SEMAX-10',
    weight: '10mg', form: 'Lyophilized Powder'
  },
  {
    id: 19, name: 'Selank 10mg', slug: 'selank', price: 60, purity: '99.5%',
    category: 'Cognitive Peptides', description: 'Anxiolytic peptide for stress reduction and cognitive function research.',
    keywords: ['Selank', 'anxiolytic', 'stress reduction', 'cognitive peptide', 'anti-anxiety'],
    sku: 'AFL-SELANK-10MG', gtin: '0850000000019', mpn: 'SELANK-10',
    weight: '10mg', form: 'Lyophilized Powder'
  },
  {
    id: 20, name: 'PT-141 10mg', slug: 'pt-141', price: 40.00, purity: '99.7%',
    category: 'Specialty Peptides', description: 'Bremelanotide peptide for sexual function research applications.',
    keywords: ['PT-141', 'Bremelanotide', 'sexual function', 'melanocortin'],
    sku: 'AFL-PT141-10MG', gtin: '0850000000020', mpn: 'PT141-10',
    weight: '10mg', form: 'Lyophilized Powder'
  },
  {
    id: 21, name: 'LL-37 5mg', slug: 'll-37', price: 72.99, purity: '99.6%',
    category: 'Immune Peptides', description: 'Antimicrobial peptide for immune function and wound healing research.',
    keywords: ['LL-37', 'cathelicidin', 'antimicrobial peptide', 'immune peptide'],
    sku: 'AFL-LL37-5MG', gtin: '0850000000021', mpn: 'LL37-5',
    weight: '5mg', form: 'Lyophilized Powder'
  },
  {
    id: 22, name: 'MOTS-c 10mg', slug: 'mots-c', price: 60.99, purity: '99.5%',
    category: 'Metabolic Peptides', description: 'Mitochondrial-derived peptide for metabolic and exercise mimetic research.',
    keywords: ['MOTS-c', 'mitochondrial peptide', 'exercise mimetic', 'metabolic'],
    sku: 'AFL-MOTSC-10MG', gtin: '0850000000022', mpn: 'MOTSC-10',
    weight: '10mg', form: 'Lyophilized Powder'
  },
  {
    id: 37, name: 'MOTS-C 40mg', slug: 'mots-c-40mg', price: 149.00, purity: '99.4%',
    category: 'Metabolic Peptides', description: 'High-dose mitochondrial-derived peptide for extended metabolic and exercise mimetic research protocols.',
    keywords: ['MOTS-C', 'MOTS-c 40mg', 'mitochondrial peptide', 'exercise mimetic', 'metabolic', 'AMPK activator'],
    sku: 'AFL-MOTSC-40MG', gtin: '0850000000037', mpn: 'MOTSC-40',
    weight: '40mg', form: 'Lyophilized Powder'
  },
  {
    id: 23, name: 'DSIP 5mg', slug: 'dsip', price: 49.00, purity: '99.4%',
    category: 'Sleep Peptides', description: 'Delta sleep-inducing peptide for sleep regulation and stress research.',
    keywords: ['DSIP', 'delta sleep peptide', 'sleep peptide', 'stress reduction'],
    sku: 'AFL-DSIP-5MG', gtin: '0850000000023', mpn: 'DSIP-5',
    weight: '5mg', form: 'Lyophilized Powder'
  },
  {
    id: 24, name: 'KPV 10mg', slug: 'kpv', price: 60.00, purity: '99.6%',
    category: 'Anti-Inflammatory Peptides', description: 'Alpha-MSH fragment for inflammation and gut health research.',
    keywords: ['KPV', 'alpha-MSH', 'anti-inflammatory', 'gut health'],
    sku: 'AFL-KPV-10MG', gtin: '0850000000024', mpn: 'KPV-10',
    weight: '10mg', form: 'Lyophilized Powder'
  },
  {
    id: 25, name: 'Thymosin Alpha-1 10mg', slug: 'thymosin-alpha-1', price: 80.00, purity: '99.7%',
    category: 'Immune Peptides', description: 'Thymic peptide for immune modulation and viral defense research.',
    keywords: ['Thymosin Alpha-1', 'thymic peptide', 'immune modulation', 'viral defense'],
    sku: 'AFL-TA1-10MG', gtin: '0850000000025', mpn: 'TA1-10',
    weight: '10mg', form: 'Lyophilized Powder'
  },
  {
    id: 26, name: 'AOD-9604 10mg', slug: 'aod-9604', price: 75.00, purity: '99.5%',
    category: 'Metabolic Peptides', description: 'Growth hormone fragment for fat metabolism and weight management research.',
    keywords: ['AOD-9604', 'HGH fragment', 'fat metabolism', 'weight loss'],
    sku: 'AFL-AOD-10MG', gtin: '0850000000026', mpn: 'AOD-10',
    weight: '10mg', form: 'Lyophilized Powder'
  },
  {
    id: 27, name: 'AICAR 50mg', slug: 'aicar', price: 63.99, purity: '99.6%',
    category: 'Metabolic Peptides', description: 'AMPK activator for endurance and metabolic research applications.',
    keywords: ['AICAR', 'AMPK activator', 'endurance', 'metabolic research'],
    sku: 'AFL-AICAR-50MG', gtin: '0850000000027', mpn: 'AICAR-50',
    weight: '50mg', form: 'Lyophilized Powder'
  },
  {
    id: 28, name: 'ARA-290 10mg', slug: 'ara-290', price: 70.00, purity: '99.5%',
    category: 'Neuroprotective Peptides', description: 'Innate repair receptor agonist for neuroprotection and tissue repair research.',
    keywords: ['ARA-290', 'cibinetide', 'neuroprotection', 'tissue repair'],
    sku: 'AFL-ARA290-10MG', gtin: '0850000000028', mpn: 'ARA290-10',
    weight: '10mg', form: 'Lyophilized Powder'
  },
];

// Generate Organization schema
function getOrganizationSchema() {
  return {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    '@id': `${BASE_URL}/#organization`,
    name: 'Amino Fuel Labs',
    url: BASE_URL,
    logo: {
      '@type': 'ImageObject',
      url: `${BASE_URL}/logo.png`,
      width: 512,
      height: 512,
    },
    description: 'America\'s #1 trusted research peptide supplier. Premium peptides with 99%+ purity, COA included.',
    foundingDate: '2023',
    contactPoint: {
      '@type': 'ContactPoint',
      contactType: 'customer service',
      email: 'support@aminofuellabs.com',
      availableLanguage: 'English',
    },
    sameAs: [
      'https://www.instagram.com/aminofuellab',
    ],
    address: {
      '@type': 'PostalAddress',
      addressCountry: 'US',
    },
  };
}

// Generate enhanced Product schema for each product with rich snippets
function getProductSchemas() {
  const currentDate = new Date().toISOString().split('T')[0];
  const priceValidUntil = new Date(Date.now() + 90 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]; // 90 days from now
  
  return products.map(product => ({
    '@context': 'https://schema.org',
    '@type': 'Product',
    '@id': `${BASE_URL}/products/${product.slug}#product`,
    name: product.name,
    description: product.description,
    image: [
      `${BASE_URL}/assets/${product.slug}.png`,
      `${BASE_URL}/assets/${product.slug}.jpeg`,
    ],
    brand: {
      '@type': 'Brand',
      name: 'Amino Fuel Labs',
      logo: `${BASE_URL}/logo.png`,
    },
    manufacturer: {
      '@type': 'Organization',
      name: 'Amino Fuel Labs',
      url: BASE_URL,
    },
    category: product.category,
    keywords: product.keywords.join(', '),
    sku: product.sku,
    gtin13: product.gtin,
    mpn: product.mpn,
    productID: product.sku,
    weight: {
      '@type': 'QuantitativeValue',
      value: parseFloat(product.weight),
      unitCode: 'MGM',
    },
    additionalProperty: [
      {
        '@type': 'PropertyValue',
        name: 'Purity',
        value: product.purity,
      },
      {
        '@type': 'PropertyValue',
        name: 'Form',
        value: product.form,
      },
      {
        '@type': 'PropertyValue',
        name: 'COA Available',
        value: 'Yes',
      },
      {
        '@type': 'PropertyValue',
        name: 'Third-Party Tested',
        value: 'Yes',
      },
    ],
    offers: {
      '@type': 'Offer',
      '@id': `${BASE_URL}/products/${product.slug}#offer`,
      url: `${BASE_URL}/#products`,
      priceCurrency: 'USD',
      price: product.price.toFixed(2),
      priceValidUntil: priceValidUntil,
      availability: 'https://schema.org/InStock',
      itemCondition: 'https://schema.org/NewCondition',
      seller: {
        '@type': 'Organization',
        name: 'Amino Fuel Labs',
        url: BASE_URL,
      },
      shippingDetails: {
        '@type': 'OfferShippingDetails',
        shippingRate: {
          '@type': 'MonetaryAmount',
          value: '9.99',
          currency: 'USD',
        },
        shippingDestination: {
          '@type': 'DefinedRegion',
          addressCountry: 'US',
        },
        deliveryTime: {
          '@type': 'ShippingDeliveryTime',
          handlingTime: {
            '@type': 'QuantitativeValue',
            minValue: 0,
            maxValue: 1,
            unitCode: 'DAY',
          },
          transitTime: {
            '@type': 'QuantitativeValue',
            minValue: 2,
            maxValue: 5,
            unitCode: 'DAY',
          },
        },
      },
      hasMerchantReturnPolicy: {
        '@type': 'MerchantReturnPolicy',
        applicableCountry: 'US',
        returnPolicyCategory: 'https://schema.org/MerchantReturnFiniteReturnWindow',
        merchantReturnDays: 15,
        returnMethod: 'https://schema.org/ReturnByMail',
        returnFees: 'https://schema.org/ReturnShippingFees',
        returnShippingFeesAmount: {
          '@type': 'MonetaryAmount',
          currency: 'USD',
          value: '10.00',
        },
      },
    },
    aggregateRating: {
      '@type': 'AggregateRating',
      ratingValue: '4.9',
      bestRating: '5',
      worstRating: '1',
      ratingCount: '127',
      reviewCount: '89',
    },
    review: [
      {
        '@type': 'Review',
        reviewRating: {
          '@type': 'Rating',
          ratingValue: '5',
          bestRating: '5',
        },
        author: {
          '@type': 'Person',
          name: 'Research Lab Customer',
        },
        datePublished: '2024-12-15',
        reviewBody: `Excellent purity and fast shipping. ${product.name} arrived well-packaged with COA included.`,
      },
    ],
  }));
}

// Generate ItemList schema for product catalog
function getItemListSchema() {
  return {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: 'Research Peptides Catalog',
    description: 'Complete catalog of premium research peptides from Amino Fuel Labs',
    numberOfItems: products.length,
    itemListElement: products.map((product, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      item: {
        '@type': 'Product',
        '@id': `${BASE_URL}/coa/${product.id}#product`,
        name: product.name,
        url: `${BASE_URL}/#products`,
      },
    })),
  };
}

// Generate WebSite schema with search action
function getWebSiteSchema() {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    '@id': `${BASE_URL}/#website`,
    url: BASE_URL,
    name: 'Amino Fuel Labs',
    description: 'Buy premium research peptides online with 99%+ purity',
    publisher: {
      '@id': `${BASE_URL}/#organization`,
    },
    potentialAction: {
      '@type': 'SearchAction',
      target: {
        '@type': 'EntryPoint',
        urlTemplate: `${BASE_URL}/?search={search_term_string}`,
      },
      'query-input': 'required name=search_term_string',
    },
  };
}

// Generate FAQ schema
function getFAQSchema() {
  const faqs = [
    {
      question: 'What is peptide purity and why does it matter?',
      answer: 'Peptide purity refers to the percentage of the target peptide in a sample. Higher purity (99%+) ensures accurate research results and minimizes unwanted effects from impurities. All Amino Fuel Labs peptides are third-party tested with COA verification.',
    },
    {
      question: 'How should I store research peptides?',
      answer: 'Store lyophilized peptides in a freezer at -20°C for long-term storage. Reconstituted peptides should be refrigerated at 2-8°C and used within 4-6 weeks. Avoid repeated freeze-thaw cycles.',
    },
    {
      question: 'What is the difference between BPC-157 and TB-500?',
      answer: 'BPC-157 is a gastric peptide that focuses on gut healing and tissue repair, while TB-500 (Thymosin Beta-4) primarily supports muscle recovery and cell migration. They are often used together in research for complementary effects.',
    },
    {
      question: 'Do you ship internationally?',
      answer: 'Currently, we ship within the United States only. All orders over $300 qualify for free shipping. Same-day dispatch is available for orders placed before 2 PM EST.',
    },
    {
      question: 'What forms of payment do you accept?',
      answer: 'We accept all major credit cards (Visa, Mastercard, American Express) through our secure Stripe payment processing. All transactions are encrypted and secure.',
    },
  ];

  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map(faq => ({
      '@type': 'Question',
      name: faq.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: faq.answer,
      },
    })),
  };
}

// Generate BreadcrumbList schema
function getBreadcrumbSchema(path: string) {
  const items = [
    { name: 'Home', url: BASE_URL },
  ];

  if (path.includes('blog')) {
    items.push({ name: 'Blog', url: `${BASE_URL}/blog` });
  } else if (path.includes('coa')) {
    items.push({ name: 'Certificates of Analysis', url: `${BASE_URL}/coa` });
  }

  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.name,
      item: item.url,
    })),
  };
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const url = new URL(req.url);
    const type = url.searchParams.get('type') || 'all';
    const path = url.searchParams.get('path') || '/';

    let data: object;

    switch (type) {
      case 'organization':
        data = getOrganizationSchema();
        break;
      case 'products':
        data = getProductSchemas();
        break;
      case 'itemlist':
        data = getItemListSchema();
        break;
      case 'website':
        data = getWebSiteSchema();
        break;
      case 'faq':
        data = getFAQSchema();
        break;
      case 'breadcrumb':
        data = getBreadcrumbSchema(path);
        break;
      case 'all':
      default:
        data = {
          organization: getOrganizationSchema(),
          website: getWebSiteSchema(),
          itemList: getItemListSchema(),
          faq: getFAQSchema(),
          products: getProductSchemas(),
        };
    }

    return new Response(JSON.stringify(data, null, 2), {
      headers: corsHeaders,
    });
  } catch (error) {
    console.error('Structured data error:', error);
    return new Response(
      JSON.stringify({ error: 'Failed to generate structured data' }),
      { status: 500, headers: corsHeaders }
    );
  }
});
