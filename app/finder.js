// Deal Lantern — rendering, search, filters, sorting and the deal detail view.
// All state lives in the URL (hash for a deal, query params for filters) so a
// view can be linked and screenshotted exactly as shown.

import { DEALS, VERDICTS, CATEGORIES, STORES, CHECKED_AT, CHECKED_NOTE } from './deals.js';

const grid = document.getElementById('deal-grid');
const countLine = document.getElementById('result-count');
const emptyBox = document.getElementById('empty-state');
const detailBox = document.getElementById('deal-detail');
const searchBox = document.getElementById('search');
const categoryBox = document.getElementById('category');
const storeBox = document.getElementById('store');
const discountBox = document.getElementById('min-discount');
const sortBox = document.getElementById('sort');
const totalSaved = document.getElementById('total-saved');
const topDeal = document.getElementById('top-deal');

function money(n) {
  return '$' + n.toFixed(2).replace(/\.00$/, '');
}

function pct(deal) {
  return Math.round((1 - deal.sale / deal.usual) * 100);
}

function saved(deal) {
  return deal.usual - deal.sale;
}

function verdictChip(deal) {
  const v = VERDICTS[deal.verdict];
  return (
    '<span class="verdict verdict-' + deal.verdict + '" title="' + v.blurb + '">' +
    v.label + ' · ' + pct(deal) + '% off</span>'
  );
}

function dealCard(deal) {
  return (
    '<article class="card" data-id="' + deal.id + '">' +
    '<div class="card-top"><span class="tag">' + deal.category + '</span>' +
    '<span class="store">' + deal.store + '</span></div>' +
    '<h3><a href="#/deal/' + deal.id + '">' + deal.name + '</a></h3>' +
    '<div class="prices"><span class="sale">' + money(deal.sale) + '</span>' +
    '<span class="usual">' + money(deal.usual) + '</span>' +
    '<span class="save">save ' + money(saved(deal)) + '</span></div>' +
    '<div class="verdict-row">' + verdictChip(deal) + '</div>' +
    '<p class="evidence">' + deal.evidence + '</p>' +
    '<div class="card-foot">' +
    '<a class="buy" href="' + deal.link + '" target="_blank" rel="noopener">View at ' + deal.store + ' ↗</a>' +
    '<span class="checked">Checked ' + CHECKED_AT + '</span>' +
    '</div></article>'
  );
}

function readState() {
  const q = new URLSearchParams(window.location.search);
  return {
    text: (q.get('q') || '').trim().toLowerCase(),
    category: q.get('cat') || 'All categories',
    store: q.get('store') || 'All stores',
    minDiscount: Number(q.get('min') || 0),
    sort: q.get('sort') || 'discount',
  };
}

function writeState(state) {
  const q = new URLSearchParams();
  if (state.text) q.set('q', state.text);
  if (state.category !== 'All categories') q.set('cat', state.category);
  if (state.store !== 'All stores') q.set('store', state.store);
  if (state.minDiscount) q.set('min', String(state.minDiscount));
  if (state.sort !== 'discount') q.set('sort', state.sort);
  const next = window.location.pathname + (q.toString() ? '?' + q.toString() : '') + window.location.hash;
  window.history.replaceState(null, '', next);
}

function applyFilters(state) {
  return DEALS.filter((deal) => {
    if (state.category !== 'All categories' && deal.category !== state.category) return false;
    if (state.store !== 'All stores' && deal.store !== state.store) return false;
    if (pct(deal) < state.minDiscount) return false;
    if (state.text) {
      const hay = (deal.name + ' ' + deal.store + ' ' + deal.category).toLowerCase();
      if (!hay.includes(state.text)) return false;
    }
    return true;
  });
}

function applySort(list, sort) {
  const copy = list.slice();
  if (sort === 'discount') copy.sort((a, b) => pct(b) - pct(a) || saved(b) - saved(a));
  else if (sort === 'saved') copy.sort((a, b) => saved(b) - saved(a));
  else if (sort === 'price-low') copy.sort((a, b) => a.sale - b.sale);
  else if (sort === 'price-high') copy.sort((a, b) => b.sale - a.sale);
  else if (sort === 'name') copy.sort((a, b) => a.name.localeCompare(b.name));
  return copy;
}

