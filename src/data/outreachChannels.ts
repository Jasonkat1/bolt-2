export interface OutreachChannel {
  slug: string;
  channel: 'guest-post' | 'podcast' | 'haro' | 'reddit' | 'quora';
  label: string;
  hero: string;
  subhead: string;
  who: string;
  offers: string[];
  angles: { title: string; summary: string }[];
  proof: string[];
  formIntro: string;
  formFields: Array<
    | { name: string; label: string; type: 'text' | 'email' | 'url'; required?: boolean; placeholder?: string }
    | { name: string; label: string; type: 'textarea'; required?: boolean; placeholder?: string; rows?: number }
    | { name: string; label: string; type: 'select'; required?: boolean; options: string[] }
  >;
  emailSubject: string;
}

export const OUTREACH_CHANNELS: OutreachChannel[] = [
  {
    slug: 'guest-posts',
    channel: 'guest-post',
    label: 'Guest Post Contributions',
    hero: 'Original, cited peptide research articles for your biohacking or longevity site',
    subhead:
      'Amino Fuel Labs writes 1,500–2,000 word evidence-based pieces on peptide science. Every claim cited, no affiliate spam in the body, one contextual link back.',
    who: 'Editors and founders of biohacking, longevity, performance, and clinical-research publications.',
    offers: [
      'Exclusive draft delivered in 5–7 business days',
      'All claims sourced from PubMed, ClinicalTrials.gov, or peer-reviewed journals',
      'Custom comparison tables and chromatograms on request',
      'Author bio with credentials and contact, your choice of one contextual link',
    ],
    angles: [
      {
        title: 'BPC-157 + TB-500 Stack: The Mechanism Behind the "Wolverine" Protocol',
        summary: 'Separates marketing from the preclinical literature on tissue repair and angiogenesis.',
      },
      {
        title: 'SLU-PP-332: Why an ERR Agonist Is Suddenly in Every Biohacker\'s Cart',
        summary: 'The exercise-mimetic angle, with full Northwestern paper context and dosing caveats.',
      },
      {
        title: 'How to Read a Peptide Certificate of Analysis (and Spot a Fake One)',
        summary: 'Walks through HPLC chromatograms, mass spec, lot matching — using real public COAs.',
      },
    ],
    proof: [
      'Published case studies and COA library at /lab-reports',
      'Third-party lab partners: Janoshik Analytical, Anresco',
      'Author has been published on Amino Fuel Labs research blog covering retatrutide, BPC-157, GHK-Cu',
    ],
    formIntro: 'Tell us about your publication and we will send a tailored pitch within 48 hours.',
    formFields: [
      { name: 'name', label: 'Your Name', type: 'text', required: true },
      { name: 'email', label: 'Editorial Email', type: 'email', required: true },
      { name: 'site', label: 'Publication URL', type: 'url', required: true, placeholder: 'https://' },
      { name: 'role', label: 'Your Role', type: 'text', placeholder: 'Editor, founder, content lead' },
      {
        name: 'angle',
        label: 'Preferred Angle',
        type: 'select',
        options: [
          'BPC-157 + TB-500 Stack mechanism',
          'SLU-PP-332 / ERR agonists',
          'Reading a Certificate of Analysis',
          'Pitch me something custom',
        ],
      },
      {
        name: 'notes',
        label: 'Editorial Guidelines / Audience Notes',
        type: 'textarea',
        rows: 4,
        placeholder: 'Word count, link policy, deadline, audience focus...',
      },
    ],
    emailSubject: 'Guest Post Inquiry — Amino Fuel Labs',
  },
  {
    slug: 'podcasts',
    channel: 'podcast',
    label: 'Podcast Guest Booking',
    hero: 'Book the founder of Amino Fuel Labs to talk peptide quality control on your show',
    subhead:
      'Not "what to take" — how supply chains, COAs, and HPLC verification actually work in the research peptide market. Concrete, data-backed, no fluff.',
    who: 'Podcast hosts and producers in biohacking, longevity, performance, and clinical research.',
    offers: [
      '45–60 minute recordings, weekday availability EST',
      'Pre-show questionnaire and 3 custom talking points',
      'Studio-quality audio (Shure SM7B + Cloudlifter)',
      'Cross-promotion to Amino Fuel Labs research email list',
    ],
    angles: [
      {
        title: 'How to Read a Certificate of Analysis and Spot a Fake One',
        summary: 'Walks through real COAs side-by-side, including how ~70% of peptides fail third-party retesting.',
      },
      {
        title: 'The Retatrutide Supply Chain (and Why Prices Vary 10x)',
        summary: 'Where the raw API comes from, why "10mg" vials test at 6–7mg, and what to demand from a vendor.',
      },
      {
        title: 'GHK-Cu: Topical vs SubQ in Research Models',
        summary: 'The copper-peptide literature with concrete dosing and stability gotchas.',
      },
      {
        title: 'What Changed for Peptides After the 2023 FDA 503A List Update',
        summary: 'Regulatory landscape, compounding pharmacy fallout, and the rise of research-only suppliers.',
      },
    ],
    proof: [
      'Public COA library at /lab-reports',
      'Featured-in carousel of prior media placements on homepage',
      'Verified Amino Fuel Labs customer reviews at /#reviews',
    ],
    formIntro: 'Send the show name and target air date — we will confirm availability within 48 hours.',
    formFields: [
      { name: 'host', label: 'Host / Producer Name', type: 'text', required: true },
      { name: 'email', label: 'Booking Email', type: 'email', required: true },
      { name: 'show', label: 'Show Name', type: 'text', required: true },
      { name: 'showUrl', label: 'Show URL', type: 'url', placeholder: 'https://' },
      { name: 'audienceSize', label: 'Approx Monthly Listeners', type: 'text', placeholder: 'e.g. 50k downloads/mo' },
      {
        name: 'topic',
        label: 'Preferred Topic',
        type: 'select',
        options: [
          'Reading a Certificate of Analysis',
          'Retatrutide supply chain',
          'GHK-Cu topical vs subQ research',
          'FDA 503A list and the peptide market',
          'Open to founder\'s suggestion',
        ],
      },
      { name: 'notes', label: 'Recording Date, Format, Notes', type: 'textarea', rows: 4 },
    ],
    emailSubject: 'Podcast Booking Inquiry — Amino Fuel Labs',
  },
  {
    slug: 'haro',
    channel: 'haro',
    label: 'HARO / Qwoted / Journalist Source',
    hero: 'Quotable expert source on peptides, GLP-1s, and biohacking supply chains',
    subhead:
      'Verified founder of a US research peptide lab, available on tight deadlines for HARO, Qwoted, Help A B2B Writer, and direct media requests.',
    who: 'Journalists, freelance writers, and research producers working on deadline.',
    offers: [
      'Same-day responses on most requests',
      'Direct quotes with credentials and headshot ready to use',
      'Screenshots of real third-party COAs available on request',
      'Connections to independent lab partners (Janoshik, Anresco) for verification',
    ],
    angles: [
      {
        title: 'GLP-1 supply, compounding, and the retatrutide pipeline',
        summary: 'On-record commentary about price volatility, sourcing, and quality variance.',
      },
      {
        title: 'Peptide quality control and counterfeit detection',
        summary: 'How HPLC, mass spec, and batch-specific COAs work in practice.',
      },
      {
        title: 'Khavinson bioregulators and the longevity peptide market',
        summary: 'Pinealon, Vilon, Testagen, Epitalon — what the Russian literature actually shows.',
      },
      {
        title: 'The 2023 FDA 503A update and the research peptide industry',
        summary: 'How the legal landscape shifted and where it leaves consumers and researchers.',
      },
    ],
    proof: [
      'Standing bio and credentials available on request',
      'Public COA library at /lab-reports for verification',
      'Lab reports and methodology documented at /about',
    ],
    formIntro: 'Drop your deadline and angle. We answer most journalist requests within 4 hours during EST business hours.',
    formFields: [
      { name: 'name', label: 'Journalist Name', type: 'text', required: true },
      { name: 'email', label: 'Email', type: 'email', required: true },
      { name: 'outlet', label: 'Outlet', type: 'text', required: true },
      { name: 'deadline', label: 'Deadline (date + time, with timezone)', type: 'text', required: true, placeholder: 'e.g. Fri 5pm ET' },
      {
        name: 'angle',
        label: 'Story Angle',
        type: 'textarea',
        rows: 5,
        required: true,
        placeholder: 'Paste the HARO query or a 2–3 sentence description of what you need.',
      },
    ],
    emailSubject: 'Media Request — Amino Fuel Labs',
  },
  {
    slug: 'reddit',
    channel: 'reddit',
    label: 'Reddit AMAs & Mod Partnerships',
    hero: 'Vendor AMAs, COA citations, and mod-approved Q&A on r/Peptides and longevity subs',
    subhead:
      'We disclose vendor status every time, answer the question first, link second. Looking for moderator partnerships and AMA slots on research-peptide-adjacent subreddits.',
    who: 'Subreddit moderators of r/Peptides, r/PeptideSeller, r/Biohackers, r/longevity, r/Nootropics, r/SteroidsXX, and similar communities.',
    offers: [
      'Verified vendor AMA with founder, full transparency on sourcing',
      'Free third-party retest of any vial your community sends in (limited quota)',
      'COA verification service for community members on request',
      'Strict no-spam: one disclosure link maximum per comment',
    ],
    angles: [
      {
        title: 'Founder AMA: "I run a research peptide lab — ask me anything about COAs, sourcing, and price"',
        summary: 'No promotion in the title, no affiliate links, vendor flair enabled by mods.',
      },
      {
        title: 'Free Vial Retest Program for Mod-Selected Community Members',
        summary: 'Janoshik HPLC retest on vendor-anonymous samples, results published in the thread.',
      },
      {
        title: 'Quarterly Megathread Sponsorship: "Verified Vendor COA Index"',
        summary: 'Curated public COAs from multiple labs, hosted on /lab-reports, updated quarterly.',
      },
    ],
    proof: [
      'Every batch COA public at /lab-reports — no email gate',
      'Verified customer reviews with hidden dates at /#reviews',
      'Transparent refund and reship policy at /faq',
    ],
    formIntro: 'If you mod a relevant sub, tell us which one and what would be useful. We follow community rules strictly.',
    formFields: [
      { name: 'modName', label: 'Reddit Username', type: 'text', required: true, placeholder: 'u/yourname' },
      { name: 'email', label: 'Email (or modmail confirmation)', type: 'email', required: true },
      { name: 'subreddit', label: 'Subreddit', type: 'text', required: true, placeholder: 'r/Peptides' },
      {
        name: 'type',
        label: 'Partnership Type',
        type: 'select',
        options: [
          'Verified vendor AMA',
          'Free vial retest program',
          'Quarterly megathread sponsorship',
          'Other',
        ],
      },
      { name: 'notes', label: 'Community Rules / Notes', type: 'textarea', rows: 4 },
    ],
    emailSubject: 'Reddit Partnership Inquiry — Amino Fuel Labs',
  },
  {
    slug: 'quora',
    channel: 'quora',
    label: 'Quora Expert Answers & Spaces',
    hero: 'Long-form expert answers on peptide questions, with sourced citations',
    subhead:
      'Amino Fuel Labs contributes 200–400 word evidence-based answers to high-traffic Quora questions on peptides, GLP-1s, and longevity compounds. One disclosure link, one cited source minimum.',
    who: 'Quora Space admins, Quora Partners, and topic curators in health, longevity, and biotech.',
    offers: [
      'Original answers within 48 hours of question assignment',
      'PubMed or ClinicalTrials.gov citation in every answer',
      'Vendor disclosure included at the bottom of every answer',
      'No copy-paste — each answer tailored to the question',
    ],
    angles: [
      {
        title: 'Where can I buy retatrutide?',
        summary: 'Sourcing, COA verification, and what 99%+ HPLC actually means.',
      },
      {
        title: 'Is BPC-157 legal to buy in the US?',
        summary: 'Research-use compound status, 503A context, and how to verify a vendor.',
      },
      {
        title: 'How do I know if a peptide vendor is legit?',
        summary: 'COA checklist, lot matching, third-party retests, refund policy.',
      },
    ],
    proof: [
      'Published research-grade blog content at /blog',
      'Public COA library at /lab-reports',
      'Founder bio and credentials at /about',
    ],
    formIntro: 'Add us to your Space or send a question link and we will draft an answer for review.',
    formFields: [
      { name: 'name', label: 'Your Name', type: 'text', required: true },
      { name: 'email', label: 'Email', type: 'email', required: true },
      { name: 'space', label: 'Quora Space or Topic', type: 'text', placeholder: 'e.g. Longevity & Healthspan' },
      { name: 'questionUrl', label: 'Question URL (if applicable)', type: 'url', placeholder: 'https://www.quora.com/...' },
      { name: 'notes', label: 'Notes', type: 'textarea', rows: 4 },
    ],
    emailSubject: 'Quora Partnership Inquiry — Amino Fuel Labs',
  },
];

export const outreachChannelMap = new Map(OUTREACH_CHANNELS.map((c) => [c.slug, c]));