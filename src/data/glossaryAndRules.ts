import type { GlossaryEntry } from '../types/game';

/**
 * Exact 20 English <-> Bahasa Melayu Glossary entries from PPTX Slide 5,
 * enriched with subtopic categories and short definitions for UDL search & tooltips.
 */
export const GLOSSARY_ENTRIES: GlossaryEntry[] = [
  {
    english: 'Approve to enter the kitchen',
    malay: 'LULUS MASUK DAPUR',
    category: 'UI',
    definition: 'Clear a compliant food handler to begin work in the kitchen.',
  },
  {
    english: 'Reject / quarantine',
    malay: 'TOLAK / KUARANTIN',
    category: 'UI',
    definition: 'Bar a non-compliant food handler from entering until violations are resolved.',
  },
  {
    english: 'Safe to store',
    malay: 'SELAMAT DISIMPAN',
    category: 'UI',
    definition: 'Keep food in storage because temperature, packaging, placement, and FIFO are safe.',
  },
  {
    english: 'Seize / spoiled',
    malay: 'SITA / ROSAK',
    category: 'UI',
    definition: 'Remove and discard unsafe, expired, damaged, or contaminated food.',
  },
  {
    english: 'Food handler',
    malay: 'Pengendali makanan',
    category: '2.2',
    definition: 'Any person directly involved in preparing, cooking, packing, or serving food.',
  },
  {
    english: 'Head cover (hairnet)',
    malay: 'Penutup kepala',
    category: '2.2',
    definition: 'Clean hairnet or cap required under Regulation 32 to stop hair falling into food.',
  },
  {
    english: 'Waterproof plaster',
    malay: 'Plaster kalis air',
    category: '2.2',
    definition: 'Brightly coloured (usually blue) waterproof bandage worn under a clean glove over minor cuts.',
  },
  {
    english: 'Typhoid vaccine',
    malay: 'Suntikan Tifoid',
    category: '2.2',
    definition: 'Mandatory vaccination renewed every 3 years (Regulation 31) to prevent Salmonella Typhi spread.',
  },
  {
    english: 'Food Handler Training Cert. (SLPM)',
    malay: 'Sijil Latihan Pengendali Makanan',
    category: '2.2',
    definition: 'Mandatory Ministry of Health (KKM) food hygiene training certificate (Regulation 30).',
  },
  {
    english: 'Grease trap',
    malay: 'Perangkap gris',
    category: '2.1',
    definition: 'Under-sink unit that captures cooking fats and oil; must be cleaned regularly to stop pests and blockages.',
  },
  {
    english: 'Exhaust hood',
    malay: 'Hud penyedut asap',
    category: '2.1',
    definition: 'Ventilation canopy above stoves that removes smoke and grease; must stay clean to prevent drips and fire.',
  },
  {
    english: 'Cross-contamination',
    malay: 'Pencemaran silang',
    category: '2.1',
    definition: 'Transfer of harmful bacteria from raw food, dirty hands, or utensils onto ready-to-eat food.',
  },
  {
    english: 'Chiller / Freezer',
    malay: 'Peti sejuk / Peti sejuk beku',
    category: '2.3',
    definition: 'Cold storage units kept at 0°C–4°C (chiller) and −18°C or colder (deep freezer).',
  },
  {
    english: 'Dry store',
    malay: 'Stor kering',
    category: '2.3',
    definition: 'Cool, dry, ventilated storage room (10°C–21°C) with food kept at least 15 cm off the floor.',
  },
  {
    english: 'Danger zone',
    malay: 'Zon suhu bahaya',
    category: '2.3',
    definition: 'Temperature range from 5°C to 60°C where food-poisoning bacteria multiply rapidly.',
  },
  {
    english: 'First In, First Out (FIFO)',
    malay: 'Masuk dahulu, keluar dahulu',
    category: '2.3',
    definition: 'Stock rotation rule ensuring older food batches are placed in front and used before newer stock.',
  },
  {
    english: "Inspector's Handbook",
    malay: 'Buku Panduan Sanitasi KKM',
    category: 'UI',
    definition: 'Quick reference guide to KKM Food Hygiene Regulations 2009 and SRT Chapter 2 rules.',
  },
  {
    english: 'Timed mission / Practice',
    malay: 'Misi Bermasa / Mod Latihan',
    category: 'UI',
    definition: 'Choose a 120-second per level timed audit with time bonuses or untimed practice mode.',
  },
  {
    english: 'Young Inspector Certificate',
    malay: 'Sijil Inspektor Muda',
    category: 'UI',
    definition: 'Printable completion certificate displaying your official inspection grade (A, B, or C).',
  },
  {
    english: 'Inspection report',
    malay: 'Laporan Audit',
    category: 'UI',
    definition: 'Final summary of your first-try accuracy, subtopic mastery (2.1, 2.2, 2.3), and mistake checklist.',
  },
];

