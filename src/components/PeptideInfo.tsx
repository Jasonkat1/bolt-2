// PeptideInfo component - uses framer-motion for tab content animations
import { forwardRef } from "react";
import { motion } from "framer-motion";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  BookOpen, 
  Atom, 
  FlaskConical, 
  Dna, 
  GraduationCap, 
  Beaker,
  ArrowRight,
  Info,
  CheckCircle2
} from "lucide-react";

import { Heart, Shield, Zap, Moon, Sparkles, Brain, Leaf, Activity, Sun, Pill, TestTube } from "lucide-react";

const peptideInfo = {
  learnMore: {
    title: "Learn More",
    icon: BookOpen,
    content: {
      whatArePeptides: {
        heading: "What Are Peptides?",
        sections: [
          {
            title: "Definition",
            text: "Peptides are short chains of amino acids (typically 2-50) linked together by peptide bonds. They are the building blocks of proteins but are smaller and more easily absorbed by the body. Each peptide has a unique sequence that determines its specific biological function.",
          },
          {
            title: "How They Work",
            text: "Peptides act as signaling molecules that communicate with cells throughout the body. When a peptide binds to a specific receptor on a cell's surface, it triggers a cascade of cellular responses. This allows peptides to regulate hormones, influence immune function, promote tissue repair, and modulate metabolism.",
          },
          {
            title: "Natural vs. Synthetic",
            text: "Your body naturally produces thousands of peptides that regulate everything from growth and appetite to mood and sleep. Synthetic peptides are created in laboratories to mimic or enhance these natural functions, allowing researchers to study specific biological pathways and their potential applications.",
          },
          {
            title: "Peptides vs. Proteins",
            text: "While both are made of amino acids, peptides contain fewer than 50 amino acids, making them smaller and more targeted in their effects. Proteins are larger, more complex molecules. Peptides are absorbed more readily and can cross cell membranes more easily than proteins.",
          },
        ],
        keyFacts: [
          "Over 7,000 naturally occurring peptides have been identified in the human body",
          "Peptides regulate critical functions including growth hormone, metabolism, and immune response",
          "The first synthetic peptide (oxytocin) was created in 1953, winning a Nobel Prize",
          "Peptide bonds form through a condensation reaction between amino acids",
          "Different amino acid sequences create peptides with vastly different functions",
        ],
      },
      overview: {
        heading: "Peptide Categories & Applications",
        text: "Research peptides are organized by their primary mechanisms of action and areas of study. Each category targets specific biological pathways, from growth hormone modulation to tissue repair and cognitive enhancement.",
      },
      categories: [
        {
          name: "Healing Peptides",
          icon: Heart,
          description: "These peptides accelerate healing by promoting cell migration, blood vessel formation, and tissue regeneration. They're extensively studied for musculoskeletal injuries, wound healing, and recovery.",
          peptides: [
            {
              name: "TB-500 (Thymosin Beta-4)",
              description: "Thymosin Beta-4 (TB-500) is a 43-amino acid peptide studied for its role in cell migration, blood vessel formation, and tissue regeneration in preclinical research. It promotes healing by upregulating actin, enabling cells to migrate to injury sites faster.",
              benefits: ["Promotes cell migration and tissue regeneration", "Supports blood vessel formation (angiogenesis)", "Accelerates wound healing and recovery", "Enhances cardiac tissue repair research", "Reduces inflammation in damaged tissues", "Supports muscle and connective tissue health"],
              molecularInfo: "43 amino acids | MW: 4963.44 g/mol | Active fragment: Ac-SDKP",
              mechanism: "Sequesters G-actin → Promotes cell migration → Upregulates angiogenic factors → Reduces inflammatory cytokines",
            },
          ],
        },
        {
          name: "Recovery Peptides",
          icon: Activity,
          description: "These peptides support tissue repair and cytoprotection, helping the body recover from injuries, protect the gastrointestinal tract, and enhance vascular function.",
          peptides: [
            {
              name: "BPC-157 (Body Protection Compound)",
              description: "Body Protection Compound-157 is a synthetic pentadecapeptide studied in preclinical models for its roles in cytoprotection, vascular/endothelial integrity, and tissue repair pathways. It has demonstrated remarkable regenerative properties in healing tendons, ligaments, muscles, nerves, and the gastrointestinal tract.",
              benefits: ["Accelerates tissue repair and wound healing processes", "Supports gastrointestinal mucosal integrity and gut health", "Promotes tendon, ligament, and muscle recovery", "Enhances vascular and endothelial function", "Provides cytoprotective effects against various stressors", "Supports nitric oxide system modulation"],
              molecularInfo: "15 amino acids | MW: 1419.53 g/mol | Sequence: GEPPPGKPADDAGLV",
              mechanism: "Upregulates VEGF → Promotes angiogenesis → Modulates nitric oxide system → Interacts with growth factors (EGF, FGF)",
            },
          ],
        },
        {
          name: "Repair & Recovery Peptides",
          icon: Sparkles,
          description: "Advanced peptides that activate innate repair receptors and promote tissue protection through unique mechanisms independent of traditional growth factor pathways.",
          peptides: [
            {
              name: "ARA-290",
              description: "ARA-290 is a synthetic 11-amino acid peptide derived from erythropoietin (EPO) that selectively activates the innate repair receptor (IRR). Unlike EPO, ARA-290 does not stimulate red blood cell production but instead promotes tissue protection and repair mechanisms, making it valuable for research into neuropathy, inflammation, and tissue regeneration.",
              benefits: ["Selectively activates innate repair receptor (IRR)", "Does not stimulate erythropoiesis unlike EPO", "Researched for peripheral neuropathy and nerve regeneration", "Demonstrates anti-inflammatory properties in studies", "Promotes tissue protection without affecting blood viscosity", "Studied for diabetic complications and wound healing", "Supports metabolic tissue repair mechanisms", "Shows promise in sarcoidosis and inflammatory conditions"],
              molecularInfo: "11 amino acids | MW: 1,257.45 g/mol | Sequence: H-Gln-Glu-Gln-Leu-Glu-Arg-Ala-Leu-Asn-Ser-Ser-OH",
              mechanism: "Selectively binds innate repair receptor (IRR) → Activates tissue-protective pathways → Independent of erythropoiesis",
            },
          ],
        },
        {
          name: "Sleep & Recovery Peptides",
          icon: Moon,
          description: "These peptides modulate sleep architecture, circadian rhythm, and stress response to enhance recovery and promote restorative rest.",
          peptides: [
            {
              name: "DSIP (Delta Sleep-Inducing Peptide)",
              description: "Delta Sleep-Inducing Peptide (DSIP) is a naturally occurring nonapeptide first isolated from rabbit brain tissue. It promotes delta wave sleep patterns and has been researched for its effects on sleep architecture, stress response, pain modulation, and endocrine function regulation.",
              benefits: ["Promotes delta wave (deep) sleep patterns", "Modulates stress and cortisol response", "Researched for analgesic and pain-reducing effects", "Supports natural circadian rhythm regulation", "May enhance recovery and tissue repair during sleep", "Studied for LH and GH release modulation", "Shows adaptogenic properties in stress models", "Crosses blood-brain barrier for central effects"],
              molecularInfo: "9 amino acids | MW: 848.81 g/mol | Sequence: Trp-Ala-Gly-Gly-Asp-Ala-Ser-Gly-Glu",
              mechanism: "Modulates hypothalamic signaling → Promotes delta wave sleep → Regulates stress hormones → Crosses blood-brain barrier",
            },
          ],
        },
        {
          name: "Regeneration Peptides",
          icon: Sparkles,
          description: "These peptides promote collagen synthesis, skin regeneration, wound healing, and cellular rejuvenation through growth factor stimulation and antioxidant pathway activation.",
          peptides: [
            {
              name: "GHK-Cu (Copper Peptide)",
              description: "GHK-Cu 100 (Copper Peptide) is a naturally occurring tripeptide-copper complex studied for its potent effects on collagen and elastin synthesis, wound healing, skin regeneration, and antioxidant gene expression. It modulates over 140 genes involved in tissue repair.",
              benefits: ["Stimulates collagen and elastin synthesis", "Promotes wound healing and tissue remodeling", "Activates antioxidant gene expression", "Supports hair follicle health and growth", "Reduces inflammation and oxidative stress", "Enhances skin regeneration research"],
              molecularInfo: "3 amino acids + Cu²⁺ | MW: 403.92 g/mol | Sequence: Gly-His-Lys:Cu²⁺",
              mechanism: "Copper delivery → Modulates 140+ genes → Increases collagen I, III → Activates TGF-β → Suppresses inflammatory cytokines",
            },
          ],
        },
        {
          name: "Growth Hormone Secretagogues",
          icon: Zap,
          description: "These peptides stimulate the pituitary gland to release growth hormone naturally. They work through two mechanisms: GHRH analogs signal the pituitary to produce GH, while GHRPs amplify the release.",
          peptides: [
            {
              name: "CJC-1295/Ipamorelin Blend",
              description: "The gold standard combination for growth hormone research. CJC-1295 provides the 'signal' (GHRH pathway) while Ipamorelin provides the 'amplifier' (GHRP pathway). Together, they produce GH pulses 3-5x greater than either peptide alone, closely mimicking youthful GH secretion patterns.",
              benefits: ["Synergistic growth hormone release from two pathways", "Promotes natural pulsatile GH secretion pattern", "Increases IGF-1 levels in research models", "Supports body composition and recovery studies", "Combined GHRH and ghrelin receptor activation", "Ideal blend for GH axis research"],
              molecularInfo: "Blend: 10mg CJC-1295 + 5mg Ipamorelin | CJC-1295 MW: 3367.97 g/mol | Ipamorelin MW: 711.85 g/mol",
              mechanism: "Dual pathway activation → GHRH + GHRP synergy → Maximized pulsatile GH secretion",
            },
            {
              name: "Tesamorelin",
              description: "Tesamorelin is a growth hormone-releasing hormone (GHRH) analog consisting of 44 amino acids with a trans-3-hexenoic acid modification. It stimulates the pituitary gland to produce and release natural growth hormone, making it extensively researched for body composition, lipodystrophy, and metabolic studies.",
              benefits: ["Stimulates natural pulsatile GH release from pituitary", "FDA-approved for HIV-associated lipodystrophy research", "Reduces visceral adipose tissue in studies", "Maintains physiological GH secretion patterns", "Increases IGF-1 levels naturally", "Improved body composition in clinical research", "Does not suppress natural GH production", "Studied for cognitive function and neuroprotection"],
              molecularInfo: "44 amino acids | MW: 5,135.9 g/mol",
              mechanism: "Trans-3-hexenoic acid modification → Enhanced GHRH receptor binding → Pulsatile GH release → IGF-1 elevation",
            },
          ],
        },
        {
          name: "Metabolic & Weight Management",
          icon: Zap,
          description: "These peptides target metabolic pathways including fat metabolism, glucose regulation, and energy homeostasis. They range from GH fragments that promote lipolysis to incretin mimetics that regulate insulin and appetite through GLP-1 and GIP receptor activation.",
          peptides: [
            {
              name: "AOD-9604",
              description: "AOD-9604 is a modified 16-amino acid fragment (176-191) of human growth hormone specifically designed to stimulate lipolysis (fat breakdown) without the growth-promoting effects of full HGH. It does not affect blood sugar or tissue growth.",
              benefits: ["Stimulates lipolysis (fat breakdown) in adipose tissue", "Does not affect blood sugar or insulin levels", "No effect on IGF-1 or tissue growth", "Supports metabolic rate research", "Targets fat metabolism specifically", "Useful for studying HGH fragment mechanisms"],
              molecularInfo: "16 amino acids | MW: 1815.08 g/mol | HGH fragment 176-191",
              mechanism: "Activates beta-3 adrenergic receptors → Stimulates lipolysis in adipose tissue → Does not bind to GH receptor",
            },
            {
              name: "AICAR",
              description: "AICAR (5-Aminoimidazole-4-carboxamide ribonucleotide) is an AMP-activated protein kinase (AMPK) activator studied for its effects on cellular energy regulation, glucose uptake, and metabolic pathways. It's extensively studied as an 'exercise in a pill' compound.",
              benefits: ["Activates AMP-activated protein kinase (AMPK)", "Enhances cellular glucose uptake", "Mimics exercise-induced metabolic effects", "Supports mitochondrial biogenesis research", "Regulates cellular energy homeostasis", "Useful for studying metabolic pathways"],
              molecularInfo: "Nucleotide analog | MW: 338.21 g/mol | AMPK activator",
              mechanism: "Converted to ZMP → Directly activates AMPK → Increases glucose uptake and fatty acid oxidation → Mimics exercise signaling",
            },
            {
              name: "MOTS-c",
              description: "MOTS-c (Mitochondrial Open Reading Frame of the 12S rRNA-c) is a 16-amino acid mitochondrial-derived peptide that regulates metabolic homeostasis, insulin sensitivity, and cellular energy balance through AMPK activation. It's the first mitochondrial-encoded peptide shown to have hormone-like functions.",
              benefits: ["Enhances metabolic homeostasis and insulin sensitivity", "Activates AMPK signaling pathways", "Supports mitochondrial function and biogenesis", "Regulates glucose metabolism in skeletal muscle", "Promotes healthy aging research", "Mitochondrial-derived peptide with unique mechanisms"],
              molecularInfo: "16 amino acids | MW: 2174.62 g/mol | Sequence: MRWQEMGYIFYPRKLR",
              mechanism: "Activates AMPK → Enhances glucose uptake → Improves mitochondrial biogenesis → Regulates metabolic homeostasis",
            },
            {
              name: "Retatrutide (Triple G Agonist)",
              description: "Retatrutide (LY3437943) is a novel triple agonist peptide targeting glucagon receptor (GCGR), glucose-dependent insulinotropic polypeptide receptor (GIPR), and glucagon-like peptide-1 receptor (GLP-1R) for metabolic research. Available in 10mg, 30mg and 50mg sizes.",
              benefits: ["Triple agonist targeting GCGR, GIPR, and GLP-1R", "Enhances glucose metabolism and insulin secretion", "Supports body weight and composition research", "Increases energy expenditure", "Novel mechanism combining three receptor pathways", "Most advanced incretin-based research compound"],
              molecularInfo: "39 amino acids | MW: 4731.33 g/mol | GCGR/GIPR/GLP-1R triple agonist",
              mechanism: "GLP-1R → Insulin/satiety | GIPR → Insulin sensitivity | GCGR → Energy expenditure/thermogenesis",
            },
            {
              name: "5-Amino-1MQ",
              description: "5-Amino-1MQ is a small, selective, membrane-permeable NNMT (nicotinamide N-methyltransferase) inhibitor that plays a role in cellular metabolism, energy homeostasis, and adipogenesis regulation.",
              benefits: ["Selectively inhibits NNMT enzyme activity", "Regulates adipogenesis and fat cell formation", "Supports NAD+ metabolism and cellular energy", "Reduces lipogenesis in preclinical models", "Cell-permeable small molecule", "Novel target for metabolic research"],
              molecularInfo: "Small molecule | MW: 159.21 g/mol | NNMT inhibitor",
              mechanism: "Inhibits NNMT → Increases NAD+ and SAM → Reduces adipogenesis → Shifts metabolism toward energy expenditure",
            },
            {
              name: "Tirzepatide",
              description: "Tirzepatide (LY3298176) is a novel 39-amino acid dual GIP (glucose-dependent insulinotropic polypeptide) and GLP-1 (glucagon-like peptide-1) receptor agonist studied for glycemic control and metabolic research.",
              benefits: ["Dual agonist targeting GIP and GLP-1 receptors", "Enhances glucose-dependent insulin secretion", "Supports glycemic control research", "Promotes body weight management studies", "Novel incretin mimetic mechanism", "Superior efficacy compared to single-agonist compounds"],
              molecularInfo: "39 amino acids | MW: 4813.45 g/mol | C20 fatty diacid conjugate",
              mechanism: "GIP receptor + GLP-1 receptor dual agonism → Enhanced insulin secretion → Delayed gastric emptying → Appetite regulation",
            },
            {
              name: "SLU-PP-332",
              description: "SLU-PP-332 is a synthetic small-molecule pan-agonist of the estrogen-related receptors (ERRα, ERRβ, ERRγ) rather than a peptide, studied for its effects on metabolic pathways and cellular signaling. It has been researched for its potential effects on glucose metabolism, lipid regulation, and metabolic syndrome-related conditions.",
              benefits: ["Targets metabolic signaling pathways", "Researched for glucose regulation effects", "Shows potential in lipid metabolism studies", "May enhance insulin sensitivity in preclinical models", "Supports cellular energy homeostasis research", "Studied for metabolic syndrome applications", "Novel mechanism of action in metabolic regulation", "High stability and bioavailability in research settings"],
              molecularInfo: "Small-molecule ERR pan-agonist | MW: Not provided | Not applicable — not a peptide",
              mechanism: "Modulates metabolic signaling → Affects glucose and lipid pathways → Supports cellular energy homeostasis",
            },
          ],
        },
        {
          name: "Nootropic & Neuroprotective",
          icon: Brain,
          description: "These peptides influence cognitive function, mood, and neuroprotection. They work through various mechanisms including BDNF modulation, GABA system interaction, and neurotransmitter regulation.",
          peptides: [
            {
              name: "Selank",
              description: "Selank is a synthetic 7-amino acid peptide derived from the naturally occurring immunomodulatory peptide Tuftsin. It is studied for its anxiolytic, nootropic, and immunomodulatory properties in preclinical research models.",
              benefits: ["Demonstrates anxiolytic effects without sedation", "Enhances cognitive function and memory", "Modulates GABA system activity", "Supports immune system regulation", "Reduces stress response in research models", "Derived from natural immunomodulatory peptide Tuftsin"],
              molecularInfo: "7 amino acids | MW: 751.87 g/mol | Sequence: Thr-Lys-Pro-Arg-Pro-Gly-Pro",
              mechanism: "Modulates GABA-A receptors → Increases BDNF expression → Balances IL-6 and other cytokines → Stabilizes enkephalins",
            },
            {
              name: "Semax",
              description: "Semax is a synthetic heptapeptide derived from the N-terminal fragment of adrenocorticotropic hormone (ACTH 4-10). It is extensively studied for nootropic and neuroprotective effects, enhancing BDNF expression, cognitive function, and neuroplasticity in preclinical research models.",
              benefits: ["Upregulates BDNF expression for neuroplasticity", "Enhances memory, learning, and cognitive function", "Provides neuroprotective effects", "Supports attention and focus in research models", "Derived from ACTH fragment with nootropic properties", "Useful for stroke recovery and brain injury research"],
              molecularInfo: "7 amino acids | MW: 813.86 g/mol | Sequence: Met-Glu-His-Phe-Pro-Gly-Pro",
              mechanism: "ACTH 4-10 analog → Increases BDNF and TrkB → Modulates dopamine and serotonin → Provides neurotrophic support",
            },
          ],
        },
        {
          name: "Anti-Aging & Longevity",
          icon: Sparkles,
          description: "These peptides target cellular aging mechanisms including telomerase activation, sirtuin activation, DNA repair, and mitochondrial function to support longevity research.",
          peptides: [
            {
              name: "Epithalon (Epitalon)",
              description: "Epithalon (Epitalon/Epithalone) is a synthetic tetrapeptide (Ala-Glu-Asp-Gly) based on the natural pineal gland peptide Epithalamin. It is extensively studied for its ability to activate telomerase, induce telomere elongation, and regulate melatonin production in preclinical research models.",
              benefits: ["Activates telomerase enzyme for telomere elongation", "Supports cellular longevity and healthy aging research", "Regulates pineal gland function and melatonin", "Modulates circadian rhythm patterns", "Activates antioxidant gene expression", "Based on natural pineal peptide Epithalamin"],
              molecularInfo: "4 amino acids | MW: 390.35 g/mol | Sequence: Ala-Glu-Asp-Gly",
              mechanism: "Activates telomerase → May extend telomeres → Regulates pineal peptide synthesis → Influences melatonin production",
            },
            {
              name: "NAD+ (Nicotinamide Adenine Dinucleotide)",
              description: "NAD+ is a critical coenzyme found in every cell of the body, essential for cellular energy production, DNA repair, sirtuin activation, and healthy aging research. NAD+ levels decline with age, making supplementation valuable for longevity studies.",
              benefits: ["Essential coenzyme for cellular energy metabolism (ATP production)", "Activates sirtuins (SIRT1-7) for longevity and metabolic regulation", "Supports DNA repair mechanisms and genomic stability", "Enhances mitochondrial function and biogenesis", "Declines with age - supplementation restores cellular NAD+ levels", "Critical for oxidation-reduction reactions in all living cells"],
              molecularInfo: "Coenzyme | MW: 663.43 g/mol",
              mechanism: "NAD+ → Activates sirtuins → Enhances mitochondrial function → Supports DNA repair → ATP production",
            },
          ],
        },
        {
          name: "Anti-Inflammatory Peptides",
          icon: Shield,
          description: "These peptides target inflammatory pathways, providing potent anti-inflammatory effects through NF-κB inhibition and other mechanisms. They support gut health, wound healing, and tissue protection.",
          peptides: [
            {
              name: "KPV",
              description: "KPV is a naturally occurring C-terminal tripeptide (Lys-Pro-Val) derived from alpha-melanocyte-stimulating hormone (α-MSH). It is studied for its potent anti-inflammatory, antimicrobial, and wound healing properties through melanocortin receptor-independent pathways in preclinical research models.",
              benefits: ["Potent anti-inflammatory action via NF-κB inhibition", "Demonstrates antimicrobial activity against pathogens", "Accelerates wound healing and tissue repair", "Supports gut health and mucosal barrier integrity", "Studied for inflammatory bowel disease research", "Derived from α-MSH with enhanced anti-inflammatory focus"],
              molecularInfo: "3 amino acids | MW: 342.43 g/mol | Sequence: Lys-Pro-Val",
              mechanism: "Inhibits NF-κB activation → Reduces inflammatory cytokines → Promotes mucosal healing → Melanocortin receptor-independent",
            },
          ],
        },
        {
          name: "Neuropeptides",
          icon: Brain,
          description: "These neuropeptides act as potent vasodilators, immunomodulators, and neuroprotective agents, playing roles in circadian rhythm regulation, smooth muscle relaxation, and neural signaling.",
          peptides: [
            {
              name: "VIP (Vasoactive Intestinal Peptide)",
              description: "VIP is a 28-amino acid neuropeptide that acts as a potent vasodilator, immunomodulator, and neuroprotective agent. It is studied for its roles in circadian rhythm regulation, smooth muscle relaxation, anti-inflammatory responses, and neural signaling in preclinical research models.",
              benefits: ["Potent vasodilator promoting blood flow regulation", "Modulates immune responses and reduces inflammation", "Supports neuroprotection and neural cell survival", "Regulates circadian rhythm and sleep patterns", "Relaxes smooth muscle in GI and respiratory systems", "Studied for autoimmune and neurodegenerative conditions"],
              molecularInfo: "28 amino acids | MW: 3326.82 g/mol",
              mechanism: "Binds VPAC receptors → Activates adenylyl cyclase → Increases cAMP → Promotes vasodilation and immunomodulation",
            },
          ],
        },
        {
          name: "Immune Support Peptides",
          icon: Shield,
          description: "These peptides modulate immune function through thymic hormone mimetics and immunoregulation. They support immune cell development, enhance pathogen defense, and help maintain immune homeostasis.",
          peptides: [
            {
              name: "Thymalin",
              description: "Thymalin is a bioregulatory peptide derived from the thymus gland, consisting of a complex of polypeptides that support immune system modulation, thymus function restoration, and healthy aging.",
              benefits: ["Supports thymus gland function and regeneration", "Enhances T-cell production and immune cell differentiation", "Modulates immune response for balanced immunity", "May help restore immune function in aging individuals", "Supports healthy inflammatory response regulation", "Promotes cellular immunity and defense mechanisms", "Researched for anti-aging and longevity applications", "Helps normalize neuroendocrine system function"],
              molecularInfo: "Polypeptide complex | Thymic origin | Glu-Trp primary component",
              mechanism: "Supports thymic hormone production → Enhances T-cell differentiation → Modulates immune cell activity → Restores immune homeostasis",
            },
            {
              name: "Thymosin Alpha-1",
              description: "Thymosin Alpha-1 (Tα1) is a 28-amino acid peptide naturally produced by the thymus gland. It is a potent immune modulator that enhances T-cell function, promotes immune surveillance, and supports the body's defense mechanisms.",
              benefits: ["Enhances T-cell maturation and differentiation", "Activates dendritic cells and natural killer (NK) cells", "Supports immune response against viral infections", "Modulates cytokine production for balanced immunity", "Researched as adjunct therapy in cancer immunotherapy", "Improves vaccine efficacy as an immune adjuvant", "Supports immune function in immunocompromised states", "Promotes healthy inflammatory response regulation"],
              molecularInfo: "28 amino acids | MW: 3108.29 g/mol",
              mechanism: "Activates Toll-like receptors → Enhances T-cell differentiation → Promotes Th1 immune response → Modulates dendritic cell function",
            },
          ],
        },
        {
          name: "Antimicrobial Peptides",
          icon: Shield,
          description: "These peptides provide broad-spectrum antimicrobial activity against bacteria, viruses, and fungi. They play critical roles in innate immunity and wound healing.",
          peptides: [
            {
              name: "LL-37 (Cathelicidin)",
              description: "LL-37 is a 37-amino acid human antimicrobial peptide derived from the C-terminus of the cathelicidin protein hCAP18. It plays a critical role in innate immunity with broad-spectrum antimicrobial, immunomodulatory, and wound healing properties.",
              benefits: ["Exhibits broad-spectrum antimicrobial activity against bacteria, viruses, and fungi", "Disrupts bacterial membranes and biofilm formation", "Modulates immune response and cytokine production", "Promotes wound healing and tissue regeneration", "Enhances neutrophil and macrophage function", "Supports skin barrier integrity and defense", "Researched for anti-inflammatory properties", "May support gut health and microbiome balance"],
              molecularInfo: "37 amino acids | MW: 4493.33 g/mol | Sequence: LLGDFFRKSKEKIGKEFKRIVQRIKDFLRNLVPRTES",
              mechanism: "Disrupts bacterial membranes → Neutralizes endotoxin → Modulates cytokine production → Promotes epithelial wound healing",
            },
          ],
        },
        {
          name: "Mitochondrial Peptides",
          icon: Zap,
          description: "These peptides target mitochondrial function, ATP production, and cellular energy metabolism. They protect mitochondria from oxidative damage and enhance electron transport chain efficiency.",
          peptides: [
            {
              name: "SS-31 (Elamipretide)",
              description: "SS-31 (Elamipretide, Bendavia, MTP-131) is a cell-permeable, mitochondria-targeted tetrapeptide that concentrates in the inner mitochondrial membrane. It stabilizes cardiolipin, enhances ATP production, and protects against oxidative stress at the cellular level.",
              benefits: ["Targets and concentrates in inner mitochondrial membrane", "Stabilizes cardiolipin to optimize electron transport chain", "Enhances ATP synthesis and cellular energy production", "Reduces reactive oxygen species (ROS) generation", "Protects mitochondria from oxidative damage", "Researched for cardiac and skeletal muscle protection", "Supports neuronal mitochondrial health", "May improve exercise capacity and muscle function", "Studied for age-related mitochondrial dysfunction"],
              molecularInfo: "4 amino acids | MW: 639.83 g/mol | Sequence: D-Arg-Dmt-Lys-Phe-NH₂",
              mechanism: "Concentrates in inner mitochondrial membrane → Stabilizes cardiolipin → Optimizes electron transport chain → Reduces oxidative stress at source",
            },
          ],
        },
        {
          name: "Tanning & Melanocortin Peptides",
          icon: Sun,
          description: "These peptides activate melanocortin receptors, influencing melanin production and skin pigmentation. They are analogs of alpha-melanocyte-stimulating hormone (α-MSH) with various applications.",
          peptides: [
            {
              name: "Melanotan 1 (Afamelanotide)",
              description: "Melanotan 1 (Afamelanotide, MT-1) is a synthetic linear analog of alpha-melanocyte-stimulating hormone (α-MSH). It stimulates melanin production in the skin through melanocortin receptor activation, providing photoprotective effects.",
              benefits: ["Stimulates natural melanin production in melanocytes", "Activates melanocortin 1 receptor (MC1R) for pigmentation", "Provides photoprotective effects against UV radiation", "Researched for erythropoietic protoporphyria (EPP) treatment", "Promotes gradual, natural-looking skin darkening", "May reduce sun sensitivity and UV-induced DNA damage", "Supports skin's natural defense mechanisms", "Linear structure provides predictable receptor binding"],
              molecularInfo: "13 amino acids | MW: 1646.85 g/mol",
              mechanism: "Binds MC1R receptor → Activates adenylyl cyclase → Increases cAMP → Stimulates tyrosinase → Promotes eumelanin synthesis",
            },
            {
              name: "Melanotan 2",
              description: "Melanotan 2 (MT-2) is a synthetic cyclic heptapeptide analog of alpha-melanocyte-stimulating hormone (α-MSH). It is a non-selective agonist of melanocortin receptors (MC1R, MC3R, MC4R, MC5R), researched for melanogenesis, appetite regulation, and various physiological effects.",
              benefits: ["Potent stimulation of melanin synthesis via MC1R activation", "Cyclic structure enhances receptor binding affinity and stability", "Activates multiple melanocortin receptor subtypes", "Researched for effects on appetite and energy homeostasis", "Studied for sexual function and libido enhancement", "Provides UV photoprotection through increased pigmentation", "May support metabolic function via MC3R/MC4R pathways", "More potent melanogenic activity compared to linear analogs"],
              molecularInfo: "7 amino acids (cyclic) | MW: 1024.18 g/mol",
              mechanism: "Cyclic structure enhances binding → Activates multiple MC receptors → Stimulates melanogenesis + CNS effects → Crosses blood-brain barrier",
            },
          ],
        },
        {
          name: "Hormonal & Fertility Peptides",
          icon: Pill,
          description: "These hormonal peptides support reproductive endocrinology research, gonadotropin studies, and fertility applications through FSH, LH, and related hormone modulation.",
          peptides: [
            {
              name: "HMG (Human Menopausal Gonadotropin)",
              description: "Human Menopausal Gonadotropin (HMG) is a hormonal preparation containing both follicle-stimulating hormone (FSH) and luteinizing hormone (LH) in a 1:1 ratio. It stimulates gonadal function and is extensively researched for fertility applications and hormonal studies.",
              benefits: ["Contains both FSH and LH for complete gonadotropin activity", "Stimulates follicular development and maturation", "Supports spermatogenesis in male fertility research", "Promotes steroidogenesis in gonadal tissue", "Researched for controlled ovarian hyperstimulation", "Mimics natural pituitary gonadotropin secretion", "Essential for reproductive endocrinology studies", "Supports Leydig cell testosterone production research"],
              molecularInfo: "Complex glycoprotein mixture | FSH: ~30,000 g/mol | LH: ~30,000 g/mol",
              mechanism: "FSH component → Follicular development | LH component → Ovulation/testosterone production → Complete gonadotropin activity",
            },
            {
              name: "HCG (Human Chorionic Gonadotropin)",
              description: "Human Chorionic Gonadotropin (HCG) is a glycoprotein hormone produced by the placenta during pregnancy. It shares structural similarity with luteinizing hormone (LH) and binds to the same receptor, making it valuable for research into gonadal function, fertility, and hormonal regulation.",
              benefits: ["Mimics LH action by binding to LH/CG receptors", "Stimulates Leydig cells to produce testosterone", "Supports corpus luteum function and progesterone production", "Researched for ovulation triggering in fertility studies", "Promotes testicular function and spermatogenesis", "Longer half-life than LH for sustained receptor activation", "Essential tool for reproductive endocrinology research", "Studied for hypogonadism and fertility protocols"],
              molecularInfo: "Glycoprotein | MW: ~36,700 g/mol | Heterodimer (α: 92 aa, β: 145 aa)",
              mechanism: "Binds LH/CG receptors → Activates cAMP pathway → Stimulates steroidogenesis → Supports gonadal function",
            },
          ],
        },
        {
          name: "Research & Behavioral Peptides",
          icon: TestTube,
          description: "These peptides are studied for their effects on melanocortin receptors and central nervous system pathways, enabling behavioral and neuroscience research.",
          peptides: [
            {
              name: "PT-141 (Bremelanotide)",
              description: "PT-141 (Bremelanotide) is a synthetic peptide analog of alpha-melanocyte-stimulating hormone, studied for its effects on melanocortin receptors in research settings. It works centrally through the nervous system rather than through vascular mechanisms.",
              benefits: ["Activates melanocortin receptor pathways", "Supports central nervous system research", "Enables behavioral and neuroscience studies", "Does not affect cardiovascular parameters like predecessors", "Provides direct CNS mechanism of action", "Useful for studying melanocortin system signaling"],
              molecularInfo: "7 amino acids (cyclic) | MW: 1025.17 g/mol",
              mechanism: "Activates MC3R and MC4R in hypothalamus → Works through CNS pathways → Independent of vascular system",
            },
          ],
        },
      ],
      mechanisms: {
        heading: "How Peptides Work",
        points: [
          {
            title: "Receptor Binding",
            description: "Peptides bind to specific cell surface receptors, triggering intracellular signaling cascades that lead to physiological responses.",
          },
          {
            title: "Gene Expression",
            description: "Many peptides influence gene expression, upregulating or downregulating specific genes involved in healing, metabolism, and cellular function.",
          },
          {
            title: "Hormone Modulation",
            description: "Certain peptides stimulate or inhibit hormone release from glands like the pituitary, affecting growth hormone, insulin, and other key hormones.",
          },
          {
            title: "Tissue Signaling",
            description: "Peptides act as signaling molecules between cells and tissues, coordinating complex processes like wound healing and immune responses.",
          },
        ],
      },
      safetyNote: "All peptides are intended for research and laboratory use only. They are not approved for human consumption or therapeutic use. Always consult qualified professionals and review current literature before conducting any research.",
    },
  },
  introduction: {
    title: "Introduction to Peptides",
    icon: BookOpen,
    content: [
      {
        heading: "What is a Peptide?",
        text: "A peptide is a biologically occurring chemical compound containing two or more amino acids connected to one another by peptide bonds. A peptide bond is a covalent bond formed between two amino acids when a carboxyl group (C-terminus) of one amino acid reacts with the amino group (N-terminus) of another amino acid in a condensation reaction.",
      },
      {
        heading: "Etymology",
        text: "The word 'peptide' comes from πέσσειν (péssein), the Greek word meaning 'to digest.' Peptides are an essential part of nature and biochemistry, with thousands occurring naturally in the human body. New peptides are continuously being discovered and synthesized in laboratories, holding great promise for health and pharmaceutical development.",
      },
      {
        heading: "Historical Milestones",
        text: "The first synthetic peptide was discovered in 1901 by Emil Fischer in collaboration with Ernest Fourneau. Oxytocin, the first polypeptide, was synthesized in 1953 by Vincent du Vigneaud, who later received the Nobel Prize for this achievement.",
      },
    ],
  },
  formation: {
    title: "Peptide Formation",
    icon: Atom,
    content: [
      {
        heading: "Natural Formation",
        text: "The body manufactures peptides organically through various mechanisms. Ribosomal peptides are produced from the translation of mRNA and often function as hormones and signaling molecules. Non-ribosomal peptides are produced by specific enzymes and frequently appear in plants, fungi, and single-celled organisms.",
      },
      {
        heading: "Synthetic Production",
        text: "Modern peptide synthesis can create virtually boundless numbers of peptides using techniques like liquid-phase peptide synthesis (LPPS) or solid-phase peptide synthesis (SPPS). While LPPS has some advantages, SPPS is the industry standard for peptide synthesis today.",
      },
      {
        heading: "Peptide Bonds",
        text: "Peptide bonds are CO-NH bonds that form amide molecules. When a carboxyl group reacts with an amino group, water is released (condensation reaction), creating the peptide bond that links amino acids together in a chain.",
      },
    ],
  },
  classification: {
    title: "Classification",
    icon: Dna,
    content: [
      {
        heading: "By Length",
        list: [
          { term: "Dipeptide", definition: "2 amino acids" },
          { term: "Tripeptide", definition: "3 amino acids" },
          { term: "Oligopeptide", definition: "Less than 10 amino acids" },
          { term: "Polypeptide", definition: "10+ amino acids" },
          { term: "Protein", definition: "40-50+ amino acids" },
        ],
      },
      {
        heading: "By Production Method",
        list: [
          { term: "Ribosomal Peptides", definition: "Produced from mRNA translation; function as hormones and signaling molecules" },
          { term: "Non-ribosomal Peptides", definition: "Produced by specific enzymes; often cyclic structures" },
          { term: "Milk Peptides", definition: "Formed from milk proteins through enzymatic breakdown" },
          { term: "Peptide Fragments", definition: "Products of enzymatic degradation" },
        ],
      },
    ],
  },
  terminology: {
    title: "Key Terminology",
    icon: GraduationCap,
    content: [
      { term: "Amino Acids", definition: "The building blocks of peptides; molecules containing both amine and carboxyl functional groups. Alpha-amino acids are used to construct peptides." },
      { term: "Cyclic Peptides", definition: "Peptides where the amino acid sequence forms a ring structure instead of a straight chain (e.g., Melanotan-2, PT-141)." },
      { term: "Peptide Sequence", definition: "The specific order in which amino acid residues are connected by peptide bonds." },
      { term: "Peptide Mapping", definition: "A process to validate or discover amino acid sequences by breaking peptides with enzymes and examining resulting patterns." },
      { term: "Peptide Mimetics", definition: "Molecules that biologically mimic active ligands of hormones, enzymes, or other biomolecules." },
      { term: "Peptide Library", definition: "A collection of peptides containing systematic combinations of amino acids, used in biochemical and pharmaceutical research." },
    ],
  },
  purity: {
    title: "Purity & Testing",
    icon: FlaskConical,
    content: [
      {
        heading: "Achieving High Purity",
        text: "At Amino Fuel Labs, we provide peptides exceeding 99% purity. Using state-of-the-art solution and solid-phase peptide synthetic technology, we offer the finest quality peptides fit for any research application.",
      },
      {
        heading: "HPLC Analysis",
        text: "High-Performance Liquid Chromatography (HPLC) is the gold standard for peptide purity verification. It separates compounds based on their interaction with a stationary phase, providing accurate purity percentages.",
      },
      {
        heading: "Mass Spectrometry",
        text: "Mass Spectrometry (MS) confirms molecular identity by measuring the mass-to-charge ratio of ions. Combined with HPLC, it provides comprehensive quality verification.",
      },
      {
        heading: "Quality Standards",
        list: [
          "Third-party independent laboratory testing",
          "Certificate of Analysis (COA) per batch",
          "Endotoxin level verification",
          "Sterility and appearance testing",
          "Full documentation and traceability",
        ],
      },
    ],
  },
  research: {
    title: "Research Areas",
    icon: Beaker,
    content: [
      {
        heading: "Therapeutic Research",
        areas: [
          { name: "Tissue Repair", description: "Peptides like BPC-157 and TB-500 studied for wound healing and tissue regeneration" },
          { name: "Metabolic Research", description: "GLP-1 agonists and growth hormone secretagogues for metabolic studies" },
          { name: "Skin & Anti-Aging", description: "Copper peptides (GHK-Cu) for collagen synthesis and skin health research" },
          { name: "Neuroprotection", description: "Peptides studied for cognitive function and neural protection" },
        ],
      },
      {
        heading: "Ongoing Studies",
        text: "Research continues to explore peptide applications in areas including immune modulation, cardiovascular health, gastrointestinal protection, and longevity science. The field holds tremendous promise for future therapeutic developments.",
      },
    ],
  },
};