function renderList() {
  const state = readState();
  searchBox.value = state.text;
  categoryBox.value = state.category;
  storeBox.value = state.store;
  discountBox.value = String(state.minDiscount);
  sortBox.value = state.sort;
  const filtered = applySort(applyFilters(state), state.sort);
  grid.innerHTML = filtered.map(dealCard).join('');
  countLine.textContent =
    filtered.length + ' of ' + DEALS.length + ' deals' +
    (state.text ? ' matching “' + state.text + '”' : '') +
    (state.category !== 'All categories' ? ' · ' + state.category : '') +
    (state.store !== 'All stores' ? ' · ' + state.store : '') +
    (state.minDiscount ? ' · ' + state.minDiscount + '% off or more' : '');
  emptyBox.hidden = filtered.length !== 0;
  grid.hidden = filtered.length === 0;
}

function renderDetail() {
  const match = window.location.hash.match(/^#\/deal\/([\w-]+)$/);
  if (!match) {
    detailBox.hidden = true;
    detailBox.innerHTML = '';
    return;
  }
  const deal = DEALS.find((d) => d.id === match[1]);
  if (!deal) {
    detailBox.hidden = true;
    detailBox.innerHTML = '';
    return;
  }
  const v = VERDICTS[deal.verdict];
  detailBox.innerHTML =
    '<div class="detail-inner">' +
    '<a class="back" href="#">← All deals</a>' +
    '<span class="tag">' + deal.category + '</span> ' +
    '<span class="store">' + deal.store + '</span>' +
    '<h2>' + deal.name + '</h2>' +
    '<div class="prices big"><span class="sale">' + money(deal.sale) + '</span>' +
    '<span class="usual">' + money(deal.usual) + '</span>' +
    '<span class="save">you save ' + money(saved(deal)) + ' (' + pct(deal) + '%)</span></div>' +
    '<p><strong>' + v.label + ':</strong> ' + deal.evidence + '</p>' +
    '<p>' + deal.note + '</p>' +
    '<p class="source">Price read at ' + deal.source + '. Checked ' + CHECKED_AT + '.</p>' +
    '<a class="buy big-buy" href="' + deal.link + '" target="_blank" rel="noopener">View this deal at ' + deal.store + ' ↗</a>' +
    '</div>';
  detailBox.hidden = false;
}

function renderStats() {
  const total = DEALS.reduce((sum, d) => sum + saved(d), 0);
  const best = DEALS.slice().sort((a, b) => pct(b) - pct(a))[0];
  totalSaved.textContent = money(total);
  topDeal.textContent = best.name + ' — ' + pct(best) + '% off at ' + best.store;
}

function fillSelects() {
  categoryBox.innerHTML = CATEGORIES.map(
    (c) => '<option value="' + c + '">' + c + '</option>',
  ).join('');
  storeBox.innerHTML = STORES.map(
    (s) => '<option value="' + s + '">' + s + '</option>',
  ).join('');
}

function currentState() {
  return {
    text: searchBox.value.trim().toLowerCase(),
    category: categoryBox.value,
    store: storeBox.value,
    minDiscount: Number(discountBox.value),
    sort: sortBox.value,
  };
}

function onControlChange() {
  writeState(currentState());
  renderList();
}

searchBox.addEventListener('input', onControlChange);
categoryBox.addEventListener('change', onControlChange);
storeBox.addEventListener('change', onControlChange);
discountBox.addEventListener('change', onControlChange);
sortBox.addEventListener('change', onControlChange);
window.addEventListener('hashchange', renderDetail);

fillSelects();
renderStats();
renderList();
renderDetail();
document.getElementById('checked-note').textContent = CHECKED_NOTE;
document.getElementById('checked-at').textContent = CHECKED_AT;
