import test from 'node:test';
import assert from 'node:assert/strict';
import { CLINICAL_PRESETS } from '../docs/js/formulary.mjs';
import {
  searchMedications,
  analyzeRegimen,
  buildCaregiverBrief
} from '../docs/js/safety-engine.mjs';

test('searchMedications matches generic name, brand name, and drug class', () => {
  assert.ok(searchMedications('Synthroid').some((m) => m.id === 'levothyroxine'));
  assert.ok(searchMedications('Advil').some((m) => m.id === 'ibuprofen'));
  assert.ok(searchMedications('Statin').some((m) => m.id === 'atorvastatin'));
});

test('analyzeRegimen detects major warfarin+ibuprofen and lisinopril+spironolactone risks', () => {
  const preset = CLINICAL_PRESETS.find((p) => p.id === 'cardio-bleed');
  const res = analyzeRegimen(preset.medIds, preset.context);
  assert.equal(res.riskTier, 'high');
  assert.ok(res.counts.major >= 2, 'Should flag at least 2 major DDIs');
  assert.ok(res.interactions.some((i) => i.title.includes('Bleeding')));
  assert.ok(res.interactions.some((i) => i.title.includes('Hyperkalemia')));
  assert.ok(res.contextAlerts.some((a) => a.type === 'alcohol'));
  assert.ok(res.contextAlerts.some((a) => a.type === 'renal'));
  assert.ok(res.contextAlerts.some((a) => a.type === 'beers'));
});

test('schedule optimizer separates levothyroxine from calcium/iron by >= 4 hours and splits calcium vs iron', () => {
  const preset = CLINICAL_PRESETS.find((p) => p.id === 'thyroid-timing');
  const res = analyzeRegimen(preset.medIds, preset.context);

  const slotOf = (medId) =>
    res.schedule.slots.find((s) => s.items.some((item) => item.med.id === medId));

  const levoSlot = slotOf('levothyroxine');
  const ironSlot = slotOf('iron');
  const calciumSlot = slotOf('calcium');

  assert.equal(levoSlot.id, 'fasted');
  assert.equal(ironSlot.id, 'lunch');
  assert.equal(calciumSlot.id, 'dinner');
  assert.ok(ironSlot.hour - levoSlot.hour >= 4, 'Iron must be >=4h after Levothyroxine');
  assert.ok(res.schedule.appliedRules.length >= 2);
});

test('analyzeRegimen detects NSAID duplication and CYP2C19 clopidogrel+omeprazole block', () => {
  const res = analyzeRegimen(['clopidogrel', 'omeprazole', 'ibuprofen', 'aspirin'], { grapefruit: true });
  assert.ok(res.interactions.some((i) => i.title.includes('CYP2C19')));
  assert.equal(res.duplications.length, 1);
  assert.ok(res.contextAlerts.some((a) => a.type === 'grapefruit'));
});

test('buildCaregiverBrief generates structured Markdown brief with privacy notice and schedule', () => {
  const res = analyzeRegimen(['warfarin', 'ibuprofen'], { alcohol: true });
  const md = buildCaregiverBrief(res, { alcohol: true }, '2026-12-15T00:00:00Z');
  assert.match(md, /DoseGuard — Medication Safety & Daily Schedule Brief/);
  assert.match(md, /Zero patient data was uploaded/);
  assert.match(md, /Severe GI Bleeding/);
  assert.match(md, /Conflict-Free 24-Hour Schedule/);
});
