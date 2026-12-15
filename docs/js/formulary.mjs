/**
 * DoseGuard 临床高频药物库与相互作用规则集
 * 数据面向教育与患者用药安全预检场景（非临床处方替代），覆盖 20 种高频慢病/OTC 药物。
 */

export const MEDICATIONS = [
  {
    id: 'warfarin',
    name: 'Warfarin',
    brands: ['Coumadin', 'Jantoven'],
    drugClass: 'Anticoagulant',
    frequency: 'once-daily',
    preferredSlot: 'dinner',
    foodRule: 'Consistent daily vitamin K intake; take at same time each evening.',
    alcoholRisk: 'high',
    grapefruitRisk: false,
    renalCaution: false,
    separationTags: []
  },
  {
    id: 'ibuprofen',
    name: 'Ibuprofen',
    brands: ['Advil', 'Motrin'],
    drugClass: 'NSAID',
    frequency: 'twice-daily',
    preferredSlot: 'breakfast',
    foodRule: 'Take with food or milk to reduce stomach lining irritation.',
    alcoholRisk: 'moderate',
    grapefruitRisk: false,
    renalCaution: true,
    separationTags: []
  },
  {
    id: 'aspirin',
    name: 'Aspirin (Low-Dose)',
    brands: ['Bayer', 'Ecotrin'],
    drugClass: 'NSAID / Antiplatelet',
    frequency: 'once-daily',
    preferredSlot: 'breakfast',
    foodRule: 'Take with breakfast and a full glass of water.',
    alcoholRisk: 'moderate',
    grapefruitRisk: false,
    renalCaution: true,
    separationTags: []
  },
  {
    id: 'lisinopril',
    name: 'Lisinopril',
    brands: ['Prinivil', 'Zestril'],
    drugClass: 'ACE Inhibitor',
    frequency: 'once-daily',
    preferredSlot: 'breakfast',
    foodRule: 'May be taken with or without food; avoid salt substitutes high in potassium.',
    alcoholRisk: 'moderate',
    grapefruitRisk: false,
    renalCaution: true,
    separationTags: []
  },
  {
    id: 'spironolactone',
    name: 'Spironolactone',
    brands: ['Aldactone'],
    drugClass: 'Potassium-Sparing Diuretic',
    frequency: 'once-daily',
    preferredSlot: 'breakfast',
    foodRule: 'Take in the morning with food to prevent nighttime urination.',
    alcoholRisk: 'low',
    grapefruitRisk: false,
    renalCaution: true,
    separationTags: []
  },
  {
    id: 'potassium',
    name: 'Potassium Chloride',
    brands: ['Klor-Con', 'K-Dur'],
    drugClass: 'Electrolyte Supplement',
    frequency: 'once-daily',
    preferredSlot: 'lunch',
    foodRule: 'Always take with a meal and full glass of water.',
    alcoholRisk: 'none',
    grapefruitRisk: false,
    renalCaution: true,
    separationTags: []
  },
  {
    id: 'levothyroxine',
    name: 'Levothyroxine',
    brands: ['Synthroid', 'Levoxyl'],
    drugClass: 'Thyroid Hormone',
    frequency: 'once-daily',
    preferredSlot: 'fasted',
    foodRule: 'Take on an empty stomach 30–60 min before breakfast; separate 4h from calcium/iron.',
    alcoholRisk: 'none',
    grapefruitRisk: false,
    renalCaution: false,
    separationTags: ['needs-empty-stomach', 'separate-from-minerals-4h']
  },
  {
    id: 'calcium',
    name: 'Calcium Carbonate',
    brands: ['Tums', 'Caltrate', 'Os-Cal'],
    drugClass: 'Mineral Supplement',
    frequency: 'once-daily',
    preferredSlot: 'lunch',
    foodRule: 'Take with meals for optimal absorption; keep 4h away from thyroid meds & antibiotics.',
    alcoholRisk: 'none',
    grapefruitRisk: false,
    renalCaution: false,
    separationTags: ['polyvalent-cation']
  },
  {
    id: 'iron',
    name: 'Ferrous Sulfate (Iron)',
    brands: ['Feosol', 'Slow FE'],
    drugClass: 'Mineral Supplement',
    frequency: 'once-daily',
    preferredSlot: 'lunch',
    foodRule: 'Vitamin C aids absorption; separate from thyroid meds, calcium, and certain antibiotics.',
    alcoholRisk: 'none',
    grapefruitRisk: false,
    renalCaution: false,
    separationTags: ['polyvalent-cation']
  },
  {
    id: 'metformin',
    name: 'Metformin',
    brands: ['Glucophage'],
    drugClass: 'Biguanide Antidiabetic',
    frequency: 'twice-daily',
    preferredSlot: 'breakfast',
    foodRule: 'Take with morning and evening meals to minimize GI upset.',
    alcoholRisk: 'high',
    grapefruitRisk: false,
    renalCaution: true,
    separationTags: []
  },
  {
    id: 'atorvastatin',
    name: 'Atorvastatin',
    brands: ['Lipitor'],
    drugClass: 'Statin',
    frequency: 'once-daily',
    preferredSlot: 'bedtime',
    foodRule: 'Avoid large quantities of grapefruit juice; evening dosing supports adherence.',
    alcoholRisk: 'moderate',
    grapefruitRisk: true,
    renalCaution: false,
    separationTags: []
  },
  {
    id: 'amlodipine',
    name: 'Amlodipine',
    brands: ['Norvasc'],
    drugClass: 'Calcium Channel Blocker',
    frequency: 'once-daily',
    preferredSlot: 'breakfast',
    foodRule: 'Consistent daily time; monitor dizziness if combined with grapefruit juice.',
    alcoholRisk: 'moderate',
    grapefruitRisk: true,
    renalCaution: false,
    separationTags: []
  },
  {
    id: 'sertraline',
    name: 'Sertraline',
    brands: ['Zoloft'],
    drugClass: 'SSRI Antidepressant',
    frequency: 'once-daily',
    preferredSlot: 'breakfast',
    foodRule: 'Take with or without food; morning dosing avoids insomnia for most patients.',
    alcoholRisk: 'high',
    grapefruitRisk: true,
    renalCaution: false,
    separationTags: []
  },
  {
    id: 'tramadol',
    name: 'Tramadol',
    brands: ['Ultram'],
    drugClass: 'Opioid Analgesic',
    frequency: 'twice-daily',
    preferredSlot: 'lunch',
    foodRule: 'Take consistently; avoid sedatives and alcohol.',
    alcoholRisk: 'high',
    grapefruitRisk: false,
    renalCaution: true,
    separationTags: []
  },
  {
    id: 'omeprazole',
    name: 'Omeprazole',
    brands: ['Prilosec'],
    drugClass: 'Proton Pump Inhibitor (PPI)',
    frequency: 'once-daily',
    preferredSlot: 'fasted',
    foodRule: 'Take 30–60 minutes before breakfast.',
    alcoholRisk: 'low',
    grapefruitRisk: false,
    renalCaution: false,
    separationTags: ['needs-empty-stomach']
  },
  {
    id: 'clopidogrel',
    name: 'Clopidogrel',
    brands: ['Plavix'],
    drugClass: 'Antiplatelet',
    frequency: 'once-daily',
    preferredSlot: 'breakfast',
    foodRule: 'Take at the same time daily; avoid strong CYP2C19 inhibitors like omeprazole.',
    alcoholRisk: 'moderate',
    grapefruitRisk: true,
    renalCaution: false,
    separationTags: []
  },
  {
    id: 'ciprofloxacin',
    name: 'Ciprofloxacin',
    brands: ['Cipro'],
    drugClass: 'Fluoroquinolone Antibiotic',
    frequency: 'twice-daily',
    preferredSlot: 'breakfast',
    foodRule: 'Separate by at least 2–4 hours from calcium, iron, or dairy-heavy meals.',
    alcoholRisk: 'low',
    grapefruitRisk: false,
    renalCaution: true,
    separationTags: ['separate-from-minerals-4h']
  },
  {
    id: 'acetaminophen',
    name: 'Acetaminophen',
    brands: ['Tylenol', 'Paracetamol'],
    drugClass: 'Analgesic / Antipyretic',
    frequency: 'twice-daily',
    preferredSlot: 'lunch',
    foodRule: 'Keep total daily dose strictly under 3,000–4,000 mg; avoid heavy alcohol.',
    alcoholRisk: 'high',
    grapefruitRisk: false,
    renalCaution: false,
    separationTags: []
  },
  {
    id: 'diphenhydramine',
    name: 'Diphenhydramine',
    brands: ['Benadryl', 'ZzzQuil'],
    drugClass: 'First-Gen Antihistamine',
    frequency: 'once-daily',
    preferredSlot: 'bedtime',
    foodRule: 'Causes drowsiness; Beers Criteria caution for adults aged 65+.',
    alcoholRisk: 'high',
    grapefruitRisk: false,
    renalCaution: false,
    separationTags: []
  },
  {
    id: 'metoprolol',
    name: 'Metoprolol',
    brands: ['Lopressor', 'Toprol-XL'],
    drugClass: 'Beta Blocker',
    frequency: 'once-daily',
    preferredSlot: 'breakfast',
    foodRule: 'Take with or immediately after a meal; never stop abruptly.',
    alcoholRisk: 'moderate',
    grapefruitRisk: false,
    renalCaution: false,
    separationTags: []
  }
];

