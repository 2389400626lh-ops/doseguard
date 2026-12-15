/**
 * DoseGuard 前端交互控制器
 * 遵循 Modern Web Guidance：原生 <dialog closedby="any"> + Safari fallback、原生 <details> 手风琴、
 * <meta name="color-scheme"> 两态深浅色切换、100% 浏览器本地运行零上传。
 */

import { MEDICATIONS, CLINICAL_PRESETS } from './formulary.mjs';
import {
  searchMedications,
  analyzeRegimen,
  buildCaregiverBrief
} from './safety-engine.mjs';

const state = {
  selectedIds: [...CLINICAL_PRESETS[0].medIds],
  context: { ...CLINICAL_PRESETS[0].context },
  searchQuery: '',
  lastAnalysis: null
};

function setupThemeToggle() {
  const btn = document.getElementById('theme-toggle-btn');
  const label = document.getElementById('theme-toggle-label');
  const meta = document.querySelector('meta[name="color-scheme"]');

  const getSystem = () => (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
  const getRendered = () => {
    const c = meta.getAttribute('content');
    return c === 'light' || c === 'dark' ? c : getSystem();
  };
  const syncLabel = () => {
    label.textContent = getRendered() === 'dark' ? 'Light Mode' : 'Dark Mode';
  };

  btn.addEventListener('click', () => {
    const target = getRendered() === 'dark' ? 'light' : 'dark';
    if (target === getSystem()) {
      try { localStorage.removeItem('doseguard-color-scheme'); } catch {}
      meta.setAttribute('content', 'light dark');
    } else {
      try { localStorage.setItem('doseguard-color-scheme', target); } catch {}
      meta.setAttribute('content', target);
    }
    syncLabel();
  });

  syncLabel();
}

function setupNavigation() {
  const tabs = document.querySelectorAll('.nav-tab');
  const panels = {
    planner: document.getElementById('view-planner'),
    formulary: document.getElementById('view-formulary')
  };
  tabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      const view = tab.dataset.view;
      tabs.forEach((t) => {
        const active = t.dataset.view === view;
        t.classList.toggle('is-active', active);
        t.setAttribute('aria-pressed', String(active));
      });
      Object.entries(panels).forEach(([k, el]) => { el.hidden = k !== view; });
    });
  });
}

function renderPresets() {
  const container = document.getElementById('preset-buttons');
  container.innerHTML = '';
  for (const preset of CLINICAL_PRESETS) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'btn btn-subtle';
    btn.textContent = preset.label;
    btn.title = preset.description;
    btn.addEventListener('click', () => {
      state.selectedIds = [...preset.medIds];
      state.context = { ...preset.context };
      syncContextCheckboxes();
      refreshAll();
    });
    container.appendChild(btn);
  }
}

function syncContextCheckboxes() {
  document.getElementById('ctx-alcohol').checked = Boolean(state.context.alcohol);
  document.getElementById('ctx-grapefruit').checked = Boolean(state.context.grapefruit);
  document.getElementById('ctx-renal').checked = Boolean(state.context.renalImpairment);
  document.getElementById('ctx-age65').checked = Boolean(state.context.age65Plus);
}

function toggleMed(id) {
  if (state.selectedIds.includes(id)) {
    state.selectedIds = state.selectedIds.filter((x) => x !== id);
  } else {
    state.selectedIds = [...state.selectedIds, id];
  }
  refreshAll();
}

function renderMedicationCatalog() {
  const chips = document.getElementById('active-med-chips');
  const list = document.getElementById('med-catalog-list');
  document.getElementById('med-count-badge').textContent = `${state.selectedIds.length} selected`;

  chips.innerHTML = '';
  for (const id of state.selectedIds) {
    const med = MEDICATIONS.find((m) => m.id === id);
    if (!med) continue;
    const chip = document.createElement('button');
    chip.type = 'button';
    chip.className = 'med-chip';
    chip.textContent = `${med.name} ×`;
    chip.title = `Remove ${med.name}`;
    chip.addEventListener('click', () => toggleMed(id));
    chips.appendChild(chip);
  }

  const filtered = searchMedications(state.searchQuery);
  list.innerHTML = '';
  for (const med of filtered) {
    const selected = state.selectedIds.includes(med.id);
    const li = document.createElement('li');
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `med-item-btn ${selected ? 'is-selected' : ''}`;
    btn.innerHTML = `
      <span>
        <span class="med-item-name">${escapeHtml(med.name)}</span>
        <span class="med-item-sub">${escapeHtml(med.drugClass)} · ${escapeHtml(med.brands.join(', '))}</span>
      </span>
      <span class="badge ${selected ? 'badge-accent' : ''}">${selected ? 'Added' : '+ Add'}</span>
    `;
    btn.addEventListener('click', () => toggleMed(med.id));
    li.appendChild(btn);
    list.appendChild(li);
  }
}