export const PeptideInfo = forwardRef<HTMLElement>(function PeptideInfo(_, ref) {
  return (
    <section ref={ref} className="py-24 relative text-white">
      <div className="container mx-auto px-4">
        <div className="text-center mb-16 animate-fade-in">
          <div className="flex items-center justify-center gap-3 mb-4">
            <BookOpen className="w-10 h-10 text-neon-lime" />
            <h2 className="font-display text-5xl md:text-7xl">
              <span className="text-white text-3d">PEPTIDE </span>
              <span className="text-white text-3d">INFORMATION</span>
            </h2>
          </div>
          <p className="text-white text-lg max-w-2xl mx-auto">
            Learn about peptides, their formation, classification, and applications in research
          </p>
        </div>

        {/* Disclaimer Banner */}
        <div className="bg-muted/50 border border-border rounded-xl p-4 mb-8 flex items-start gap-3 animate-fade-in afl-fade-100">
          <Info className="w-5 h-5 text-neon-cyan shrink-0 mt-0.5" />
          <p className="text-sm text-white">
            <strong className="text-white">Educational Purpose:</strong> All articles and product information 
            are for informational and educational purposes only. Products are for in-vitro studies only.
          </p>
        </div>

        {/* Tabs */}
        <Tabs defaultValue="learnMore" className="w-full">
          <h2 className="font-display text-2xl md:text-3xl text-center text-neon-lime mb-6">
            Research Categories
          </h2>
          <TabsList className="flex flex-wrap justify-center gap-2 bg-transparent h-auto mb-8">
            {Object.entries(peptideInfo).map(([key, section]) => {
              const Icon = section.icon;
              return (
                <TabsTrigger
                  key={key}
                  value={key}
                  className="px-4 py-2 rounded-full border border-border data-[state=active]:bg-neon-lime data-[state=active]:text-background data-[state=active]:border-neon-lime transition-all flex items-center gap-2"
                >
                  <Icon className="w-4 h-4" />
                  {section.title}
                </TabsTrigger>
              );
            })}
          </TabsList>

          {/* Learn More Tab */}
          <TabsContent value="learnMore">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="space-y-8"
            >
              {/* What Are Peptides */}
              <div className="grid md:grid-cols-2 gap-6">
                <div className="bg-card border border-border rounded-xl p-6 md:p-8">
                  <h3 className="font-display text-3xl text-neon-lime mb-6">
                    {peptideInfo.learnMore.content.whatArePeptides.heading}
                  </h3>
                  <div className="space-y-6">
                    {peptideInfo.learnMore.content.whatArePeptides.sections.map((section, index) => (
                      <div key={index}>
                        <h4 className="font-semibold text-white text-lg mb-2 flex items-center gap-2">
                          <ArrowRight className="w-4 h-4 text-neon-cyan" />
                          {section.title}
                        </h4>
                        <p className="text-white leading-relaxed text-sm pl-6">{section.text}</p>
                      </div>
                    ))}
                  </div>
                </div>
                <div className="bg-muted/20 rounded-lg p-5 border border-neon-lime/20">
                  <h4 className="font-semibold text-white mb-4 flex items-center gap-2">
                    <CheckCircle2 className="w-5 h-5 text-neon-lime" />
                    Key Facts About Peptides
                  </h4>
                  <ul className="space-y-2">
                    {peptideInfo.learnMore.content.whatArePeptides.keyFacts.map((fact, index) => (
                      <li key={index} className="flex items-start gap-3 text-sm text-white">
                        <ArrowRight className="w-4 h-4 text-neon-cyan shrink-0 mt-0.5" />
                        {fact}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* Overview */}
              <div className="bg-card border border-border rounded-xl p-6 md:p-8">
                <h3 className="font-display text-3xl text-neon-lime mb-4">
                  {peptideInfo.learnMore.content.overview.heading}
                </h3>
                <p className="text-white leading-relaxed text-lg">
                  {peptideInfo.learnMore.content.overview.text}
                </p>
              </div>

              {/* Peptide Categories */}
              {peptideInfo.learnMore.content.categories.map((category, catIndex) => {
                const CategoryIcon = category.icon;
                return (
                  <div key={catIndex} className="bg-card border border-border rounded-xl p-6 md:p-8">
                    <div className="flex items-center gap-3 mb-4">
                      <CategoryIcon className="w-8 h-8 text-neon-cyan" />
                      <h3 className="font-display text-2xl text-white">{category.name}</h3>
                    </div>
                    {category.description && (
                      <p className="text-white leading-relaxed mb-6 pl-11">
                        {category.description}
                      </p>
                    )}
                    <div className="grid gap-6">
                      {category.peptides.map((peptide, pepIndex) => (
                        <div key={pepIndex} className="bg-muted/30 rounded-lg p-5 border border-border hover:border-neon-magenta/50 transition-colors">
                          <div className="flex flex-wrap items-center gap-3 mb-3">
                            <h4 className="font-semibold text-neon-magenta text-xl">{peptide.name}</h4>
                            {peptide.molecularInfo && (
                              <span className="px-2 py-0.5 bg-muted text-[10px] font-mono text-white rounded-sm border border-border">
                                {peptide.molecularInfo}
                              </span>
                            )}
                          </div>
                          <p className="text-white leading-relaxed mb-4">{peptide.description}</p>
                          
                          {peptide.mechanism && (
                            <div className="bg-background/50 rounded-lg p-3 mb-4 border border-neon-cyan/20">
                              <p className="text-xs text-neon-cyan font-semibold mb-1">Mechanism of Action:</p>
                              <p className="text-xs text-white">{peptide.mechanism}</p>
                            </div>
                          )}
                          
                          <div className="flex flex-wrap gap-2">
                            {peptide.benefits.map((benefit, benIndex) => (
                              <span 
                                key={benIndex}
                                className="px-2 py-0.5 bg-neon-lime/10 text-neon-lime text-xs rounded-full border border-neon-lime/20"
                              >
                                {benefit}
                              </span>
                            ))}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })}

              {/* How Peptides Work */}
              <div className="bg-card border border-border rounded-xl p-6 md:p-8">
                <h3 className="font-display text-3xl text-neon-lime mb-6">
                  {peptideInfo.learnMore.content.mechanisms.heading}
                </h3>
                <div className="grid md:grid-cols-2 gap-4">
                  {peptideInfo.learnMore.content.mechanisms.points.map((point, index) => (
                    <div key={index} className="bg-muted/30 rounded-lg p-4 border border-border">
                      <h4 className="font-semibold text-neon-cyan mb-2">{point.title}</h4>
                      <p className="text-white text-sm">{point.description}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Safety Note */}
              <div className="bg-muted/50 border border-neon-magenta/30 rounded-xl p-4 flex items-start gap-3">
                <Info className="w-5 h-5 text-neon-magenta shrink-0 mt-0.5" />
                <p className="text-sm text-white">
                  <strong className="text-white">Research Use Only:</strong> {peptideInfo.learnMore.content.safetyNote}
                </p>
              </div>
            </motion.div>
          </TabsContent>

          {/* Introduction Tab */}
          <TabsContent value="introduction">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-card border border-border rounded-xl p-6 md:p-8"
            >
              <h3 className="font-display text-3xl text-neon-lime mb-6">
                {peptideInfo.introduction.title}
              </h3>
              <div className="space-y-8">
                {peptideInfo.introduction.content.map((item, index) => (
                  <div key={index}>
                    <h4 className="font-semibold text-white text-xl mb-3 flex items-center gap-2">
                      <ArrowRight className="w-5 h-5 text-neon-cyan" />
                      {item.heading}
                    </h4>
                    <p className="text-white leading-relaxed pl-7">{item.text}</p>
                  </div>
                ))}
              </div>
            </motion.div>
          </TabsContent>

          {/* Formation Tab */}
          <TabsContent value="formation">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-card border border-border rounded-xl p-6 md:p-8"
            >
              <h3 className="font-display text-3xl text-neon-lime mb-6">
                {peptideInfo.formation.title}
              </h3>
              <div className="grid md:grid-cols-3 gap-6">
                {peptideInfo.formation.content.map((item, index) => (
                  <div key={index} className="bg-muted/30 rounded-lg p-5 border border-border">
                    <h4 className="font-semibold text-white text-lg mb-3">{item.heading}</h4>
                    <p className="text-white text-sm leading-relaxed">{item.text}</p>
                  </div>
                ))}
              </div>
            </motion.div>
          </TabsContent>

          {/* Classification Tab */}
          <TabsContent value="classification">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-card border border-border rounded-xl p-6 md:p-8"
            >
              <h3 className="font-display text-3xl text-neon-lime mb-6">
                {peptideInfo.classification.title}
              </h3>
              <div className="grid md:grid-cols-2 gap-8">
                {peptideInfo.classification.content.map((section, index) => (
                  <div key={index}>
                    <h4 className="font-semibold text-white text-xl mb-4">{section.heading}</h4>
                    <div className="space-y-3">
                      {section.list?.map((item, i) => (
                        <div key={i} className="flex items-start gap-3 bg-muted/30 rounded-lg p-3 border border-border">
                          <span className="text-neon-cyan font-semibold min-w-[120px]">{item.term}</span>
                          <span className="text-white text-sm">{item.definition}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>
          </TabsContent>

          {/* Terminology Tab */}
          <TabsContent value="terminology">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-card border border-border rounded-xl p-6 md:p-8"
            >
              <h3 className="font-display text-3xl text-neon-lime mb-6">
                {peptideInfo.terminology.title}
              </h3>
              <div className="grid md:grid-cols-2 gap-4">
                {peptideInfo.terminology.content.map((item, index) => (
                  <div key={index} className="bg-muted/30 rounded-lg p-4 border border-border">
                    <h4 className="font-semibold text-neon-cyan mb-2">{item.term}</h4>
                    <p className="text-white text-sm">{item.definition}</p>
                  </div>
                ))}
              </div>
            </motion.div>
          </TabsContent>

          {/* Purity Tab */}
          <TabsContent value="purity">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-card border border-border rounded-xl p-6 md:p-8"
            >
              <h3 className="font-display text-3xl text-neon-lime mb-6">
                {peptideInfo.purity.title}
              </h3>
              <div className="grid md:grid-cols-2 gap-8">
                <div className="space-y-6">
                  {peptideInfo.purity.content.slice(0, 3).map((item, index) => (
                    <div key={index}>
                      <h4 className="font-semibold text-white text-lg mb-2">{item.heading}</h4>
                      <p className="text-white text-sm leading-relaxed">{item.text}</p>
                    </div>
                  ))}
                </div>
                <div className="bg-muted/30 rounded-lg p-5 border border-neon-cyan/30">
                  <h4 className="font-semibold text-white text-lg mb-4">
                    {peptideInfo.purity.content[3].heading}
                  </h4>
                  <ul className="space-y-3">
                    {peptideInfo.purity.content[3].list?.map((item, i) => (
                      <li key={i} className="flex items-center gap-3 text-sm">
                        <CheckCircle2 className="w-5 h-5 text-neon-lime shrink-0" />
                        <span className="text-white">{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </motion.div>
          </TabsContent>

          {/* Research Tab */}
          <TabsContent value="research">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-card border border-border rounded-xl p-6 md:p-8"
            >
              <h3 className="font-display text-3xl text-neon-lime mb-6">
                {peptideInfo.research.title}
              </h3>
              <div className="space-y-8">
                <div>
                  <h4 className="font-semibold text-white text-xl mb-4">
                    {peptideInfo.research.content[0].heading}
                  </h4>
                  <div className="grid md:grid-cols-2 gap-4">
                    {peptideInfo.research.content[0].areas?.map((area, i) => (
                      <div key={i} className="bg-muted/30 rounded-lg p-4 border border-border hover:border-neon-magenta/50 transition-colors">
                        <h5 className="font-semibold text-neon-magenta mb-1">{area.name}</h5>
                        <p className="text-white text-sm">{area.description}</p>
                      </div>
                    ))}
                  </div>
                </div>
                <div className="bg-muted/20 rounded-lg p-5 border border-border">
                  <h4 className="font-semibold text-white text-lg mb-2">
                    {peptideInfo.research.content[1].heading}
                  </h4>
                  <p className="text-white leading-relaxed">
                    {peptideInfo.research.content[1].text}
                  </p>
                </div>
              </div>
            </motion.div>
          </TabsContent>
        </Tabs>
      </div>
    </section>
  );
});
