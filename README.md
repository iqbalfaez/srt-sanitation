# Kitchen Inspector: SRT Sanitation Mission

Interactive multimedia web game built for **MBC10103 Information Technology and Multimedia Application (UTHM)**, aligned with **KSSM Home Science (Sains Rumah Tangga) Form 5, Chapter 2: Sanitation in Food Preparation and Storage** (Subtopics 2.1, 2.2 & 2.3) and Malaysia's **Food Hygiene Regulations 2009**.

## Key Features
- **Prototype-Faithful UI & Assets:** Persistent deep-navy top navigation bar (`Menu`, `Handbook`, `Glossary`, `Help`, `Exit`), 4-expression Inspector Mascot, 6 flat-vector Food Handler illustrations, and 4 prototype `.wav` sound effects.
- **3 Inspection Levels (20 Checkpoints):**
  - **Level 1 — Food Handler Checkpoint (Subtopic 2.2):** Audit 6 staff members' attire, jewellery, wounds, SLPM training certificate, and Typhoid vaccination cards with focused A/B/C violation selection.
  - **Level 2 — Commercial Kitchen Audit (Subtopics 2.1 & 2.2):** Interactive 4-zone floor plan with live color-coded pins (`Unvisited`, `Skipped`, `Correct`, `Wrong`) opening dedicated single-screen checkpoints.
  - **Level 3 — Cold Chain & Storage Audit (Subtopic 2.3):** Chiller, Deep Freezer, and Dry Store overview leading to single-item audits with a **visual shelf cutaway diagram** and **Temperature Danger Zone (5°C–60°C) gauge**.
- **Multimedia & UDL Enhancements:**
  - Toggleable **Web Speech API voice narration** (Read Aloud) with speed controls.
  - **Searchable English–Bahasa Melayu Glossary** (20 terms) + inline dotted tooltip definitions inside questions.
  - Honest **automatic first-try grading (Grade A/B/C)** while allowing **`Try again`** recovery and **`Retry Mistakes Only`** revision mode.
  - **Skip Safety Guard** and **Save & Resume** browser persistence.
  - Auto-filled **A4 Landscape Printable Young Inspector Certificate**.

## Local Development

```bash
npm install
npm run dev
```

## Verification

```bash
npm run typecheck
npm test
npm run build
```

> **Academic Disclaimer:** This is an educational student project for MBC10103 (UTHM) and is not officially affiliated with the Ministry of Health Malaysia (KKM).