/**
 * 临床验证的成对药物相互作用规则（DDI）
 */
export const INTERACTION_RULES = [
  {
    pair: ['warfarin', 'ibuprofen'],
    severity: 'major',
    title: 'Severe GI Bleeding & Elevated INR Risk',
    mechanism: 'Ibuprofen inhibits platelet aggregation, irritates gastric mucosa, and displaces warfarin from plasma protein binding.',
    action: 'Avoid combining NSAIDs with warfarin. Consult prescriber about acetaminophen or topical alternatives.'
  },
  {
    pair: ['warfarin', 'aspirin'],
    severity: 'major',
    title: 'Additive Antithrombotic Bleeding Risk',
    mechanism: 'Dual inhibition of clotting cascade (warfarin) and platelet aggregation (aspirin) markedly increases hemorrhage risk.',
    action: 'Only combine under explicit cardiologist supervision with close INR monitoring.'
  },
  {
    pair: ['warfarin', 'ciprofloxacin'],
    severity: 'major',
    title: 'Warfarin Potentiation (CYP Inhibition)',
    mechanism: 'Ciprofloxacin inhibits warfarin metabolism and alters gut flora vitamin K synthesis, spiking INR.',
    action: 'Request an alternative antibiotic or schedule an INR check within 3–5 days of starting.'
  },
  {
    pair: ['warfarin', 'acetaminophen'],
    severity: 'moderate',
    title: 'Dose-Dependent INR Elevation',
    mechanism: 'Repeated acetaminophen doses (>2 g/day for several days) can enhance warfarin anticoagulant effect.',
    action: 'Limit acetaminophen to short-term low doses and notify anticoagulation clinic if used >3 days.'
  },
  {
    pair: ['lisinopril', 'spironolactone'],
    severity: 'major',
    title: 'Life-Threatening Hyperkalemia Risk',
    mechanism: 'Both ACE inhibitors and potassium-sparing diuretics reduce renal potassium excretion.',
    action: 'Monitor serum potassium and renal function closely; avoid potassium salt substitutes.'
  },
  {
    pair: ['lisinopril', 'potassium'],
    severity: 'major',
    title: 'Additive High-Potassium (Hyperkalemia) Risk',
    mechanism: 'Lisinopril decreases aldosterone-mediated potassium clearance while oral potassium adds direct load.',
    action: 'Confirm with prescriber whether potassium supplementation is still required; check lab panels.'
  },
  {
    pair: ['spironolactone', 'potassium'],
    severity: 'major',
    title: 'Severe Hyperkalemia Contraindication',
    mechanism: 'Spironolactone retains potassium; adding potassium chloride can trigger cardiac arrhythmias.',
    action: 'Generally contraindicated unless closely monitored for documented hypokalemia.'
  },
  {
    pair: ['lisinopril', 'ibuprofen'],
    severity: 'moderate',
    title: 'Blunted Blood Pressure Control & Kidney Strain',
    mechanism: 'NSAIDs constrict afferent renal arterioles while ACE inhibitors dilate efferent arterioles, reducing GFR.',
    action: 'Avoid chronic NSAID use; hydrate well and monitor blood pressure and creatinine.'
  },
  {
    pair: ['sertraline', 'tramadol'],
    severity: 'major',
    title: 'Serotonin Syndrome & Lowered Seizure Threshold',
    mechanism: 'Both agents increase synaptic serotonin; tramadol also lowers seizure threshold.',
    action: 'Ask prescriber for a non-serotonergic pain option; watch for agitation, tremor, or fever.'
  },
  {
    pair: ['sertraline', 'ibuprofen'],
    severity: 'moderate',
    title: 'Elevated Upper GI Bleeding Risk',
    mechanism: 'SSRIs deplete platelet serotonin needed for clotting, compounding NSAID gastric mucosal injury.',
    action: 'Prefer non-NSAID analgesia or discuss gastroprotection with a pharmacist.'
  },
  {
    pair: ['sertraline', 'aspirin'],
    severity: 'moderate',
    title: 'Additive Antiplatelet Bleeding Risk',
    mechanism: 'SSRI-mediated platelet serotonin depletion plus aspirin increases bruising and GI bleeding.',
    action: 'Monitor for unusual bruising or dark stools; discuss gastroprotection if taking daily.'
  },
  {
    pair: ['omeprazole', 'clopidogrel'],
    severity: 'major',
    title: 'Reduced Clopidogrel Activation (CYP2C19 Block)',
    mechanism: 'Omeprazole inhibits CYP2C19, preventing conversion of clopidogrel into its active antiplatelet metabolite.',
    action: 'Ask prescriber about switching to pantoprazole, which has minimal CYP2C19 inhibition.'
  },
  {
    pair: ['levothyroxine', 'calcium'],
    severity: 'moderate',
    title: 'Chelation Blocks Thyroid Hormone Absorption',
    mechanism: 'Calcium binds levothyroxine in the GI tract, reducing hormone bioavailability by up to 25%.',
    action: 'DoseGuard auto-separates these by ≥4 hours (06:30 Fasted vs 12:30 Lunch).'
  },
  {
    pair: ['levothyroxine', 'iron'],
    severity: 'moderate',
    title: 'Iron Complexation Reduces Levothyroxine Uptake',
    mechanism: 'Ferrous ions form insoluble complexes with levothyroxine in the gut.',
    action: 'DoseGuard auto-separates these by ≥4 hours (06:30 Fasted vs 12:30 Lunch).'
  },
  {
    pair: ['ciprofloxacin', 'calcium'],
    severity: 'major',
    title: 'Antibiotic Failure via Cation Chelation',
    mechanism: 'Calcium chelates ciprofloxacin in the stomach, slashing antibiotic absorption by 40–90%.',
    action: 'Separate ciprofloxacin by at least 2 hours before or 4–6 hours after calcium.'
  },
  {
    pair: ['ciprofloxacin', 'iron'],
    severity: 'major',
    title: 'Severe Reduction in Antibiotic Absorption',
    mechanism: 'Iron binds fluoroquinolones in the GI tract, risking treatment failure.',
    action: 'Separate dosing by ≥4 hours and avoid taking together with multivitamins.'
  },
  {
    pair: ['ibuprofen', 'aspirin'],
    severity: 'moderate',
    title: 'Dual NSAID GI Injury & Cardioprotection Interference',
    mechanism: 'Ibuprofen competes for the COX-1 binding site, blocking low-dose aspirin\'s antiplatelet effect.',
    action: 'Avoid routine ibuprofen if taking cardioprotective aspirin, or space dosing per pharmacist guidance.'
  },
  {
    pair: ['tramadol', 'diphenhydramine'],
    severity: 'moderate',
    title: 'Additive CNS Depression & Fall Risk',
    mechanism: 'Combined opioid and anticholinergic sedation impairs alertness and breathing, especially in older adults.',
    action: 'Avoid bedtime diphenhydramine when using tramadol; consider non-sedating sleep hygiene.'
  },
  {
    pair: ['atorvastatin', 'clopidogrel'],
    severity: 'minor',
    title: 'Mild CYP3A4 Competition (Generally Safe)',
    mechanism: 'Theoretical metabolic overlap; clinical trials show benefits outweigh minor interaction.',
    action: 'No routine change needed; DoseGuard schedules them in separate morning/evening slots.'
  }
];

