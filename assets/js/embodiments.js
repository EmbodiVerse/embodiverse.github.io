import {benchmarkCatalog} from '../data/task-gallery.js?v=81ca5b700f2a';
import {createShowroom} from './showroom.js?v=fa2565ce9f52';
import {createCatalogPreview} from './catalog-preview.js';
const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
const escapeHTML = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const bodyPageSize = 30;
const state = {data:null, bodyQuery:'', bodyLimit:bodyPageSize};
let bodyById = new Map();
const showroom = createShowroom({categoryLabel});
const catalogPreview = createCatalogPreview($('#body-grid'));
function categoryLabel(domain, subcategory) {
  const category = state.data?.taxonomy?.find(item => item.name === domain);
  return `<span class="category-label" title="${escapeHTML(category?.description || domain)}" style="--cat-color:var(--${domain.toLowerCase()})"><span class="filter-dot"></span>${escapeHTML(domain)}</span>${subcategory ? `<span class="subcategory-label">${escapeHTML(subcategory)}</span>` : ''}`;
}

function bodyPreview(body) {
  return body.sphereModel ? `<span class="body-preview" data-preview-body="${escapeHTML(body.id)}" aria-hidden="true" aria-busy="true"><span class="body-preview-status">Preparing 3D</span></span><span class="body-3d-tag" aria-hidden="true">3D</span>` : body.image ? `<img src="${escapeHTML(body.image)}" alt="${escapeHTML(body.name)} project rendering" loading="lazy" decoding="async"><span class="body-3d-tag" aria-hidden="true">Image preview</span>` : '<span class="body-preview-missing" aria-hidden="true">3D coming soon</span>';
}

function matches(item, query) {
  const text = [item.id, item.name, item.description, item.goal, item.category, item.bodyName, item.subcategory].filter(Boolean).join(' ').toLowerCase();
  return query.toLowerCase().trim().split(/\s+/).every(term => text.includes(term));
}

function renderBodies() {
  const bodies = state.data.embodiments.filter(body => matches(body, state.bodyQuery));
  const shown = bodies.slice(0, state.bodyLimit);
  const total = !state.bodyQuery.trim() ? 'all' : bodies.length;
  $('#body-count').textContent = `${shown.length} of ${total} embodiments`;
  $('#body-grid').innerHTML = shown.length ? shown.map(body => `<button class="body-card" data-body="${escapeHTML(body.id)}" aria-label="Explore ${escapeHTML(body.name)}${body.sphereModel?' in 3D':' (3D model coming soon)'}"><div class="body-card-media"><span class="body-card-id">${escapeHTML(body.id)}</span>${bodyPreview(body)}<span class="body-arrow" aria-hidden="true">↗</span></div><div class="body-card-info"><h3>${escapeHTML(body.name)}</h3></div></button>`).join('') : `<div class="empty-state"><strong>No embodiments found</strong>Try another name or ID.<br><button id="reset-bodies">Clear search</button></div>`;
  $('#body-more').hidden = shown.length >= bodies.length;
  $$('#body-grid [data-body]').forEach(button => button.addEventListener('click', () => openBody(button.dataset.body, button)));
  $('#reset-bodies')?.addEventListener('click', () => { state.bodyQuery = ''; $('#body-search').value = ''; state.bodyLimit = bodyPageSize; renderBodies(); });
  catalogPreview.setBodies(shown);
  showroom.prioritize(shown);
  $$('#body-grid [data-body]').forEach(button=>{
    const preload=()=>showroom.preload(bodyById.get(button.dataset.body));
    button.addEventListener('pointerenter',preload,{once:true});
    button.addEventListener('focus',preload,{once:true});
  });
}

function openBody(id, trigger) {
  const body = bodyById.get(id);
  if (!body) return;
  showroom.open(body, state.data.embodiments, trigger);
}

async function loadCatalog() {
  try {
    $('#app-error').hidden = true;
    const data = benchmarkCatalog;
    if (!Array.isArray(data.embodiments) || !Array.isArray(data.tasks)) throw new Error('Invalid catalog');
    state.data = data;
    bodyById = new Map(data.embodiments.map(body => [body.id, body]));
    showroom.prepare(data.embodiments);
    renderBodies();
  } catch (error) {
    $('#app-error').hidden = false;
    $('#body-count').textContent = 'Catalog unavailable';
    console.error(error);
  }
}
$('#body-search').addEventListener('input', event => { state.bodyQuery = event.target.value; state.bodyLimit = bodyPageSize; if (state.data) renderBodies(); });
$('#body-more').addEventListener('click', () => { const oldLimit = state.bodyLimit; state.bodyLimit += bodyPageSize; renderBodies(); $$('#body-grid .body-card')[oldLimit]?.focus({ preventScroll: true }); });
$('#retry-load').addEventListener('click', loadCatalog);
loadCatalog();
