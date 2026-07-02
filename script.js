/* ==========================================================================
   YMU Instrument Check-In — script.js
   Loads data/instruments.json, renders it as a table, and supports
   filtering, sorting, searching, and adding new (in-memory) records.
   ========================================================================== */

// This holds the "live" list of instruments the app is working with.
// It starts as a copy of the JSON file and grows when you add a record.
let instruments = [];

// Rank used for "worst to best" / "best to worst" condition sorting.
const CONDITION_RANK = { Missing: 1, Broken: 2, Fair: 3, Good: 4 };

const el = {
  tableBody: document.getElementById('tableBody'),
  resultCount: document.getElementById('resultCount'),
  statPills: document.getElementById('statPills'),
  searchInput: document.getElementById('searchInput'),
  filterCondition: document.getElementById('filterCondition'),
  sortSelect: document.getElementById('sortSelect'),
  jsonOutput: document.getElementById('jsonOutput'),
  jsonPanel: document.getElementById('jsonPanel'),
  jsonPanelToggle: document.getElementById('jsonPanelToggle'),
  jsonPanelHint: document.getElementById('jsonPanelHint'),
  modalOverlay: document.getElementById('modalOverlay'),
  openModalBtn: document.getElementById('openModalBtn'),
  closeModalBtn: document.getElementById('closeModalBtn'),
  cancelBtn: document.getElementById('cancelBtn'),
  addForm: document.getElementById('addForm'),
  toast: document.getElementById('toast'),
  toastText: document.getElementById('toastText'),
};

/* ---------------------------------------------------------------------- */
/* Load data                                                               */
/* ---------------------------------------------------------------------- */

async function loadInstruments() {
  try {
    const res = await fetch('data/instruments.json');
    if (!res.ok) throw new Error('Network response was not ok');
    instruments = await res.json();
  } catch (err) {
    // If the app is opened directly as a file (no local server), fetch()
    // can fail because of browser security rules. Fall back to a tiny
    // built-in sample so the app still works and this is easy to explain.
    console.warn('Could not fetch data/instruments.json, using fallback sample.', err);
    instruments = FALLBACK_SAMPLE;
  }
  render();
}

/* ---------------------------------------------------------------------- */
/* Derived / filtered view                                                 */
/* ---------------------------------------------------------------------- */

function getVisibleInstruments() {
  const query = el.searchInput.value.trim().toLowerCase();
  const conditionFilter = el.filterCondition.value;
  const sortMode = el.sortSelect.value;

  let list = instruments.filter((item) => {
    const matchesCondition = conditionFilter === 'all' || item.condition === conditionFilter;
    const matchesSearch = !query || [
      item.school, item.instrument, item.instrumentClass,
      item.serialNumber, item.location, item.comment
    ].join(' ').toLowerCase().includes(query);
    return matchesCondition && matchesSearch;
  });

  list = list.slice().sort((a, b) => {
    switch (sortMode) {
      case 'condition-worst-best':
        return CONDITION_RANK[a.condition] - CONDITION_RANK[b.condition];
      case 'condition-best-worst':
        return CONDITION_RANK[b.condition] - CONDITION_RANK[a.condition];
      case 'class-alpha':
        return (a.instrumentClass || '').localeCompare(b.instrumentClass || '')
          || a.instrument.localeCompare(b.instrument);
      case 'school-alpha':
        return a.school.localeCompare(b.school);
      default:
        return 0;
    }
  });

  return list;
}

/* ---------------------------------------------------------------------- */
/* Rendering                                                                */
/* ---------------------------------------------------------------------- */

function conditionClass(condition) {
  return 'condition-' + condition.toLowerCase();
}

function escapeHtml(str) {
  const div = document.createElement('div');
  div.textContent = str ?? '';
  return div.innerHTML;
}

function render() {
  const visible = getVisibleInstruments();
  renderStats();
  renderTable(visible);
  renderJson(visible);
}

function renderStats() {
  const counts = { Good: 0, Fair: 0, Broken: 0, Missing: 0 };
  instruments.forEach((i) => { if (counts[i.condition] !== undefined) counts[i.condition]++; });

  el.statPills.innerHTML = `
    <div class="stat-pill"><strong>${instruments.length}</strong> total</div>
    <div class="stat-pill"><span class="stat-dot good"></span>${counts.Good} <strong style="font-size:13px;">Good</strong></div>
    <div class="stat-pill"><span class="stat-dot fair"></span>${counts.Fair} <strong style="font-size:13px;">Fair</strong></div>
    <div class="stat-pill"><span class="stat-dot broken"></span>${counts.Broken} <strong style="font-size:13px;">Broken</strong></div>
    <div class="stat-pill"><span class="stat-dot missing"></span>${counts.Missing} <strong style="font-size:13px;">Missing</strong></div>
  `;
}

