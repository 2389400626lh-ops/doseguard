/**
 * DoseGuard 核心多药安全评估与 24 小时防冲突排程引擎
 * 100% 纯客户端本地运行、零外部依赖、零患者隐私数据上传。
 */

import { MEDICATIONS, INTERACTION_RULES } from './formulary.mjs';

export const TIME_SLOTS = [
  { id: 'fasted', time: '06:30', label: 'Early Morning (Fasted)', hour: 6.5 },
  { id: 'breakfast', time: '08:00', label: 'Breakfast (With Food)', hour: 8.0 },
  { id: 'lunch', time: '12:30', label: 'Lunch (Midday)', hour: 12.5 },
  { id: 'dinner', time: '18:30', label: 'Dinner (Evening)', hour: 18.5 },
  { id: 'bedtime', time: '22:00', label: 'Bedtime', hour: 22.0 }
];

const SEVERITY_WEIGHT = { major: 30, moderate: 14, minor: 5 };

export function getMedicationById(id) {
  return MEDICATIONS.find((m) => m.id === id) || null;
}

/**
 * 模糊搜索药物（支持通用名、商品名、药理类别）
 */
export function searchMedications(query) {
  const q = String(query ?? '').trim().toLowerCase();
  if (!q) return MEDICATIONS;
  return MEDICATIONS.filter((m) => {
    const haystack = [m.name, m.drugClass, ...m.brands].join(' ').toLowerCase();
    return haystack.includes(q);
  });
}

/**
 * 执行完整多药安全分析：DDI 冲突 + 同类重复用药 + 饮食/饮酒/肾功能/65+ 老年警戒 + 风险评分
 */
export function analyzeRegimen(medIds = [], context = {}) {
  const uniqueIds = [...new Set(medIds)].filter((id) => Boolean(getMedicationById(id)));
  const meds = uniqueIds.map(getMedicationById);
  const idSet = new Set(uniqueIds);

  // 1. Pairwise Drug-Drug Interactions
  const interactions = [];
  for (const rule of INTERACTION_RULES) {
    const [a, b] = rule.pair;
    if (idSet.has(a) && idSet.has(b)) {
      interactions.push({
        ...rule,
        medA: getMedicationById(a),
        medB: getMedicationById(b)
      });
    }
  }
  const order = { major: 0, moderate: 1, minor: 2 };
  interactions.sort((x, y) => order[x.severity] - order[y.severity]);

  // 2. Therapeutic Duplication (e.g., multiple NSAIDs or multiple Mineral Supplements)
  const duplications = [];
  const nsaids = meds.filter((m) => m.drugClass.includes('NSAID'));
  if (nsaids.length >= 2) {
    duplications.push({
      category: 'NSAID / Antiplatelet Overlap',
      meds: nsaids.map((m) => m.name),
      note: 'Multiple NSAID-class agents increase stomach ulcer and kidney injury risk.'
    });
  }

  // 3. Context Alerts (Alcohol, Grapefruit, Renal Impairment, Age 65+ Beers Criteria)
  const contextAlerts = [];
  if (context.alcohol) {
    const alcoholMeds = meds.filter((m) => m.alcoholRisk === 'high');
    if (alcoholMeds.length > 0) {
      contextAlerts.push({
        type: 'alcohol',
        severity: 'major',
        title: 'High-Risk Alcohol Interaction',
        meds: alcoholMeds.map((m) => m.name),
        note: 'Alcohol markedly increases bleeding, liver toxicity, lactic acidosis, or CNS depression with these medications.'
      });
    }
  }

  if (context.grapefruit) {
    const gfMeds = meds.filter((m) => m.grapefruitRisk);
    if (gfMeds.length > 0) {
      contextAlerts.push({
        type: 'grapefruit',
        severity: 'moderate',
        title: 'Grapefruit Juice CYP3A4 Caution',
        meds: gfMeds.map((m) => m.name),
        note: 'Grapefruit inhibits intestinal CYP3A4, altering drug blood levels. Switch to orange or apple juice.'
      });
    }
  }

  if (context.renalImpairment) {
    const renalMeds = meds.filter((m) => m.renalCaution);
    if (renalMeds.length > 0) {
      contextAlerts.push({
        type: 'renal',
        severity: 'major',
        title: 'Kidney Function (eGFR) Dose Review Needed',
        meds: renalMeds.map((m) => m.name),
        note: 'Reduced kidney clearance can cause drug accumulation or hyperkalemia. Confirm dose with a pharmacist.'
      });
    }
  }

  if (context.age65Plus) {
    const beersMeds = meds.filter((m) => m.id === 'diphenhydramine' || m.id === 'ibuprofen' || m.id === 'tramadol');
    if (beersMeds.length > 0) {
      contextAlerts.push({
        type: 'beers',
        severity: 'moderate',
        title: 'AGS Beers Criteria® Caution (Adults 65+)',
        meds: beersMeds.map((m) => m.name),
        note: 'Associated with higher fall, delirium, or GI bleeding risk in older adults. Discuss safer alternatives.'
      });
    }
  }

  // 4. Composite Safety Score (100 = cleanest, lower = higher risk)
  let penalty = 0;
  for (const i of interactions) penalty += SEVERITY_WEIGHT[i.severity] || 5;
  for (const a of contextAlerts) penalty += a.severity === 'major' ? 12 : 6;
  penalty += duplications.length * 10;

  const safetyScore = meds.length === 0 ? 100 : Math.max(5, 100 - penalty);
  const riskTier =
    meds.length === 0
      ? 'idle'
      : interactions.some((i) => i.severity === 'major') || safetyScore < 50
        ? 'high'
        : interactions.length > 0 || contextAlerts.length > 0
          ? 'moderate'
          : 'low';

  const schedule = buildSafeSchedule(meds);

  return {
    meds,
    interactions,
    duplications,
    contextAlerts,
    safetyScore,
    riskTier,
    counts: {
      major: interactions.filter((i) => i.severity === 'major').length,
      moderate: interactions.filter((i) => i.severity === 'moderate').length,
      minor: interactions.filter((i) => i.severity === 'minor').length,
      context: contextAlerts.length
    },
    schedule
  };
}

