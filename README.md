# DoseGuard — Polypharmacy Interaction Detector & Safe Daily Schedule Optimizer

> **GenHacks 2026** · *Healthcare & Environmental Track*

**Live App:** https://2389400626lh-ops.github.io/doseguard/  
**Repository:** https://github.com/2389400626lh-ops/doseguard

## 1. The Problem
Over 40% of older adults take five or more medications daily (polypharmacy). Hidden **drug-drug interactions (DDIs)**, **therapeutic duplications** (e.g., overlapping OTC NSAIDs), **food/alcohol/organ triggers**, and **absorption timing traps** (such as taking levothyroxine or ciprofloxacin alongside calcium/iron) cause millions of preventable emergency visits each year. Existing drug checkers only list walls of text—they rarely help patients or caregivers translate those warnings into a safe, conflict-free 24-hour pill routine.

## 2. What DoseGuard Does
- **20-Medication Offline Clinical Formulary**: Search by generic name, brand name (e.g., *Advil*, *Synthroid*, *Lipitor*), or drug class, or load 4 realistic high-risk clinical presets in one click.
- **Live SVG Interaction Network Graph**: Visualizes every pairwise Major (red), Moderate (amber dashed), and Minor (blue) interaction edge across the active regimen.
- **3-Layer Safety Engine**:
  1. **Pairwise DDI Matrix** with pharmacological mechanism and actionable pharmacist next steps.
  2. **Therapeutic Duplication Detector** (e.g., dual NSAID gastro-bleeding alerts).
  3. **Patient & Lifestyle Context Guard** (Alcohol, Grapefruit CYP3A4, Reduced Renal eGFR, and AGS Beers Criteria® 65+ alerts).
- **Conflict-Free 24-Hour Schedule Optimizer**: Constraint-based scheduler that automatically isolates empty-stomach medications (`06:30 Fasted`), enforces ≥4-hour mineral separation between thyroid/fluoroquinolone agents and calcium/iron, and splits competing calcium/iron doses across Lunch and Dinner.
- **Caregiver Pill-Card & Zero-PII Privacy**: Exports a printable Markdown/JSON Caregiver Brief locally in the browser—zero accounts, zero patient data uploaded.

## 3. Run & Test Locally
```bash
npm test        # Runs automated Node.js unit test suite (tests/safety-engine.test.mjs)
npm run serve   # Serves docs/ locally on http://localhost:4174
```

## 4. Tools, Libraries & AI Disclosure
- Built with zero-dependency ES Modules (`HTML5`, modern `CSS` with `light-dark()` theming and accessible `<dialog>`/`<details>` primitives, vanilla `JavaScript`, dynamic `SVG`, and Node.js built-in test runner).
- **AI Disclosure:** In accordance with GenHacks rules, AI coding assistants were used to accelerate UI scaffolding, test drafting, and documentation, while clinical scenario curation, scheduling constraints, and end-to-end verification were directed and validated by the author.

## License
MIT © 2026 Hao Li