/**
 * 4 个真实高发多药联用临床场景（供用户与评委一键体验）
 */
export const CLINICAL_PRESETS = [
  {
    id: 'cardio-bleed',
    label: 'AFib + Pain Relief (High Risk)',
    description: 'Older adult on Warfarin + Lisinopril adds OTC Ibuprofen & Spironolactone.',
    medIds: ['warfarin', 'lisinopril', 'ibuprofen', 'spironolactone'],
    context: { alcohol: true, grapefruit: false, renalImpairment: true, age65Plus: true }
  },
  {
    id: 'thyroid-timing',
    label: 'Thyroid + Minerals + Antibiotic',
    description: 'Levothyroxine + Calcium + Iron + Ciprofloxacin — classic absorption & timing trap.',
    medIds: ['levothyroxine', 'calcium', 'iron', 'ciprofloxacin'],
    context: { alcohol: false, grapefruit: false, renalImpairment: false, age65Plus: false }
  },
  {
    id: 'stent-gerd',
    label: 'Post-Stent + Acid Reflux + Statin',
    description: 'Clopidogrel + Omeprazole + Atorvastatin + Aspirin — CYP2C19 activation block.',
    medIds: ['clopidogrel', 'omeprazole', 'atorvastatin', 'aspirin'],
    context: { alcohol: false, grapefruit: true, renalImpairment: false, age65Plus: true }
  },
  {
    id: 'mood-pain',
    label: 'SSRI + Pain + Sleep Aid',
    description: 'Sertraline + Tramadol + Diphenhydramine + Metformin — serotonin & sedation risks.',
    medIds: ['sertraline', 'tramadol', 'diphenhydramine', 'metformin'],
    context: { alcohol: true, grapefruit: false, renalImpairment: false, age65Plus: true }
  }
];