/**
 * Inline tooltip dictionary used by <GlossaryText /> inside questions & feedback
 */
export interface InlineGlossaryTerm {
  pattern: string;
  term: string;
  malay: string;
  meaning: string;
}

export const INLINE_GLOSSARY_TERMS: InlineGlossaryTerm[] = [
  {
    pattern: 'SLPM',
    term: 'SLPM',
    malay: 'Sijil Latihan Pengendali Makanan',
    meaning: 'Mandatory KKM Food Handler Training Certificate required under Regulation 30.',
  },
  {
    pattern: 'Typhoid',
    term: 'Typhoid vaccine',
    malay: 'Suntikan Tifoid',
    meaning: 'Mandatory food-handler vaccination renewed every 3 years (Regulation 31) against Salmonella Typhi.',
  },
  {
    pattern: 'FIFO',
    term: 'FIFO (First In, First Out)',
    malay: 'Masuk dahulu, keluar dahulu',
    meaning: 'Stock rotation method: always place older batches in front so they are used before newer stock.',
  },
  {
    pattern: 'Clostridium botulinum',
    term: 'Clostridium botulinum',
    malay: 'Bakteria Clostridium botulinum',
    meaning: 'Deadly anaerobic bacterium linked to dented, swollen, or rusted food cans.',
  },
  {
    pattern: 'Staphylococcus aureus',
    term: 'Staphylococcus aureus',
    malay: 'Bakteria Staphylococcus aureus',
    meaning: 'Bacteria found on skin and open wounds that can produce heat-resistant toxins in food.',
  },
  {
    pattern: 'Salmonella',
    term: 'Salmonella',
    malay: 'Bakteria Salmonella',
    meaning: 'Common food-poisoning pathogen found in raw poultry juices and unhygienic handling.',
  },
  {
    pattern: 'Cross-contamination',
    term: 'Cross-contamination',
    malay: 'Pencemaran silang',
    meaning: 'Spread of pathogens from raw ingredients or dirty surfaces onto cooked, ready-to-eat food.',
  },
  {
    pattern: 'cross-contamination',
    term: 'Cross-contamination',
    malay: 'Pencemaran silang',
    meaning: 'Spread of pathogens from raw ingredients or dirty surfaces onto cooked, ready-to-eat food.',
  },
  {
    pattern: 'grease trap',
    term: 'Grease trap',
    malay: 'Perangkap gris',
    meaning: 'Drainage trap capturing kitchen fats and oil; must be cleaned regularly to deter pests.',
  },
  {
    pattern: 'exhaust hood',
    term: 'Exhaust hood',
    malay: 'Hud penyedut asap',
    meaning: 'Stove ventilation hood that must be degreased regularly to prevent dripping oil and fires.',
  },
  {
    pattern: 'two-spoon method',
    term: 'Two-spoon method',
    malay: 'Kaedah dua sudu',
    meaning: 'Ladle a small portion onto a separate clean tasting spoon, then wash it — never dip back into the pot.',
  },
  {
    pattern: 'danger zone',
    term: 'Temperature Danger Zone (5°C–60°C)',
    malay: 'Zon suhu bahaya',
    meaning: 'Temperature band between 5°C and 60°C where bacteria multiply rapidly.',
  },
];

export const LEVEL_COMPLETE_RULES: Record<1 | 2 | 3, string[]> = {
  1: [
    'Valid typhoid vaccine (renewed every 3 years) and SLPM course (Regulations 30 & 31).',
    'Clean light-coloured apron, head cover (hairnet), and closed non-slip shoes (Regulation 32).',
    'No jewellery; cover minor wounds with a bright waterproof plaster and clean glove (Regulation 33).',
  ],
  2: [
    'Clean the grease trap regularly and keep a dedicated handwash sink with liquid soap and paper towels.',
    'Keep raw meat and cooked food apart; discard cracked wooden boards and use colour-coded boards.',
    'Taste food with the two-spoon method; use covered, foot-pedal, plastic-lined waste bins.',
  ],
  3: [
    'Safe temperatures: Chiller 0°C to 4°C, Deep freezer −18°C or colder, Dry store 10°C to 21°C (Danger Zone: 5°C–60°C).',
    'Store cooked & ready-to-eat food above sealed raw meat; keep dry goods at least 15 cm off the floor.',
    'Seize dented or rusty cans (Clostridium botulinum risk) and rotate stock using FIFO (First In, First Out).',
  ],
};
