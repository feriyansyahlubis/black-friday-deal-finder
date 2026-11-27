// Rendering for DealHound: stats bar, deal cards, top picks and the detail view.
// All markup is built from the deals data in data.js; nothing is fetched.

import { DEALS, VERDICTS, discountPct, savedAmount, money } from './data.js';

function esc(s) {
  return String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function verdictBadge(deal) {
  const v = VERDICTS[deal.verdict];
  return `<span class="verdict verdict-${deal.verdict}" title="${esc(v.blurb)}">${v.label}</span>`;
}

// Cross-store price flag, computed from the verified alsoAt prices:
// warn when another store sells the same product cheaper, or confirm this
// listing is the cheapest verified price for the product.
export function priceFlag(deal) {
  if (!deal.alsoAt.length) return '';
  const cheaper = deal.alsoAt.filter((a) => a.price < deal.sale).sort((a, b) => a.price - b.price);
  if (cheaper.length) {
    const c = cheaper[0];
    return `<p class="card-flag flag-cheaper">Cheaper at ${esc(c.store)} — ${money(c.price)} (${money(deal.sale - c.price)} less)</p>`;
  }
  return `<p class="card-flag flag-lowest">Lowest verified price of the stores checked</p>`;
}

export function dealCard(deal) {
  const pct = discountPct(deal);
  const saved = savedAmount(deal);
  return `<article class="card" data-id="${deal.id}">
    <div class="card-top">
      <span class="store">${esc(deal.store)}</span>
      <span class="category">${esc(deal.category)}</span>
    </div>
    <h3 class="card-name"><a href="#/deal/${deal.id}">${esc(deal.name)}</a></h3>
    <div class="card-prices">
      <span class="sale">${money(deal.sale)}</span>
      <span class="usual"><s>${money(deal.usual)}</s></span>
      <span class="pct">−${pct}%</span>
    </div>
    <p class="card-save">You save ${money(saved)}</p>
    ${priceFlag(deal)}
    <div class="card-verdict">${verdictBadge(deal)}</div>
    <p class="card-note">${esc(deal.note)}</p>
    <p class="card-checked">Price checked ${esc(deal.checked)}</p>
    <div class="card-actions">
      <a class="btn-store" href="${esc(deal.url)}" target="_blank" rel="noopener">View at ${esc(deal.store)} ↗</a>
      <a class="btn-detail" href="#/deal/${deal.id}">Details</a>
    </div>
  </article>`;
}

export function renderList(deals, into) {
  if (!deals.length) {
    into.innerHTML = `<div class="empty"><h2>No deals match those filters</h2>
      <p>Try clearing the search, lowering the minimum discount, or picking another category or store.</p></div>`;
    return;
  }
  into.innerHTML = deals.map(dealCard).join('');
}

export function renderStats(summary, totalDeals, into) {
  into.innerHTML = `
    <div class="stat"><span class="stat-num">${totalDeals}</span><span class="stat-label">deals checked</span></div>
    <div class="stat"><span class="stat-num">${summary.realCount}</span><span class="stat-label">real deals</span></div>
    <div class="stat"><span class="stat-num">${money(summary.totalSaved)}</span><span class="stat-label">total savings here</span></div>
    <div class="stat"><span class="stat-num">${summary.best}%</span><span class="stat-label">biggest discount</span></div>
    <div class="stat"><span class="stat-num">${summary.median}%</span><span class="stat-label">median discount</span></div>`;
}

export function renderTopPicks(deals, into) {
  const picks = deals
    .filter((d) => d.verdict === 'real')
    .sort((a, b) => discountPct(b) - discountPct(a) || savedAmount(b) - savedAmount(a))
    .slice(0, 5);
  into.innerHTML = picks
    .map(
      (d, i) => `<a class="pick" href="#/deal/${d.id}">
        <span class="pick-rank">#${i + 1}</span>
        <span class="pick-name">${esc(d.name)}</span>
        <span class="pick-price">${money(d.sale)} <s>${money(d.usual)}</s></span>
        <span class="pick-pct">−${discountPct(d)}%</span>
        <span class="pick-store">${esc(d.store)}</span>
      </a>`,
    )
    .join('');
}

export function renderDetail(deal, into) {
  const pct = discountPct(deal);
  const saved = savedAmount(deal);
  const v = VERDICTS[deal.verdict];
  const minPrice = Math.min(deal.sale, ...deal.alsoAt.map((a) => a.price));
  const compareRows = [
    { store: deal.store, price: deal.sale, here: true },
    ...deal.alsoAt.map((a) => ({ store: a.store, price: a.price, here: false })),
  ]
    .sort((a, b) => a.price - b.price)
    .map((r) => {
      const cheapest = !r.here && r.price === minPrice && r.price < deal.sale;
      const vs = r.here
        ? '—'
        : r.price < deal.sale
          ? `${money(deal.sale - r.price)} less — cheaper there`
          : r.price > deal.sale
            ? `${money(r.price - deal.sale)} more`
            : 'Same price';
      return `<tr${r.here ? ' class="row-here"' : cheapest ? ' class="row-cheaper"' : ''}><td>${esc(r.store)}${r.here ? ' ★ this listing' : cheapest ? ' ★ cheapest' : ''}</td><td>${money(r.price)}</td><td>${vs}</td></tr>`;
    })
    .join('');
  const compareBlock =
    deal.alsoAt.length > 0
      ? `<section class="detail-compare"><h2>Same product, other stores</h2>
        <table><thead><tr><th>Store</th><th>Price</th><th>vs this deal</th></tr></thead><tbody>${compareRows}</tbody></table>
        <p class="fine">Prices for the same product at other stores, as verified on 27 Nov 2026. The cheapest row wins.</p></section>`
      : `<section class="detail-compare"><h2>Same product, other stores</h2>
        <p>No other store was verified selling this exact product at a published Black Friday price on 27 Nov 2026.</p></section>`;
  const siblings = DEALS.filter((d) => d.category === deal.category && d.id !== deal.id)
    .sort((a, b) => discountPct(b) - discountPct(a))
    .slice(0, 4);
  const siblingBlock = siblings.length
    ? `<section class="detail-more"><h2>More ${esc(deal.category)} deals</h2><div class="grid">${siblings.map(dealCard).join('')}</div></section>`
    : '';
  into.innerHTML = `
    <p class="back"><a href="#/">← Back to all deals</a></p>
    <article class="detail">
      <div class="detail-head">
        <span class="store">${esc(deal.store)}</span>
        <span class="category">${esc(deal.category)}</span>
        ${verdictBadge(deal)}
      </div>
      <h2>${esc(deal.name)}</h2>
      <p class="detail-brand">${esc(deal.brand)}</p>
      <div class="detail-prices">
        <div><span class="dl">Sale price</span><span class="sale big">${money(deal.sale)}</span></div>
        <div><span class="dl">Usual price</span><span class="usual big"><s>${money(deal.usual)}</s></span></div>
        <div><span class="dl">Discount</span><span class="pct big">−${pct}%</span></div>
        <div><span class="dl">You save</span><span class="save big">${money(saved)}</span></div>
      </div>
      <section class="detail-verdict"><h2>Is it really a deal?</h2>
        <p><strong>${v.label}.</strong> ${esc(v.blurb)}</p>
        <p>${esc(deal.note)}</p>
      </section>
      <section class="detail-source"><h2>Where and when it was checked</h2>
        <p>Price checked at ${esc(deal.store)}: <strong>${esc(deal.checked)}</strong>.</p>
        <p>Source: ${esc(deal.source)}.</p>
        <a class="btn-store big" href="${esc(deal.url)}" target="_blank" rel="noopener">View at ${esc(deal.store)} ↗</a>
      </section>
      ${compareBlock}
    </article>
    ${siblingBlock}`;
}