function renderInteractionGraph(analysis) {
  const svg = document.getElementById('interaction-svg');
  const ns = 'http://www.w3.org/2000/svg';
  svg.innerHTML = '';

  const meds = analysis.meds;
  if (meds.length === 0) {
    const t = document.createElementNS(ns, 'text');
    t.setAttribute('x', '300');
    t.setAttribute('y', '135');
    t.setAttribute('text-anchor', 'middle');
    t.setAttribute('fill', 'currentColor');
    t.setAttribute('opacity', '0.55');
    t.setAttribute('font-size', '14');
    t.textContent = 'Select 2+ medications or a Clinical Scenario to map interactions';
    svg.appendChild(t);
    return;
  }

  // Circular layout around center (300, 130)
  const cx = 300;
  const cy = 130;
  const rx = 205;
  const ry = 88;
  const coords = new Map();

  meds.forEach((med, i) => {
    const angle = (2 * Math.PI * i) / meds.length - Math.PI / 2;
    coords.set(med.id, {
      x: cx + rx * Math.cos(angle),
      y: cy + ry * Math.sin(angle)
    });
  });

  const sevStroke = { major: '#dc2626', moderate: '#d97706', minor: '#0284c7' };

  // Draw interaction edges
  for (const inter of analysis.interactions) {
    const a = coords.get(inter.medA.id);
    const b = coords.get(inter.medB.id);
    if (!a || !b) continue;

    const line = document.createElementNS(ns, 'line');
    line.setAttribute('x1', String(a.x));
    line.setAttribute('y1', String(a.y));
    line.setAttribute('x2', String(b.x));
    line.setAttribute('y2', String(b.y));
    line.setAttribute('stroke', sevStroke[inter.severity] || '#64748b');
    line.setAttribute('stroke-width', inter.severity === 'major' ? '3.4' : '2.4');
    if (inter.severity === 'moderate') line.setAttribute('stroke-dasharray', '6 4');
    svg.appendChild(line);
  }

  // Draw medication nodes
  for (const med of meds) {
    const pos = coords.get(med.id);
    const hasMajor = analysis.interactions.some(
      (i) => i.severity === 'major' && (i.medA.id === med.id || i.medB.id === med.id)
    );
    const hasMod = analysis.interactions.some(
      (i) => i.severity === 'moderate' && (i.medA.id === med.id || i.medB.id === med.id)
    );

    const fill = hasMajor ? '#fee2e2' : hasMod ? '#fef3c7' : '#dcfce7';
    const stroke = hasMajor ? '#b91c1c' : hasMod ? '#b45309' : '#15803d';
    const textFill = hasMajor ? '#7f1d1d' : hasMod ? '#78350f' : '#14532d';

    const g = document.createElementNS(ns, 'g');
    const rect = document.createElementNS(ns, 'rect');
    rect.setAttribute('x', String(pos.x - 66));
    rect.setAttribute('y', String(pos.y - 19));
    rect.setAttribute('width', '132');
    rect.setAttribute('height', '38');
    rect.setAttribute('rx', '19');
    rect.setAttribute('fill', fill);
    rect.setAttribute('stroke', stroke);
    rect.setAttribute('stroke-width', '2.2');
    g.appendChild(rect);

    const label = document.createElementNS(ns, 'text');
    label.setAttribute('x', String(pos.x));
    label.setAttribute('y', String(pos.y + 4));
    label.setAttribute('text-anchor', 'middle');
    label.setAttribute('font-size', '12');
    label.setAttribute('font-weight', '700');
    label.setAttribute('fill', textFill);
    label.textContent = med.name.split(' ')[0];
    g.appendChild(label);

    svg.appendChild(g);
  }
}

