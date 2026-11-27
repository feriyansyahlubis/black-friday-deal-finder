// DealHound wiring: filter controls, sorting, hash routing (#/ and #/deal/<id>).
// No network requests: every deal comes from data.js.

import { DEALS, CATEGORIES, STORES, CHECKED_NOTE } from './data.js';
import { makeEmptyState, applyFilters, sortDeals, summarize } from './filters.js';
import { renderList, renderStats, renderTopPicks, renderDetail } from './render.js';

const state = makeEmptyState();

const $ = (id) => document.getElementById(id);
const listEl = $('deal-list');
const detailEl = $('deal-detail');
const listView = $('list-view');
const resultCount = $('result-count');
const statsEl = $('stats');
const picksEl = $('top-picks');

function fillSelect(el, items, allLabel) {
  el.innerHTML = `<option value="all">${allLabel}</option>` + items.map((i) => `<option value="${i}">${i}</option>`).join('');
}

fillSelect($('filter-category'), CATEGORIES, 'All categories');
fillSelect($('filter-store'), STORES, 'All stores');

function refresh() {
  const filtered = sortDeals(applyFilters(DEALS, state), state.sort);
  renderList(filtered, listEl);
  resultCount.textContent = `${filtered.length} of ${DEALS.length} deals`;
  renderStats(summarize(filtered), DEALS.length, statsEl);
}

function showList() {
  detailEl.innerHTML = '';
  detailEl.hidden = true;
  listView.hidden = false;
  document.title = 'DealHound — Black Friday 2026 Deal Finder';
}

function showDetail(id) {
  const deal = DEALS.find((d) => d.id === id);
  if (!deal) {
    showList();
    return;
  }
  listView.hidden = true;
  detailEl.hidden = false;
  renderDetail(deal, detailEl);
  document.title = `${deal.name} — DealHound`;
  detailEl.scrollIntoView();
}

function route() {
  const hash = window.location.hash || '#/';
  const match = hash.match(/^#\/deal\/([\w-]+)$/);
  if (match) showDetail(match[1]);
  else showList();
}

$('search').addEventListener('input', (e) => {
  state.query = e.target.value;
  refresh();
});
$('filter-category').addEventListener('change', (e) => {
  state.category = e.target.value;
  refresh();
});
$('filter-store').addEventListener('change', (e) => {
  state.store = e.target.value;
  refresh();
});
$('filter-verdict').addEventListener('change', (e) => {
  state.verdict = e.target.value;
  refresh();
});
$('filter-discount').addEventListener('change', (e) => {
  state.minDiscount = Number(e.target.value);
  refresh();
});
$('sort').addEventListener('change', (e) => {
  state.sort = e.target.value;
  refresh();
});
$('reset-filters').addEventListener('click', () => {
  Object.assign(state, makeEmptyState());
  $('search').value = '';
  $('filter-category').value = 'all';
  $('filter-store').value = 'all';
  $('filter-verdict').value = 'all';
  $('filter-discount').value = '0';
  $('sort').value = 'discount';
  refresh();
});

document.querySelectorAll('[data-verdict-filter]').forEach((btn) => {
  btn.addEventListener('click', () => {
    state.verdict = btn.dataset.verdictFilter;
    $('filter-verdict').value = state.verdict;
    refresh();
    document.getElementById('deals').scrollIntoView();
  });
});

$('checked-note').textContent = CHECKED_NOTE;
renderTopPicks(DEALS, picksEl);
refresh();
window.addEventListener('hashchange', route);
route();