function renderTable(visible) {
  if (visible.length === 0) {
    el.tableBody.innerHTML = `
      <tr><td colspan="6">
        <div class="empty-state">
          <strong>No instruments match</strong>
          Try clearing the search box or choosing a different condition filter.
        </div>
      </td></tr>`;
  } else {
    el.tableBody.innerHTML = visible.map((item) => `
      <tr>
        <td>
          <div class="cell-tag">
            <span class="tag-hole"></span>
            <div>
              <div class="cell-instrument">${escapeHtml(item.instrument)}</div>
              <div class="cell-class">${escapeHtml(item.instrumentClass || '—')}</div>
            </div>
          </div>
        </td>
        <td>${escapeHtml(item.school)}</td>
        <td><span class="condition-badge ${conditionClass(item.condition)}">${escapeHtml(item.condition)}</span></td>
        <td class="serial">${escapeHtml(item.serialNumber)}</td>
        <td>${escapeHtml(item.location)}</td>
        <td class="comment-cell" title="${escapeHtml(item.comment || '')}">${escapeHtml(item.comment || '—')}</td>
      </tr>
    `).join('');
  }

  el.resultCount.textContent = `Showing ${visible.length} of ${instruments.length} instruments`;
}

function renderJson(visible) {
  el.jsonOutput.textContent = JSON.stringify(visible, null, 2);
  el.jsonPanelHint.textContent = `data/instruments.json — ${visible.length} record(s) shown`;
}

/* ---------------------------------------------------------------------- */
/* Add Record modal                                                        */
/* ---------------------------------------------------------------------- */

function openModal() {
  el.modalOverlay.classList.add('open');
  document.getElementById('fSchool').focus();
}

function closeModal() {
  el.modalOverlay.classList.remove('open');
  el.addForm.reset();
}

function showToast(message) {
  el.toastText.textContent = message;
  el.toast.classList.add('show');
  clearTimeout(showToast._t);
  showToast._t = setTimeout(() => el.toast.classList.remove('show'), 2600);
}

function handleAddFormSubmit(e) {
  e.preventDefault();

  // 1. Collect the form data.
  const formValues = {
    school: document.getElementById('fSchool').value.trim(),
    instrument: document.getElementById('fInstrument').value.trim(),
    instrumentClass: document.getElementById('fClass').value,
    condition: document.getElementById('fCondition').value,
    serialNumber: document.getElementById('fSerial').value.trim(),
    location: document.getElementById('fLocation').value.trim(),
    comment: document.getElementById('fComment').value.trim(),
  };

  // 2. Turn it into a JSON-shaped object (this IS that object).
  const newRecord = {
    id: instruments.length ? Math.max(...instruments.map((i) => i.id)) + 1 : 1,
    ...formValues,
  };

  // 3. Add it to the in-memory list and re-render the screen.
  instruments.unshift(newRecord);
  render();

  closeModal();
  showToast(`Saved "${newRecord.instrument}" for ${newRecord.school}`);
}

/* ---------------------------------------------------------------------- */
/* JSON panel toggle                                                       */
/* ---------------------------------------------------------------------- */

function toggleJsonPanel() {
  el.jsonPanel.classList.toggle('open');
}

/* ---------------------------------------------------------------------- */
/* Fallback sample (used only if fetch fails, e.g. opened via file://)     */
/* ---------------------------------------------------------------------- */

const FALLBACK_SAMPLE = [
  { id: 1, school: "Northgate Middle School", instrument: "Trumpet", instrumentClass: "Brass", condition: "Good", serialNumber: "YMU-1001-A001", location: "Band Room Storage A", comment: "No issues reported." },
  { id: 2, school: "Riverbend High School", instrument: "Violin", instrumentClass: "Strings", condition: "Fair", serialNumber: "YMU-1002-B002", location: "Orchestra Closet", comment: "Slightly out of tune, needs setup." },
  { id: 3, school: "Maple Creek Elementary", instrument: "Snare Drum", instrumentClass: "Percussion", condition: "Broken", serialNumber: "YMU-1003-C003", location: "Repair Cart", comment: "Torn head, out of service." },
  { id: 4, school: "Lakeside Academy", instrument: "Flute", instrumentClass: "Woodwind", condition: "Missing", serialNumber: "YMU-1004-D004", location: "Loaner Bin", comment: "Not returned at end of last checkout." },
];

/* ---------------------------------------------------------------------- */
/* Wire up events                                                          */
/* ---------------------------------------------------------------------- */

el.searchInput.addEventListener('input', render);
el.filterCondition.addEventListener('change', render);
el.sortSelect.addEventListener('change', render);

el.openModalBtn.addEventListener('click', openModal);
el.closeModalBtn.addEventListener('click', closeModal);
el.cancelBtn.addEventListener('click', closeModal);
el.modalOverlay.addEventListener('click', (e) => { if (e.target === el.modalOverlay) closeModal(); });
document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeModal(); });

el.addForm.addEventListener('submit', handleAddFormSubmit);
el.jsonPanelToggle.addEventListener('click', toggleJsonPanel);

loadInstruments();