function renderAlertsAndDDIs(analysis) {
  // Score panel
  document.getElementById('safety-score-value').textContent = String(analysis.safetyScore);
  const badge = document.getElementById('risk-tier-badge');
  badge.className = 'badge ' + (
    analysis.riskTier === 'high'
      ? 'badge-major'
      : analysis.riskTier === 'moderate'
        ? 'badge-moderate'
        : 'badge-success'
  );
  badge.textContent =
    analysis.riskTier === 'high'
      ? 'HIGH RISK — REVIEW NEEDED'
      : analysis.riskTier === 'moderate'
        ? 'MODERATE RISK — SPACE DOSES'
        : 'LOW RISK';

  document.getElementById('score-counts').textContent =
    `${analysis.counts.major} Major · ${analysis.counts.moderate} Moderate · ${analysis.counts.context} Context`;

  // Duplications
  const dupBox = document.getElementById('duplication-box');
  if (analysis.duplications.length > 0) {
    dupBox.hidden = false;
    dupBox.innerHTML = analysis.duplications
      .map(
        (d) => `<div class="alert-card is-major">
          <strong>Therapeutic Duplication: ${escapeHtml(d.category)} (${escapeHtml(d.meds.join(' + '))})</strong>
          ${escapeHtml(d.note)}
        </div>`
      )
      .join('');
  } else {
    dupBox.hidden = true;
  }

  // Context Alerts
  const ctxBox = document.getElementById('context-alerts-box');
  if (analysis.contextAlerts.length > 0) {
    ctxBox.hidden = false;
    ctxBox.innerHTML = analysis.contextAlerts
      .map(
        (a) => `<div class="alert-card ${a.severity === 'major' ? 'is-major' : ''}">
          <strong>${escapeHtml(a.title)} — ${escapeHtml(a.meds.join(', '))}</strong>
          ${escapeHtml(a.note)}
        </div>`
      )
      .join('');
  } else {
    ctxBox.hidden = true;
  }

  // DDI Accordion
  const ddiList = document.getElementById('ddi-list');
  document.getElementById('ddi-count-badge').textContent = String(analysis.interactions.length);
  ddiList.innerHTML = '';

  if (analysis.interactions.length === 0) {
    ddiList.innerHTML = `<p class="muted-note">No pairwise drug-drug interactions detected among your currently selected medications.</p>`;
    return;
  }

  analysis.interactions.forEach((inter, idx) => {
    const details = document.createElement('details');
    details.className = `sev-${inter.severity}`;
    if (idx === 0) details.open = true;

    const summary = document.createElement('summary');
    summary.innerHTML = `
      <span>${escapeHtml(inter.medA.name)} + ${escapeHtml(inter.medB.name)}: ${escapeHtml(inter.title)}</span>
      <span class="badge badge-${inter.severity}">${inter.severity.toUpperCase()}</span>
    `;

    const body = document.createElement('div');
    body.className = 'ddi-body';
    body.innerHTML = `
      <p><strong>Pharmacological Mechanism:</strong> ${escapeHtml(inter.mechanism)}</p>
      <p><strong>Recommended Action:</strong> ${escapeHtml(inter.action)}</p>
    `;

    details.append(summary, body);
    ddiList.appendChild(details);
  });
}

function renderSchedule(analysis) {
  const rulesBox = document.getElementById('applied-rules-box');
  const rulesList = document.getElementById('applied-rules-list');
  if (analysis.schedule.appliedRules.length > 0) {
    rulesBox.hidden = false;
    rulesList.innerHTML = analysis.schedule.appliedRules
      .map((r) => `<li>${escapeHtml(r)}</li>`)
      .join('');
  } else {
    rulesBox.hidden = true;
  }

  const timeline = document.getElementById('schedule-timeline');
  timeline.innerHTML = '';
  const populated = analysis.schedule.slots.filter((s) => s.items.length > 0);

  if (populated.length === 0) {
    timeline.innerHTML = `<li class="muted-note">Add medications on the left to generate an optimized 24-hour pill schedule.</li>`;
    return;
  }

  for (const slot of populated) {
    const li = document.createElement('li');
    li.className = 'slot-card';
    li.innerHTML = `
      <div class="slot-head">
        <span class="slot-time">${escapeHtml(slot.time)}</span>
        <span class="slot-label">${escapeHtml(slot.label)}</span>
      </div>
      <ul class="slot-meds">
        ${slot.items
          .map(
            (item) => `<li class="slot-med">
              <strong>${escapeHtml(item.med.name)} · ${escapeHtml(item.doseLabel)}</strong>
              <span>${escapeHtml(item.med.foodRule)}</span>
            </li>`
          )
          .join('')}
      </ul>
    `;
    timeline.appendChild(li);
  }
}