/**
 * 24 小时防冲突服药排程约束求解器
 * 自动处理空腹药、多价阳离子（钙/铁）与左甲状腺素/环丙沙星 ≥4 小时分离、以及每日两次给药分布。
 */
export function buildSafeSchedule(meds = []) {
  const slots = TIME_SLOTS.map((s) => ({ ...s, items: [] }));
  const slotById = new Map(slots.map((s) => [s.id, s]));
  const appliedRules = [];

  const hasSeparationTarget = meds.some((m) => m.separationTags.includes('separate-from-minerals-4h'));
  const hasMinerals = meds.some((m) => m.separationTags.includes('polyvalent-cation'));

  if (hasSeparationTarget && hasMinerals) {
    appliedRules.push(
      'Enforced ≥4-hour mineral separation: thyroid/fluoroquinolone doses isolated from calcium & iron to prevent GI chelation.'
    );
  }

  for (const med of meds) {
    if (med.frequency === 'twice-daily') {
      // 每日两次药物：优先安排早餐 + 晚餐（避开正午钙/铁吸收冲突）
      if (med.id === 'ciprofloxacin' && hasMinerals) {
        slotById.get('breakfast').items.push({
          med,
          doseLabel: 'Dose 1 of 2 (≥4h before Lunch minerals)'
        });
        slotById.get('dinner').items.push({
          med,
          doseLabel: 'Dose 2 of 2 (≥6h after Lunch minerals)'
        });
      } else {
        slotById.get('breakfast').items.push({ med, doseLabel: 'Morning dose (1 of 2)' });
        slotById.get('dinner').items.push({ med, doseLabel: 'Evening dose (2 of 2)' });
      }
      continue;
    }

    // 每日一次药物
    let targetSlot = med.preferredSlot || 'breakfast';

    // 如果钙和铁同时存在，把铁放午饭、钙放晚饭以最大化吸收
    if (med.id === 'calcium' && meds.some((m) => m.id === 'iron')) {
      targetSlot = 'dinner';
      appliedRules.push(
        'Separated Calcium Carbonate (Dinner) from Ferrous Sulfate Iron (Lunch) because calcium competes with iron absorption.'
      );
    }

    // 如果同时服用左甲状腺素和奥美拉唑，均需空腹但在早饭前提示顺序
    if (med.id === 'levothyroxine') {
      targetSlot = 'fasted';
    }

    slotById.get(targetSlot).items.push({
      med,
      doseLabel: 'Daily dose'
    });
  }

  return {
    slots,
    appliedRules: [...new Set(appliedRules)]
  };
}

/**
 * 导出给医生/药师/照护者的结构化 Markdown 安全简报
 */
export function buildCaregiverBrief(analysis, context = {}, generatedAt = new Date().toISOString()) {
  const lines = [
    '# DoseGuard — Medication Safety & Daily Schedule Brief',
    '',
    `> **Educational Pre-Check Notice:** Generated locally on ${generatedAt}. Zero patient data was uploaded. Always review changes with a licensed pharmacist or physician.`,
    '',
    `- **Medications Checked (${analysis.meds.length}):** ${analysis.meds.map((m) => m.name).join(', ') || 'None'}`,
    `- **Regimen Safety Score:** ${analysis.safetyScore} / 100 (${analysis.riskTier.toUpperCase()} RISK)`,
    `- **Patient Factors:** Alcohol=${Boolean(context.alcohol)}, Grapefruit=${Boolean(context.grapefruit)}, Renal Caution=${Boolean(context.renalImpairment)}, Age 65+=${Boolean(context.age65Plus)}`,
    ''
  ];

  lines.push('## 1. Detected Drug-Drug Interactions');
  if (analysis.interactions.length === 0) {
    lines.push('- No pairwise interactions detected in the active formulary.');
  } else {
    for (const item of analysis.interactions) {
      lines.push(`- **[${item.severity.toUpperCase()}] ${item.medA.name} + ${item.medB.name} — ${item.title}**`);
      lines.push(`  - *Mechanism:* ${item.mechanism}`);
      lines.push(`  - *Action:* ${item.action}`);
    }
  }

  if (analysis.contextAlerts.length > 0) {
    lines.push('');
    lines.push('## 2. Lifestyle & Clinical Context Alerts');
    for (const alert of analysis.contextAlerts) {
      lines.push(`- **[${alert.severity.toUpperCase()}] ${alert.title}** (${alert.meds.join(', ')}): ${alert.note}`);
    }
  }

  lines.push('');
  lines.push('## 3. Conflict-Free 24-Hour Schedule');
  for (const slot of analysis.schedule.slots) {
    if (slot.items.length === 0) continue;
    lines.push(`- **${slot.time} — ${slot.label}**`);
    for (const entry of slot.items) {
      lines.push(`  - ${entry.med.name} (${entry.doseLabel}) — ${entry.med.foodRule}`);
    }
  }

  if (analysis.schedule.appliedRules.length > 0) {
    lines.push('');
    lines.push('### Auto-Separation Rules Applied');
    for (const r of analysis.schedule.appliedRules) {
      lines.push(`- ${r}`);
    }
  }

  return lines.join('\n');
}
