import type { ResearchLibraryEntry } from "./types";

const PUBLISHED = "2026-09-07";

const pubmed = (term: string) => `https://pubmed.ncbi.nlm.nih.gov/?term=${encodeURIComponent(term)}`;
const pubchem = (term: string) =>
  `https://pubchem.ncbi.nlm.nih.gov/#query=${encodeURIComponent(term)}`;

export const LIBRARY_COMPARISONS: ResearchLibraryEntry[] = [
  {
    slug: "semaglutide-vs-tirzepatide-vs-retatrutide",
    title: "Semaglutide vs Tirzepatide vs Retatrutide",
    h1: "Semaglutide vs Tirzepatide vs Retatrutide: Structural and Receptor Comparison",
    contentType: "comparison",
    category: "Comparisons",
    synonyms: ["incretin analogs", "GLP-1", "GIP", "glucagon receptor"],
    summary:
      "A side-by-side reference for three incretin-receptor peptide analogs, comparing receptor coverage, molecular size, and structural design.",
    facts: [],
    table: {
      columns: ["Attribute", "Semaglutide", "Tirzepatide", "Retatrutide"],
      rows: [
        ["Compound class", "Acylated peptide analog", "Acylated peptide analog", "Acylated peptide analog"],
        ["Peptide or non-peptide", "Peptide", "Peptide", "Peptide"],
        ["Amino-acid count", "31", "39", "39"],
        [
          "Receptor or pathway classification",
          "GLP-1 receptor agonist",
          "GIP and GLP-1 receptor agonist",
          "GIP, GLP-1 and glucagon receptor agonist",
        ],
        ["Molecular weight", "~4113.6 g/mol", "4813.45 g/mol", "4731.33 g/mol"],
        ["Physical form", "Not provided", "Lyophilized powder", "Lyophilized powder"],
        [
          "Laboratory research context",
          "Incretin receptor signaling studies",
          "Dual incretin receptor signaling studies",
          "Multi-receptor incretin signaling studies",
        ],
        ["Available from Amino Fuel Labs", "Not in catalog", "Yes", "Yes"],
      ],
    },
    sections: [
      {
        heading: "Key structural differences",
        paragraphs: [
          "All three molecules are peptide analogs carrying a fatty-acid chain attached through a linker. That acylation is a design feature intended to promote albumin association, and it is the main reason these molecules behave differently in circulation from their unmodified parent peptides.",
          "The clearest difference between them is receptor coverage. Semaglutide is described as a single-receptor agonist at the GLP-1 receptor. Tirzepatide is described as acting at both the GIP and GLP-1 receptors. Retatrutide is described as acting at the GIP, GLP-1, and glucagon receptors.",
          "Size follows the design. Semaglutide is a 31-residue analog, while tirzepatide and retatrutide are 39-residue molecules built on a GIP-derived backbone, which places their molecular weights several hundred daltons higher.",
        ],
      },
      {
        heading: "Regulatory status distinction",
        paragraphs: [
          "Semaglutide and tirzepatide exist as approved finished pharmaceutical products in the United States under specific brand labeling and specific indications. Those approvals apply to the finished drug products, their manufacturers, and their labeled uses.",
          "Research material supplied by Amino Fuel Labs is not an approved drug product and is not equivalent to any approved product.",
        ],
      },
      {
        heading: "Published research context",
        paragraphs: [
          "Clinical research has studied semaglutide and tirzepatide extensively as finished drug products, and that literature is indexed in PubMed and in trial registrations on ClinicalTrials.gov. Retatrutide has been investigated in registered clinical trials and the literature remains comparatively early.",
          "This page does not summarize outcomes. It compares molecular identity and receptor classification only.",
        ],
      },
    ],
    faqs: [
      {
        q: "What is the primary difference between these three molecules?",
        a: "Receptor coverage. Semaglutide is classified as a GLP-1 receptor agonist, tirzepatide as a GIP and GLP-1 receptor agonist, and retatrutide as a GIP, GLP-1 and glucagon receptor agonist.",
      },
      {
        q: "Are these peptides or small molecules?",
        a: "All three are peptides. Each carries a fatty-acid modification attached through a linker.",
      },
      {
        q: "Is any of them approved for human use as sold here?",
        a: "No. Approvals apply to specific finished pharmaceutical products from their manufacturers. Amino Fuel Labs supplies research material only, which is not approved.",
      },
      {
        q: "Which one is best?",
        a: "This reference does not rank compounds. Selection in a laboratory setting depends on the receptor system a study is designed to interrogate.",
      },
      {
        q: "Does Amino Fuel Labs list all three?",
        a: "Tirzepatide and retatrutide appear in the current catalog. Semaglutide is included here as an educational reference only.",
      },
    ],
    references: [
      { title: "PubMed — semaglutide clinical literature", publisher: "National Library of Medicine", url: pubmed("semaglutide") },
      { title: "PubMed — tirzepatide clinical literature", publisher: "National Library of Medicine", url: pubmed("tirzepatide") },
      { title: "PubMed — retatrutide clinical literature", publisher: "National Library of Medicine", url: pubmed("retatrutide") },
      { title: "ClinicalTrials.gov — registered retatrutide studies", publisher: "National Library of Medicine", url: "https://clinicaltrials.gov/search?term=retatrutide" },
    ],
    relatedSlugs: ["retatrutide", "tirzepatide", "aod-9604-vs-5-amino-1mq"],
    publishedAt: PUBLISHED,
    updatedAt: PUBLISHED,
    status: "published",
  },

  {
    slug: "bpc-157-vs-tb-500-comparison",
    title: "BPC-157 vs TB-500",
    h1: "BPC-157 vs TB-500: Structural and Classification Comparison",
    contentType: "comparison",
    category: "Comparisons",
    synonyms: ["BPC-157", "TB-500", "thymosin beta-4 fragment", "pentadecapeptide"],
    summary:
      "A reference comparison of two structurally unrelated research peptides that are frequently discussed together in recovery-focused literature.",
    facts: [],
    table: {
      columns: ["Attribute", "BPC-157", "TB-500"],
      rows: [
        ["Compound class", "Synthetic pentadecapeptide", "Synthetic thymosin beta-4 related peptide"],
        ["Peptide or non-peptide", "Peptide", "Peptide"],
        ["Amino-acid count", "15", "Not provided"],
        ["Receptor or pathway classification", "Not established", "Actin-binding related pathways (preclinical)"],
        ["Molecular weight", "1419.53 g/mol", "4963.44 g/mol"],
        ["Physical form", "Lyophilized powder", "Lyophilized powder"],
        ["Laboratory research context", "In-vitro and animal tissue-repair models", "In-vitro and animal cell-migration models"],
        ["Available from Amino Fuel Labs", "Yes", "Yes"],
      ],
    },
    sections: [
      {
        heading: "Key structural differences",
        paragraphs: [
          "BPC-157 is a short synthetic sequence of fifteen amino acids derived from a partial sequence reported in gastric juice. Its low molecular weight reflects that short chain.",
          "TB-500 is a considerably larger molecule and is related to thymosin beta-4, a naturally occurring actin-sequestering protein. The two compounds are not analogs of each other and do not share a sequence family.",
          "The practical consequence for laboratory work is that they are characterized differently. A fifteen-residue peptide and a molecule near five kilodaltons behave differently in chromatography, in mass analysis, and in solution.",
        ],
      },
      {
        heading: "Published research context",
        paragraphs: [
          "Both compounds have been investigated primarily in in-vitro systems and animal models. Neither is an approved drug product and neither has an established human indication.",
          "Preliminary findings in animal models are not evidence of a human effect and are not presented here as such.",
        ],
      },
    ],
    faqs: [
      {
        q: "Are BPC-157 and TB-500 chemically related?",
        a: "No. They belong to different structural families. BPC-157 is a fifteen-residue synthetic peptide; TB-500 is a larger thymosin beta-4 related peptide.",
      },
      {
        q: "Which molecular identifiers are verified for each?",
        a: "Amino Fuel Labs records list a molecular weight of 1419.53 g/mol for BPC-157 and 4963.44 g/mol for TB-500, with the corresponding molecular formulas on each reference page.",
      },
      {
        q: "Is either approved for human use?",
        a: "No. Neither is an approved drug product. Both are supplied as research material only.",
      },
      {
        q: "How is identity confirmed for either compound?",
        a: "Through the same analytical approach used across the catalog: chromatographic separation for purity and mass measurement for identity, reported per lot.",
      },
    ],
    references: [
      { title: "PubMed — BPC-157 preclinical literature", publisher: "National Library of Medicine", url: pubmed("BPC 157") },
      { title: "PubMed — thymosin beta-4 literature", publisher: "National Library of Medicine", url: pubmed("thymosin beta 4") },
    ],
    relatedSlugs: ["bpc-157", "tb-500", "lyophilized-peptide-storage-and-stability"],
    publishedAt: PUBLISHED,
    updatedAt: PUBLISHED,
    status: "published",
  },

  {
    slug: "semax-vs-selank-comparison",
    title: "Semax vs Selank",
    h1: "Semax vs Selank: Peptide Origin and Structure Comparison",
    contentType: "comparison",
    category: "Comparisons",
    synonyms: ["Semax", "Selank", "ACTH fragment", "tuftsin analog"],
    summary:
      "A structural reference for two short synthetic heptapeptides that derive from entirely different parent molecules.",
    facts: [],
    table: {
      columns: ["Attribute", "Semax", "Selank"],
      rows: [
        ["Compound class", "ACTH(4-7)-derived heptapeptide", "Tuftsin-derived heptapeptide"],
        ["Peptide or non-peptide", "Peptide", "Peptide"],
        ["Amino-acid count", "7", "7"],
        ["Receptor or pathway classification", "Not established", "Not established"],
        ["Molecular weight", "813.86 g/mol", "751.87 g/mol"],
        ["Physical form", "Lyophilized powder", "Lyophilized powder"],
        ["Laboratory research context", "Neuropeptide signaling studies", "Neuropeptide signaling studies"],
        ["Available from Amino Fuel Labs", "Yes", "Yes"],
      ],
    },
    sections: [
      {
        heading: "Key structural differences",
        paragraphs: [
          "Both molecules are seven residues long and both were developed as synthetic analogs of naturally occurring fragments, but the parent molecules differ. Semax is built from an adrenocorticotropic hormone fragment extended with a proline-glycine-proline tail. Selank is built from the immune-related tetrapeptide tuftsin, extended with the same style of stabilizing tail.",
          "The shared proline-glycine-proline extension is a structural design choice rather than a shared origin, and the two sequences are otherwise unrelated.",
          "Their molecular weights sit within roughly sixty daltons of each other, which is why analytical methods used to distinguish them rely on retention behavior and mass accuracy rather than on size alone.",
        ],
      },
      {
        heading: "Published research context",
        paragraphs: [
          "Both peptides have been investigated in research literature originating largely in Russian-language and subsequently indexed international publications. Neither has an approved finished-product status in the United States.",
          "This reference does not describe outcomes, effects, or applications in people.",
        ],
      },
    ],
    faqs: [
      {
        q: "Are Semax and Selank the same class of peptide?",
        a: "Both are synthetic heptapeptides, but they derive from different parent molecules: Semax from an ACTH fragment and Selank from tuftsin.",
      },
      {
        q: "Why do both end in the same three residues?",
        a: "Both were designed with a proline-glycine-proline extension, a structural strategy intended to increase resistance to enzymatic degradation.",
      },
      {
        q: "Are these approved for human use?",
        a: "Not in the United States. Both are supplied by Amino Fuel Labs as research material only.",
      },
      {
        q: "How are they distinguished analytically?",
        a: "By chromatographic retention behavior combined with accurate mass measurement, since the two differ in composition despite similar chain length.",
      },
    ],
    references: [
      { title: "PubMed — Semax research literature", publisher: "National Library of Medicine", url: pubmed("Semax peptide") },
      { title: "PubMed — Selank research literature", publisher: "National Library of Medicine", url: pubmed("Selank peptide") },
    ],
    relatedSlugs: ["semax", "selank", "hplc-and-mass-spectrometry-peptide-testing"],
    publishedAt: PUBLISHED,
    updatedAt: PUBLISHED,
    status: "published",
  },

  {
    slug: "cjc-1295-vs-ipamorelin-comparison",
    title: "CJC-1295 vs Ipamorelin",
    h1: "CJC-1295 vs Ipamorelin: Peptide Class and Pathway Comparison",
    contentType: "comparison",
    category: "Comparisons",
    synonyms: ["CJC-1295", "Ipamorelin", "GHRH analog", "secretagogue"],
    summary:
      "A classification reference for two peptides that act on different receptor systems within growth-hormone research and are often studied together.",
    facts: [],
    table: {
      columns: ["Attribute", "CJC-1295 (No DAC)", "Ipamorelin"],
      rows: [
        ["Compound class", "GHRH analog", "Pentapeptide secretagogue"],
        ["Peptide or non-peptide", "Peptide", "Peptide"],
        ["Amino-acid count", "29 (modified)", "5"],
        ["Receptor or pathway classification", "GHRH receptor", "Ghrelin / GHS receptor"],
        ["Molecular weight", "3367.97 g/mol", "711.85 g/mol"],
        ["Physical form", "Lyophilized powder", "Lyophilized powder"],
        ["Laboratory research context", "GHRH receptor signaling studies", "GHS receptor signaling studies"],
        ["Available from Amino Fuel Labs", "Yes, as a blend with Ipamorelin", "Yes, as part of the CJC-1295 / Ipamorelin blend"],
      ],
    },
    sections: [
      {
        heading: "Key structural differences",
        paragraphs: [
          "CJC-1295 without DAC is a modified analog of the first twenty-nine residues of growth hormone releasing hormone. It is classified as a GHRH receptor ligand and is roughly five times the mass of ipamorelin.",
          "Ipamorelin is a synthetic pentapeptide classified as a growth hormone secretagogue acting at the ghrelin receptor. Five residues is a very short chain, and its molecular weight near 712 g/mol reflects that.",
          "Because the two act at different receptors, they are not substitutes for one another in a study design. This is also why they appear together as a blend in catalog form rather than as alternatives.",
        ],
      },
      {
        heading: "Published research context",
        paragraphs: [
          "Both molecules have been investigated in preclinical models of growth-hormone axis signaling, and the GHRH analog class has additionally been studied in clinical settings for related molecules. Neither compound as supplied here is an approved drug product.",
        ],
      },
    ],
    faqs: [
      {
        q: "Do these two act on the same receptor?",
        a: "No. CJC-1295 is classified as a GHRH receptor ligand and ipamorelin as a ghrelin or growth hormone secretagogue receptor ligand.",
      },
      {
        q: "What does 'No DAC' refer to?",
        a: "It indicates the analog without the drug affinity complex modification that was designed to extend circulating presence through albumin binding.",
      },
      {
        q: "Is ipamorelin sold separately by Amino Fuel Labs?",
        a: "The current catalog lists ipamorelin as part of the CJC-1295 / Ipamorelin blend rather than as a standalone item.",
      },
      {
        q: "Are either approved for human use?",
        a: "No. Both are supplied as research material only.",
      },
    ],
    references: [
      { title: "PubMed — CJC-1295 and GHRH analog literature", publisher: "National Library of Medicine", url: pubmed("CJC-1295 GHRH analog") },
      { title: "PubMed — ipamorelin literature", publisher: "National Library of Medicine", url: pubmed("ipamorelin") },
    ],
    relatedSlugs: ["cjc-1295-ipamorelin", "ipamorelin-vs-sermorelin-comparison", "tesamorelin"],
    publishedAt: PUBLISHED,
    updatedAt: PUBLISHED,
    status: "published",
  },

  {
    slug: "ipamorelin-vs-sermorelin-comparison",
    title: "Ipamorelin vs Sermorelin",
    h1: "Ipamorelin vs Sermorelin: Receptor Classification Comparison",
    contentType: "comparison",
    category: "Comparisons",
    synonyms: ["Ipamorelin", "Sermorelin", "GRF 1-29", "growth hormone secretagogue"],
    summary:
      "An educational comparison of a synthetic pentapeptide secretagogue and a truncated GHRH analog that act through separate receptor systems.",
    facts: [],
    table: {
      columns: ["Attribute", "Ipamorelin", "Sermorelin"],
      rows: [
        ["Compound class", "Pentapeptide secretagogue", "GHRH(1-29) analog"],
        ["Peptide or non-peptide", "Peptide", "Peptide"],
        ["Amino-acid count", "5", "29"],
        ["Receptor or pathway classification", "Ghrelin / GHS receptor", "GHRH receptor"],
        ["Molecular weight", "711.85 g/mol", "~3357.9 g/mol"],
        ["Physical form", "Lyophilized powder", "Not provided"],
        ["Laboratory research context", "GHS receptor signaling studies", "GHRH receptor signaling studies"],
        ["Available from Amino Fuel Labs", "As part of the CJC-1295 / Ipamorelin blend", "Not in catalog"],
      ],
    },
    sections: [
      {
        heading: "Key structural differences",
        paragraphs: [
          "Sermorelin corresponds to the first twenty-nine amino acids of growth hormone releasing hormone, the shortest fragment reported to retain the parent molecule's receptor activity. It is therefore a truncated version of a natural human sequence.",
          "Ipamorelin is not a fragment of any natural hormone. It is a designed five-residue molecule classified as a growth hormone secretagogue that binds the ghrelin receptor.",
          "The size difference is substantial: roughly 3358 g/mol against roughly 712 g/mol. Different receptor systems and very different molecular sizes mean the two are studied as distinct tools rather than as interchangeable options.",
        ],
      },
      {
        heading: "Published research context",
        paragraphs: [
          "Sermorelin has a history as an approved finished product in the United States for a diagnostic and pediatric indication that was subsequently discontinued from the market; that history relates to the finished drug product and not to research material. Ipamorelin has been investigated in preclinical models.",
          "Amino Fuel Labs does not list sermorelin in the current catalog, so this page carries no product link for it.",
        ],
      },
    ],
    faqs: [
      {
        q: "Is sermorelin available from Amino Fuel Labs?",
        a: "No. It is not in the current catalog, so this page is educational reference only and includes no purchase link.",
      },
      {
        q: "Do these compounds act on the same receptor?",
        a: "No. Sermorelin is classified as a GHRH receptor ligand and ipamorelin as a ghrelin receptor ligand.",
      },
      {
        q: "Is ipamorelin a natural fragment?",
        a: "No. It is a designed synthetic pentapeptide, unlike sermorelin, which corresponds to residues 1 through 29 of a human hormone sequence.",
      },
      {
        q: "Are these approved for human use?",
        a: "Research material supplied by Amino Fuel Labs is not approved.",
      },
    ],
    references: [
      { title: "PubMed — sermorelin literature", publisher: "National Library of Medicine", url: pubmed("sermorelin") },
      { title: "PubMed — ipamorelin literature", publisher: "National Library of Medicine", url: pubmed("ipamorelin") },
    ],
    relatedSlugs: ["cjc-1295-vs-ipamorelin-comparison", "cjc-1295-ipamorelin", "tesamorelin"],
    publishedAt: PUBLISHED,
    updatedAt: PUBLISHED,
    status: "published",
  },

  {
    slug: "melanotan-1-vs-melanotan-2-comparison",
    title: "Melanotan-1 vs Melanotan-2",
    h1: "Melanotan-1 vs Melanotan-2: Linear and Cyclic Analog Comparison",
    contentType: "comparison",
    category: "Comparisons",
    synonyms: ["Melanotan I", "Melanotan II", "afamelanotide", "melanocortin analog"],
    summary:
      "A structural reference distinguishing a linear α-MSH analog from a cyclic one, using verified catalog identifiers.",
    facts: [],
    table: {
      columns: ["Attribute", "Melanotan-1", "Melanotan-2"],
      rows: [
        ["Compound class", "Linear α-MSH analog", "Cyclic α-MSH analog"],
        ["Peptide or non-peptide", "Peptide", "Peptide"],
        ["Amino-acid count", "13", "7 (cyclic core with terminal residues)"],
        ["Receptor or pathway classification", "Melanocortin receptors", "Melanocortin receptors"],
        ["Molecular weight", "1646.85 g/mol", "1024.18 g/mol"],
        ["Physical form", "Lyophilized powder", "Lyophilized powder"],
        ["Laboratory research context", "Melanocortin receptor studies", "Melanocortin receptor studies"],
        ["Available from Amino Fuel Labs", "Yes", "Yes"],
      ],
    },
    sections: [
      {
        heading: "Key structural differences",
        paragraphs: [
          "Melanotan-1 is a linear thirteen-residue analog of alpha-melanocyte stimulating hormone. Its chain retains the full length of the parent hormone with substitutions intended to increase stability.",
          "Melanotan-2 is a truncated and cyclized analog. Cyclization through a lactam bridge constrains the molecule's conformation, and the shortened backbone gives it a molecular weight roughly six hundred daltons lower than melanotan-1.",
          "That cyclic constraint is the defining structural difference and is also what makes the two behave differently in chromatographic separation.",
        ],
      },
      {
        heading: "Published research context",
        paragraphs: [
          "The melanocortin analog class has been investigated in receptor pharmacology research, and one linear analog in this family has been developed as an approved finished pharmaceutical product in certain jurisdictions for a specific rare-disease indication. That approval applies to a specific finished product and its manufacturer only.",
          "Research material supplied by Amino Fuel Labs is not that product and is not approved.",
        ],
      },
    ],
    faqs: [
      {
        q: "What makes Melanotan-2 cyclic?",
        a: "A lactam bridge links side chains within the sequence, closing part of the backbone into a ring and constraining the molecule's conformation.",
      },
      {
        q: "Which is larger?",
        a: "Melanotan-1, at 1646.85 g/mol in Amino Fuel Labs records, compared with 1024.18 g/mol for Melanotan-2.",
      },
      {
        q: "Are these approved for human use?",
        a: "The research material supplied here is not approved. Any approval in this molecular family applies to a specific finished pharmaceutical product, not to research material.",
      },
      {
        q: "How are the two distinguished analytically?",
        a: "By molecular mass, which differs by more than six hundred daltons, and by distinct chromatographic retention behavior.",
      },
    ],
    references: [
      { title: "PubChem — melanocortin analog records", publisher: "National Center for Biotechnology Information", url: pubchem("melanotan") },
      { title: "PubMed — melanocortin receptor analog literature", publisher: "National Library of Medicine", url: pubmed("melanocortin receptor analog") },
    ],
    relatedSlugs: ["melanotan-1", "melanotan-2", "pt-141"],
    publishedAt: PUBLISHED,
    updatedAt: PUBLISHED,
    status: "published",
  },

  {
    slug: "aod-9604-vs-5-amino-1mq",
    title: "AOD-9604 vs 5-Amino-1MQ",
    h1: "AOD-9604 vs 5-Amino-1MQ: Peptide and Small-Molecule Comparison",
    contentType: "comparison",
    category: "Comparisons",
    synonyms: ["AOD-9604", "5-Amino-1MQ", "HGH fragment", "NNMT inhibitor"],
    summary:
      "A comparison across chemical classes: a growth-hormone-derived peptide fragment beside a small-molecule enzyme inhibitor.",
    facts: [],
    table: {
      columns: ["Attribute", "AOD-9604", "5-Amino-1MQ"],
      rows: [
        ["Compound class", "Growth-hormone-derived peptide fragment", "Small-molecule quinolinium compound"],
        ["Peptide or non-peptide", "Peptide", "Non-peptide small molecule"],
        ["Amino-acid count", "Fragment sequence, see reference page", "Not applicable"],
        ["Receptor or pathway classification", "Not established", "NNMT enzyme inhibition (preclinical)"],
        ["Molecular weight", "1815.08 g/mol", "159.21 g/mol"],
        ["Physical form", "Lyophilized powder", "Lyophilized powder"],
        ["Laboratory research context", "Metabolic peptide fragment studies", "Enzyme inhibition studies"],
        ["Available from Amino Fuel Labs", "Yes", "Yes"],
      ],
    },
    sections: [
      {
        heading: "Key structural differences",
        paragraphs: [
          "These two materials are not in the same chemical category. AOD-9604 is a peptide derived from a region of the human growth hormone sequence, with a molecular weight above eighteen hundred daltons.",
          "5-Amino-1MQ is a small organic molecule near 159 g/mol, more than ten times lighter, and it contains no peptide bonds at all. It is classified in preclinical literature as an inhibitor of nicotinamide N-methyltransferase.",
          "The class difference changes how each is handled analytically. A small molecule is typically characterized by different chromatographic conditions and detection than a peptide of this size.",
        ],
      },
      {
        heading: "Published research context",
        paragraphs: [
          "AOD-9604 has been investigated in preclinical metabolic research and in earlier clinical evaluation. 5-Amino-1MQ has been examined in in-vitro and animal studies of NNMT inhibition.",
          "Neither is an approved drug product and neither has an established human indication.",
        ],
      },
    ],
    faqs: [
      {
        q: "Is 5-Amino-1MQ a peptide?",
        a: "No. It is a small-molecule quinolinium compound with no peptide bonds, unlike AOD-9604 which is a peptide fragment.",
      },
      {
        q: "How large is the size difference?",
        a: "Amino Fuel Labs records list 1815.08 g/mol for AOD-9604 and 159.21 g/mol for 5-Amino-1MQ.",
      },
      {
        q: "Are they studied for the same purpose?",
        a: "They are examined in different research contexts. 5-Amino-1MQ is described in enzyme-inhibition studies, while AOD-9604 is a growth-hormone-derived peptide fragment studied in metabolic research.",
      },
      {
        q: "Are these approved for human use?",
        a: "No. Both are supplied as research material only.",
      },
    ],
    references: [
      { title: "PubChem — 5-Amino-1MQ record search", publisher: "National Center for Biotechnology Information", url: pubchem("5-amino-1-methylquinolinium") },
      { title: "PubMed — AOD-9604 literature", publisher: "National Library of Medicine", url: pubmed("AOD-9604") },
      { title: "PubMed — NNMT inhibition literature", publisher: "National Library of Medicine", url: pubmed("nicotinamide N-methyltransferase inhibitor") },
    ],
    relatedSlugs: ["aod-9604", "5-amino-1mq", "semaglutide-vs-tirzepatide-vs-retatrutide"],
    publishedAt: PUBLISHED,
    updatedAt: PUBLISHED,
    status: "published",
  },
];