function renderFormularyTable() {
  const tbody = document.getElementById('formulary-table-body');
  tbody.innerHTML = MEDICATIONS.map((m) => {
    const flags = [];
    if (m.alcoholRisk === 'high') flags.push('Alcohol');
    if (m.grapefruitRisk) flags.push('Grapefruit');
    if (m.renalCaution) flags.push('Renal');
    if (m.separationTags.length > 0) flags.push('Timing Sep.');
    return `<tr>
      <td><strong>${escapeHtml(m.name)}</strong><br><span class="muted-note">${escapeHtml(m.brands.join(', '))}</span></td>
      <td><span class="badge">${escapeHtml(m.drugClass)}</span></td>
      <td>${escapeHtml(m.frequency)}</td>
      <td>${escapeHtml(m.foodRule)}</td>
      <td>${flags.length ? escapeHtml(flags.join(' · ')) : 'Standard'}</td>
    </tr>`;
  }).join('');
}

function setupBriefDialog() {
  const dialog = document.getElementById('brief-dialog');
  const openBtn = document.getElementById('open-brief-btn');
  const closeBtn = document.getElementById('close-brief-btn');
  const preview = document.getElementById('brief-preview');
  const copyStatus = document.getElementById('copy-status');

  // Mandatory fallback for browsers without <dialog closedby> support
  if (!('closedBy' in HTMLDialogElement.prototype)) {
    dialog.addEventListener('click', (event) => {
      if (event.target !== dialog) return;
      const rect = dialog.getBoundingClientRect();
      const inside =
        rect.top <= event.clientY &&
        event.clientY <= rect.top + rect.height &&
        rect.left <= event.clientX &&
        event.clientX <= rect.left + rect.width;
      if (!inside) dialog.close();
    });
  }

  openBtn.addEventListener('click', () => {
    preview.textContent = buildCaregiverBrief(state.lastAnalysis, state.context);
    copyStatus.textContent = '';
    dialog.showModal();
  });

  closeBtn.addEventListener('click', () => dialog.close());

  document.getElementById('copy-brief-btn').addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(preview.textContent);
      copyStatus.textContent = 'Copied to clipboard!';
    } catch {
      copyStatus.textContent = 'Clipboard blocked — use Download .md.';
    }
  });

  document.getElementById('download-md-btn').addEventListener('click', () => {
    downloadFile('doseguard-pill-card.md', preview.textContent, 'text/markdown;charset=utf-8');
  });

  document.getElementById('download-json-btn').addEventListener('click', () => {
    const json = JSON.stringify({ generatedAt: new Date().toISOString(), context: state.context, analysis: state.lastAnalysis }, null, 2);
    downloadFile('doseguard-regimen.json', json, 'application/json;charset=utf-8');
  });

  document.getElementById('print-brief-btn').addEventListener('click', () => window.print());
}

function downloadFile(filename, content, mime) {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

function escapeHtml(str) {
  return String(str ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function refreshAll() {
  state.lastAnalysis = analyzeRegimen(state.selectedIds, state.context);
  renderMedicationCatalog();
  renderInteractionGraph(state.lastAnalysis);
  renderAlertsAndDDIs(state.lastAnalysis);
  renderSchedule(state.lastAnalysis);
}

function init() {
  setupThemeToggle();
  setupNavigation();
  renderPresets();
  renderFormularyTable();
  setupBriefDialog();
  syncContextCheckboxes();

  document.getElementById('med-search-input').addEventListener('input', (e) => {
    state.searchQuery = e.target.value;
    renderMedicationCatalog();
  });

  document.getElementById('clear-all-btn').addEventListener('click', () => {
    state.selectedIds = [];
    state.context = { alcohol: false, grapefruit: false, renalImpairment: false, age65Plus: false };
    syncContextCheckboxes();
    refreshAll();
  });

  const bindCtx = (id, key) => {
    document.getElementById(id).addEventListener('change', (e) => {
      state.context[key] = e.target.checked;
      refreshAll();
    });
  };
  bindCtx('ctx-alcohol', 'alcohol');
  bindCtx('ctx-grapefruit', 'grapefruit');
  bindCtx('ctx-renal', 'renalImpairment');
  bindCtx('ctx-age65', 'age65Plus');

  refreshAll();
}

init();
