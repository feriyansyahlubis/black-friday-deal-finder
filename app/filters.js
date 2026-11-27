// Filtering and sorting for DealHound.
// Pure functions over the deals array so the list view and the stats bar
// always agree about what "the current set" is.

import { discountPct, savedAmount } from './data.js';

export function makeEmptyState() {
  return {
    query: '',
    category: 'all',
    store: 'all',
    verdict: 'all',
    minDiscount: 0,
    sort: 'discount',
  };
}

export function applyFilters(deals, state) {
  const q = state.query.trim().toLowerCase();
  return deals.filter((d) => {
    if (state.category !== 'all' && d.category !== state.category) return false;
    if (state.store !== 'all' && d.store !== state.store) return false;
    if (state.verdict !== 'all' && d.verdict !== state.verdict) return false;
    if (discountPct(d) < state.minDiscount) return false;
    if (q) {
      const hay = (d.name + ' ' + d.brand + ' ' + d.category + ' ' + d.store).toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });
}

const SORTERS = {
  discount: (a, b) => discountPct(b) - discountPct(a) || savedAmount(b) - savedAmount(a),
  saving: (a, b) => savedAmount(b) - savedAmount(a) || discountPct(b) - discountPct(a),
  priceLow: (a, b) => a.sale - b.sale || discountPct(b) - discountPct(a),
  priceHigh: (a, b) => b.sale - a.sale || discountPct(b) - discountPct(a),
  name: (a, b) => a.name.localeCompare(b.name),
};

export function sortDeals(deals, sortKey) {
  const fn = SORTERS[sortKey] || SORTERS.discount;
  return [...deals].sort(fn);
}

export function summarize(deals) {
  const totalSaved = deals.reduce((s, d) => s + savedAmount(d), 0);
  const pcts = deals.map(discountPct).sort((a, b) => a - b);
  const median = pcts.length ? pcts[Math.floor(pcts.length / 2)] : 0;
  const best = deals.length ? Math.max(...pcts) : 0;
  const realCount = deals.filter((d) => d.verdict === 'real').length;
  return { count: deals.length, totalSaved, median, best, realCount };
}
