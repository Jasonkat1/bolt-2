import type { ResearchLibraryEntry } from "./types";

const PUBLISHED = "2026-09-07";

export const LIBRARY_GUIDES: ResearchLibraryEntry[] = [
  {
    slug: "how-to-read-a-certificate-of-analysis",
    title: "How to Read a Certificate of Analysis",
    contentType: "guide",
    category: "Lab Guides",
    synonyms: ["COA", "certificate of analysis", "analytical certificate"],
    summary:
      "A field-by-field walkthrough of the sections that appear on a peptide certificate of analysis and what each result does and does not establish.",
    facts: [],
    sections: [
      {
        heading: "What a certificate of analysis is",
        paragraphs: [
          "A certificate of analysis (COA) is a laboratory document that records the analytical results obtained for one specific lot of material. It is a snapshot of what an analytical laboratory measured on a defined sample, on a defined date, using defined methods.",
          "A COA describes the tested lot only. It does not describe a product line, a brand, or any lot that was manufactured before or after the tested one, which is why lot matching is the first step in reading one.",
        ],
      },
      {
        heading: "Fields to locate first",
        list: [
          "Compound name and any synonym used by the testing laboratory.",
          "Lot or batch identifier, which must match the identifier printed on the vial.",
          "Analysis date and, when present, the report issue date.",
          "Analytical methods applied, commonly HPLC for purity and mass spectrometry for identity.",
          "Reported result for each method, including the acceptance criterion when the laboratory states one.",
          "Appearance and physical form of the sampled material.",
          "Name of the laboratory that performed the analysis.",
        ],
      },
      {
        heading: "Reading the purity result",
        paragraphs: [
          "A chromatographic purity figure expresses the area of the main peak as a percentage of total integrated peak area under the stated method. It is a relative measure within the conditions of that method, not an absolute statement about every possible impurity.",
          "A purity value therefore answers a narrow question: under this method, how much of the detected material eluted as the main component. It does not by itself establish identity, sterility, endotoxin status, or fitness for any particular application.",
        ],
      },
      {
        heading: "Reading the identity result",
        paragraphs: [
          "Mass spectrometry data on a COA typically report an observed mass that is compared against the calculated mass for the intended molecule. Agreement within the method tolerance supports the identity assignment.",
          "Where a COA reports only purity and no identity method, the document supports a purity conclusion alone. Treat the absent field as absent rather than assuming an unstated result.",
        ],
      },
      {
        heading: "Limits of a COA",
        list: [
          "A COA does not convert a research material into an approved drug product.",
          "A COA does not state that material is safe or suitable for any use beyond laboratory analysis.",
          "Sterility and endotoxin conclusions require their own named tests; absence of those tests means no such claim is supported.",
          "Results apply to the sampled lot and to the sampling point in time.",
        ],
      },
    ],
    faqs: [
      {
        q: "What is the first field to check on a COA?",
        a: "The lot or batch identifier. If it does not match the identifier on the vial in hand, the document does not describe that material.",
      },
      {
        q: "Does a high purity percentage mean a material is sterile?",
        a: "No. Purity is a chromatographic measure of composition. Sterility is a separate microbiological determination and requires its own stated test result.",
      },
      {
        q: "Why do two laboratories report slightly different purity values?",
        a: "Chromatographic purity depends on column chemistry, gradient, detector wavelength, and integration settings. Different validated methods can return slightly different area percentages for the same lot.",
      },
      {
        q: "Does a COA make a compound approved for human use?",
        a: "No. A COA is an analytical record. It carries no regulatory approval and no authorization for administration of any kind.",
      },
      {
        q: "Where can Amino Fuel Labs lot documentation be reviewed?",
        a: "Lot documentation that exists for a catalog item is linked from that item's reference page and from the Lab Reports section of the site.",
      },
    ],
    references: [
      {
        title: "United States Pharmacopeia — General Chapter <621> Chromatography",
        publisher: "U.S. Pharmacopeia",
        url: "https://www.usp.org/harmonization-standards/pdg/general-methods/chromatography",
      },
      {
        title: "ICH Q2(R2) Validation of Analytical Procedures",
        publisher: "International Council for Harmonisation",
        url: "https://www.ich.org/page/quality-guidelines",
      },
    ],
    relatedSlugs: [
      "hplc-and-mass-spectrometry-peptide-testing",
      "lot-numbers-coa-matching-chain-of-custody",
      "peptide-purity-vs-net-peptide-content",
    ],
    publishedAt: PUBLISHED,
    updatedAt: PUBLISHED,
    status: "published",
  },

  {
    slug: "hplc-and-mass-spectrometry-peptide-testing",
    title: "HPLC and Mass Spectrometry in Peptide Identity and Purity Testing",
    contentType: "guide",
    category: "Lab Guides",
    synonyms: ["HPLC", "RP-HPLC", "mass spectrometry", "LC-MS", "analytical testing"],
    summary:
      "How chromatographic separation and mass analysis answer two different analytical questions about a lyophilized peptide lot.",
    facts: [],
    sections: [
      {
        heading: "Two questions, two methods",
        paragraphs: [
          "Peptide characterization usually separates into two questions. Purity asks how much of the detected material is the main component. Identity asks whether that main component is the intended molecule.",
          "High performance liquid chromatography addresses the first question. Mass spectrometry addresses the second. Neither method substitutes for the other, which is why analytical packages commonly report both.",
        ],
      },
      {
        heading: "Reversed-phase HPLC",
        paragraphs: [
          "In reversed-phase HPLC a sample is carried through a hydrophobic stationary phase by a gradient of aqueous and organic solvent. Components partition differently between phases and therefore elute at different retention times.",
          "A detector, typically ultraviolet absorbance near 214 nm for peptide bonds, records the eluting components as peaks. Purity is reported as the percentage of total integrated peak area attributable to the main peak under the stated gradient and detection conditions.",
        ],
      },
      {
        heading: "Mass spectrometry",
        paragraphs: [
          "Mass spectrometry ionizes the sample and measures mass-to-charge ratios. For peptides, electrospray ionization commonly produces multiply charged ions from which the neutral molecular mass is calculated.",
          "The observed mass is compared with the theoretical mass derived from the intended sequence or formula. Agreement within the method tolerance supports the identity assignment; a mass offset can indicate an incorrect sequence, an unintended modification, or residual counter-ions.",
        ],
      },
      {
        heading: "What each result supports",
        list: [
          "HPLC area percent supports a statement about relative composition under one method.",
          "Mass agreement supports a statement about molecular identity.",
          "Retention-time reproducibility supports method consistency between injections.",
          "Neither method supports a sterility, endotoxin, potency, or safety conclusion.",
        ],
      },
      {
        heading: "Common sources of variation",
        list: [
          "Gradient slope and column temperature shift retention times.",
          "Detection wavelength changes relative peak areas for chromophore-bearing impurities.",
          "Integration thresholds determine which small peaks are counted at all.",
          "Sample solvent mismatch can distort early-eluting peak shape.",
        ],
      },
    ],
    faqs: [
      {
        q: "Why is 214 nm used for peptide detection?",
        a: "The peptide bond itself absorbs strongly near 214 nm, so detection at that wavelength responds to the backbone rather than depending on aromatic side chains.",
      },
      {
        q: "Can HPLC alone confirm that a vial contains the intended peptide?",
        a: "No. Chromatography reports how the sample separates, not what the separated component is. Identity assignment requires a mass measurement or another orthogonal method.",
      },
      {
        q: "What does an unexpected extra peak indicate?",
        a: "It indicates a detected component other than the main peak. Interpretation requires the method context; possibilities include synthesis-related impurities, degradation products, or solvent and matrix peaks.",
      },
      {
        q: "Is a single injection sufficient?",
        a: "Analytical practice generally relies on replicate injections and system suitability checks so that reported values reflect a stable, reproducible measurement.",
      },
    ],
    references: [
      {
        title: "United States Pharmacopeia — General Chapter <621> Chromatography",
        publisher: "U.S. Pharmacopeia",
        url: "https://www.usp.org/harmonization-standards/pdg/general-methods/chromatography",
      },
      {
        title: "ICH Q2(R2) Validation of Analytical Procedures",
        publisher: "International Council for Harmonisation",
        url: "https://www.ich.org/page/quality-guidelines",
      },
    ],
    relatedSlugs: [
      "how-to-read-a-certificate-of-analysis",
      "peptide-purity-vs-net-peptide-content",
      "lyophilized-peptide-storage-and-stability",
    ],
    publishedAt: PUBLISHED,
    updatedAt: PUBLISHED,
    status: "published",
  },

  {
    slug: "lyophilized-peptide-storage-and-stability",
    title: "Lyophilized Peptide Storage and Stability",
    contentType: "guide",
    category: "Lab Guides",
    synonyms: ["lyophilized", "freeze dried", "storage", "stability", "cold chain"],
    summary:
      "The physical and chemical factors that govern how lyophilized research peptides behave in laboratory storage.",
    facts: [],
    sections: [
      {
        heading: "Why material is supplied lyophilized",
        paragraphs: [
          "Lyophilization removes solvent by sublimation under reduced pressure, leaving a dry amorphous cake. Removing water suppresses the hydrolytic pathways that dominate degradation in solution, so a dried peptide is generally more stable than the same peptide dissolved.",
          "The dried cake remains hygroscopic. Moisture uptake after the vial is opened reintroduces the mobility that lyophilization was intended to remove.",
        ],
      },
      {
        heading: "Principal degradation pathways",
        list: [
          "Hydrolysis of the peptide backbone, accelerated by water and by temperature.",
          "Oxidation of methionine, cysteine, and tryptophan residues in the presence of oxygen or trace metals.",
          "Deamidation of asparagine and glutamine, strongly pH dependent in solution.",
          "Aggregation and adsorption at interfaces, particularly after repeated freeze-thaw cycles.",
          "Photodegradation of light-sensitive residues under prolonged illumination.",
        ],
      },
      {
        heading: "General laboratory storage considerations",
        paragraphs: [
          "Storage conditions for any specific lot are stated on that lot's documentation and take precedence over general guidance. As a general principle, dried material is held cold, dark, and dry, with the closure intact until the vial is placed into use.",
          "Temperature cycling matters as much as absolute temperature. A freezer that is opened frequently exposes stored vials to repeated warming, and each warming event allows condensation on cold glass.",
        ],
      },
      {
        heading: "Handling practices that preserve stability",
        list: [
          "Allow a cold vial to equilibrate to ambient temperature before breaking the seal so that atmospheric moisture does not condense onto the cake.",
          "Minimize headspace exposure and reclose promptly.",
          "Protect vials from direct light during storage and transport.",
          "Avoid repeated freeze-thaw cycles of reconstituted solutions by preparing single-use working volumes.",
          "Record the date a vial enters use so that in-use time can be tracked against stability expectations.",
        ],
      },
      {
        heading: "Documenting stability in a laboratory setting",
        paragraphs: [
          "Where stability matters to an experiment, it is characterized rather than assumed. Retesting a stored aliquot by the same analytical method that produced the original purity value gives a direct comparison over time.",
          "Amino Fuel Labs documentation reports the storage condition recorded for a lot. It does not assert a shelf-life beyond what that documentation states.",
        ],
      },
    ],
    faqs: [
      {
        q: "Why is a dried peptide more stable than a dissolved one?",
        a: "Most degradation routes for peptides require water and molecular mobility. Removing solvent slows hydrolysis and limits the conformational movement that drives aggregation.",
      },
      {
        q: "What does temperature equilibration before opening accomplish?",
        a: "It prevents atmospheric water from condensing on cold glass and on the dried cake, which would otherwise reintroduce moisture into the vial.",
      },
      {
        q: "Do freeze-thaw cycles matter for solutions?",
        a: "Yes. Each cycle concentrates solutes at ice interfaces and creates new surfaces, both of which can promote aggregation and adsorptive loss.",
      },
      {
        q: "Where is the storage condition for a specific lot recorded?",
        a: "On the documentation issued for that lot. That record is the applicable reference for that material.",
      },
    ],
    references: [
      {
        title: "ICH Q1A(R2) Stability Testing of New Drug Substances and Products",
        publisher: "International Council for Harmonisation",
        url: "https://www.ich.org/page/quality-guidelines",
      },
      {
        title: "PubMed — peptide stability and lyophilization literature",
        publisher: "National Library of Medicine",
        url: "https://pubmed.ncbi.nlm.nih.gov/?term=peptide+stability+lyophilization",
      },
    ],
    relatedSlugs: [
      "bacteriostatic-water-vs-sterile-water-laboratory-solvents",
      "how-to-read-a-certificate-of-analysis",
      "hplc-and-mass-spectrometry-peptide-testing",
    ],
    publishedAt: PUBLISHED,
    updatedAt: PUBLISHED,
    status: "published",
  },

  {
    slug: "bacteriostatic-water-vs-sterile-water-laboratory-solvents",
    title: "Bacteriostatic Water vs Sterile Water in Laboratory Workflows",
    contentType: "guide",
    category: "Lab Guides",
    synonyms: ["bacteriostatic water", "sterile water", "benzyl alcohol", "diluent", "solvent"],
    summary:
      "A solvent-composition comparison of two common laboratory waters, written strictly as analytical and handling information.",
    facts: [],
    sections: [
      {
        heading: "Scope of this guide",
        paragraphs: [
          "This page compares two laboratory waters as solvents. It does not describe preparation of material for administration to people or animals, and it contains no volumes, schedules, or delivery instructions.",
        ],
      },
      {
        heading: "Composition difference",
        paragraphs: [
          "Sterile water for injection is water that has been sterilized and contains no added substances. Bacteriostatic water is sterile water containing a bacteriostatic agent, most commonly benzyl alcohol at approximately 0.9 percent by weight.",
          "The added benzyl alcohol is the entire functional difference. It inhibits growth of many common bacterial contaminants, which is why bacteriostatic water is packaged for multiple withdrawals while unpreserved sterile water is packaged as single use.",
        ],
      },
      {
        heading: "Analytical consequences of the additive",
        list: [
          "Benzyl alcohol absorbs in the ultraviolet region and can appear as a solvent peak in chromatographic analysis of a prepared solution.",
          "The additive contributes to the mass and composition of any solution prepared with it, which matters when computing concentration from a dried mass.",
          "Some compounds are incompatible with preservatives; compatibility is established experimentally rather than assumed.",
          "Unpreserved water leaves no additive signal, which is often preferred for analytical characterization work.",
        ],
      },
      {
        heading: "Selecting a solvent in laboratory work",
        paragraphs: [
          "Solvent selection follows the requirements of the method being run. Analytical procedures generally specify the diluent, including grade and any buffer, and that specification governs.",
          "Where a protocol does not specify, the relevant considerations are compound solubility, additive interference with the detection method, container closure format, and the intended in-use period of the prepared solution.",
        ],
      },
      {
        heading: "Labeling and recordkeeping",
        paragraphs: [
          "Prepared solutions are labeled with the compound identifier, the solvent used, the nominal concentration, the preparation date, and the initials of the preparer. Recording the solvent is what allows a later analytical result to be interpreted correctly.",
        ],
      },
    ],
    faqs: [
      {
        q: "What is the difference between the two waters?",
        a: "Bacteriostatic water contains an added bacteriostatic agent, typically benzyl alcohol near 0.9 percent. Sterile water for injection contains no added substances.",
      },
      {
        q: "Why does the additive matter analytically?",
        a: "Benzyl alcohol is ultraviolet active and contributes to solution composition, so it can appear in chromatograms and must be accounted for when calculating concentration.",
      },
      {
        q: "Which one should a laboratory use?",
        a: "The one specified by the analytical method or written protocol. Where none is specified, selection is based on solubility, method interference, and container format.",
      },
      {
        q: "Does this guide describe preparation for administration?",
        a: "No. It is limited to laboratory solvent composition and analytical handling. ",
      },
    ],
    references: [
      {
        title: "DailyMed — Bacteriostatic Water for Injection labeling",
        publisher: "National Library of Medicine",
        url: "https://dailymed.nlm.nih.gov/dailymed/search.cfm?labeltype=all&query=bacteriostatic+water",
      },
      {
        title: "DailyMed — Sterile Water for Injection labeling",
        publisher: "National Library of Medicine",
        url: "https://dailymed.nlm.nih.gov/dailymed/search.cfm?labeltype=all&query=sterile+water+for+injection",
      },
    ],
    relatedSlugs: [
      "lyophilized-peptide-storage-and-stability",
      "peptide-purity-vs-net-peptide-content",
      "how-to-read-a-certificate-of-analysis",
    ],
    publishedAt: PUBLISHED,
    updatedAt: PUBLISHED,
    status: "published",
  },

  {
    slug: "lot-numbers-coa-matching-chain-of-custody",
    title: "Lot Numbers, COA Matching, and Chain of Custody",
    contentType: "guide",
    category: "Lab Guides",
    synonyms: ["lot number", "batch", "traceability", "chain of custody"],
    summary:
      "How lot identifiers link a physical vial to its analytical record, and what a documented custody trail is meant to establish.",
    facts: [],
    sections: [
      {
        heading: "The lot as the unit of documentation",
        paragraphs: [
          "Analytical documentation is issued per lot. A lot is the quantity of material produced or packaged under one set of conditions, and it is the only unit to which a test result properly applies.",
          "That is why the lot identifier, not the compound name, is the key that connects a vial to its record. Two vials of the same compound from different lots have different analytical histories.",
        ],
      },
      {
        heading: "Matching a vial to its record",
        list: [
          "Read the lot identifier printed on the vial or its label.",
          "Locate documentation issued for that exact identifier.",
          "Confirm the compound name on the document matches the label.",
          "Confirm the analysis date precedes the date the material is placed into use.",
          "Treat any mismatch as unresolved until it is reconciled with the supplier.",
        ],
      },
      {
        heading: "What chain of custody records",
        paragraphs: [
          "A custody record documents who held material, when, and under what conditions, from receipt through storage to use or disposal. Its purpose is evidentiary: it allows a later result to be attributed to a specific physical sample.",
          "In a laboratory setting a custody trail typically captures receipt date and condition, storage location and temperature, each transfer between custodians, and the date the container was first opened.",
        ],
      },
      {
        heading: "Receipt inspection",
        list: [
          "Record the date and time of receipt.",
          "Note the condition of the outer packaging and any temperature indicator present.",
          "Confirm that vial labels are legible and that lot identifiers match the packing documentation.",
          "Record appearance of the cake or contents where visible.",
          "Log the material into inventory under its lot identifier before storage.",
        ],
      },
      {
        heading: "Why traceability matters to interpretation",
        paragraphs: [
          "An analytical result without traceability cannot be tied to the material in hand. Traceability is what makes a purity or identity figure meaningful rather than merely indicative.",
          "It also bounds a claim correctly: documentation supports statements about the tested lot and no other.",
        ],
      },
    ],
    faqs: [
      {
        q: "Why is documentation issued per lot rather than per product?",
        a: "Because analytical results describe measured material. A different lot is different material and has its own analytical history.",
      },
      {
        q: "What should be done when the lot on a vial is not the lot on the document?",
        a: "Treat the material as undocumented until the discrepancy is reconciled with the supplier. A non-matching document does not describe that vial.",
      },
      {
        q: "What belongs in a custody record?",
        a: "Receipt date and condition, storage location and conditions, every transfer of possession, and the date the container was first opened.",
      },
      {
        q: "Does traceability establish safety?",
        a: "No. Traceability establishes which material a record describes. It makes no statement about safety and no material described here is intended for any use beyond laboratory research.",
      },
    ],
    references: [
      {
        title: "ISO/IEC 17025 — Testing and calibration laboratories",
        publisher: "International Organization for Standardization",
        url: "https://www.iso.org/standard/66912.html",
      },
      {
        title: "ICH Q7 Good Manufacturing Practice for Active Pharmaceutical Ingredients",
        publisher: "International Council for Harmonisation",
        url: "https://www.ich.org/page/quality-guidelines",
      },
    ],
    relatedSlugs: [
      "how-to-read-a-certificate-of-analysis",
      "hplc-and-mass-spectrometry-peptide-testing",
      "lyophilized-peptide-storage-and-stability",
    ],
    publishedAt: PUBLISHED,
    updatedAt: PUBLISHED,
    status: "published",
  },

  {
    slug: "peptide-purity-vs-net-peptide-content",
    title: "Understanding Peptide Purity vs Net Peptide Content",
    contentType: "guide",
    category: "Lab Guides",
    synonyms: ["net peptide content", "peptide purity", "TFA content", "amino acid analysis"],
    summary:
      "Two figures that are frequently confused: how much of the detected material is the target peptide, and how much of the vial mass is peptide at all.",
    facts: [],
    sections: [
      {
        heading: "Two different denominators",
        paragraphs: [
          "Chromatographic purity is a ratio within the detected peaks. It answers: of everything the detector saw, what fraction was the main component.",
          "Net peptide content is a ratio within the vial mass. It answers: of the total dried mass, what fraction is peptide rather than water, counter-ions, and residual salts. The two figures have different denominators and are not interchangeable.",
        ],
      },
      {
        heading: "Why the difference exists",
        paragraphs: [
          "Synthetic peptides are commonly isolated as salts. Residual trifluoroacetate from purification, bound water from the hygroscopic cake, and counter-ions all contribute mass without contributing peptide.",
          "A lot can therefore show a high chromatographic purity while a substantial share of the weighed mass is non-peptide. Neither figure is wrong; they simply measure different things.",
        ],
      },
      {
        heading: "How each is determined",
        list: [
          "Chromatographic purity is determined by HPLC area percent under a stated method.",
          "Net peptide content is determined by amino acid analysis, quantitative nitrogen determination, or quantitative NMR, depending on the laboratory.",
          "Residual solvent and counter-ion levels are determined by their own dedicated methods.",
          "Water content is commonly determined by Karl Fischer titration.",
        ],
      },
      {
        heading: "Practical consequence for calculations",
        paragraphs: [
          "When a concentration is calculated from weighed mass, the calculation implicitly assumes the mass is peptide. Where net peptide content is known and materially below one hundred percent, the calculation is corrected using that figure.",
          "Where net peptide content has not been determined for a lot, the correct statement is that it is not provided, and any concentration derived from mass alone is reported as nominal.",
        ],
      },
    ],
    faqs: [
      {
        q: "Can a lot be high purity and still contain substantial non-peptide mass?",
        a: "Yes. Purity measures composition among detected peaks; salts, counter-ions, and bound water contribute mass without appearing as a chromatographic impurity peak.",
      },
      {
        q: "Which figure should be used to calculate concentration from mass?",
        a: "Net peptide content, when it has been determined for that lot. Without it, a concentration derived from weighed mass is nominal.",
      },
      {
        q: "Why is trifluoroacetate present at all?",
        a: "Trifluoroacetic acid is widely used as an ion-pairing agent in reversed-phase purification, so trifluoroacetate can remain as a counter-ion in the isolated material.",
      },
      {
        q: "Is net peptide content always reported?",
        a: "No. It is reported only when the determination was performed for that lot. Where it was not, the field is shown as not provided.",
      },
    ],
    references: [
      {
        title: "United States Pharmacopeia — General Chapter <621> Chromatography",
        publisher: "U.S. Pharmacopeia",
        url: "https://www.usp.org/harmonization-standards/pdg/general-methods/chromatography",
      },
      {
        title: "PubMed — net peptide content determination literature",
        publisher: "National Library of Medicine",
        url: "https://pubmed.ncbi.nlm.nih.gov/?term=net+peptide+content+amino+acid+analysis",
      },
    ],
    relatedSlugs: [
      "how-to-read-a-certificate-of-analysis",
      "hplc-and-mass-spectrometry-peptide-testing",
      "lot-numbers-coa-matching-chain-of-custody",
    ],
    publishedAt: PUBLISHED,
    updatedAt: PUBLISHED,
    status: "published",
  },
];
