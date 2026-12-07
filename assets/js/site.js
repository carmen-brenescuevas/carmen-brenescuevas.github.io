/* =========================================================================
   Carmen Brenes-Cuevas — site script (vanilla JS, no build step)
   - Loads all content from /content/*.json
   - Renders the shared header/footer and each page (data-page on <body>)
   - Language switch (EN/ES), accessibility "calm mode", zone-change burst
   Agents: do NOT put content in this file. Content lives in /content.
   See docs/CONTENT_MODEL.md and AGENTS.md.
   ========================================================================= */

const PAGE = document.body.dataset.page || 'home';
const ROOT = document.documentElement;
const ME_MATCH = 'Brenes'; // used to highlight Carmen in author lists

const store = {
  get(k) { try { return window.localStorage.getItem(k); } catch (e) { return null; } },
  set(k, v) { try { window.localStorage.setItem(k, v); } catch (e) { /* storage unavailable */ } }
};

const state = { lang: 'en', calm: false, dict: {}, i18n: {}, data: {}, projectFilter: 'all' };

/* ---------- helpers ---------- */
async function loadJSON(path) {
  const res = await fetch(path, { cache: 'no-cache' });
  if (!res.ok) throw new Error('Could not load ' + path);
  return res.json();
}
function esc(v) {
  return String(v == null ? '' : v).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}
/** Pick the current language from a bilingual object {en, es}; strings pass through. */
function L(v) {
  if (v == null) return '';
  if (typeof v === 'string') return v;
  return v[state.lang] || v.en || '';
}
/** Look up an interface string by dotted path in the current i18n file. */
function T(path) {
  const v = path.split('.').reduce((o, k) => (o == null ? undefined : o[k]), state.i18n);
  return v == null ? path : v;
}
function isPlaceholder(text) { return typeof text === 'string' && text.trim().startsWith('['); }
const ICON = {
  arrow: '<svg width="16" height="16" viewBox="0 0 18 18" aria-hidden="true"><path d="M3 9h11M10 5l4 4-4 4" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  back: '<svg width="16" height="16" viewBox="0 0 18 18" aria-hidden="true"><path d="M15 9H4M8 5 4 9l4 4" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  up: '<svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path d="M8 13V3M4 7l4-4 4 4" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  lock: '<svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true"><rect x="2.5" y="6" width="9" height="6.5" rx="1.5" fill="none" stroke="currentColor" stroke-width="1.3"/><path d="M4.5 6V4.5a2.5 2.5 0 0 1 5 0V6" fill="none" stroke="currentColor" stroke-width="1.3"/></svg>',
  a11y: '<svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10.5" fill="none" stroke="currentColor" stroke-width="1.6"/><circle cx="12" cy="6.8" r="1.7" fill="currentColor"/><path d="M6.5 9.5l5.5 1.1 5.5-1.1M12 10.6v4M12 14.6l-2.6 4.6M12 14.6l2.6 4.6" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  menu: '<svg width="22" height="22" viewBox="0 0 22 22" aria-hidden="true"><path d="M3 7h16M3 15c3-2 5-2 8 0s5 2 8 0" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
  close: '<svg width="18" height="18" viewBox="0 0 20 20" aria-hidden="true"><path d="M4 4l12 12M16 4 4 16" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
  logo: '<svg width="34" height="34" viewBox="0 0 34 34" aria-hidden="true"><circle cx="17" cy="17" r="16" fill="#0E2A36"/><path d="M5 19c3-3 5-3 8 0s5 3 8 0 5-3 8 0" fill="none" stroke="#9ED8CB" stroke-width="2" stroke-linecap="round"/><path d="M8 13c2.5-2 4.5-2 7 0" fill="none" stroke="#E2704F" stroke-width="2" stroke-linecap="round"/></svg>',
  linkedin: '<svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><rect x="2" y="2" width="20" height="20" rx="4" fill="#071A24"/><path d="M7 10v7M7 7v.1M11 17v-7M11 13c0-2 1.2-3 2.8-3S17 11 17 13v4" stroke="#F6A487" stroke-width="2" stroke-linecap="round" fill="none"/></svg>'
};
const NOTE_ICON = {
  shallow: '<svg width="26" height="26" viewBox="0 0 26 26" aria-hidden="true"><path d="M8 24c-1-6 2-10 0-18M13 24c0-5 2-8 1-14M18 24c1-6-2-9 0-16" stroke="#1F6F6B" stroke-width="2" fill="none" stroke-linecap="round"/></svg>',
  sunlit: '<svg width="26" height="26" viewBox="0 0 26 26" aria-hidden="true"><circle cx="13" cy="13" r="5" fill="#F6C76A"/><path d="M13 2v4M13 20v4M2 13h4M20 13h4M5 5l3 3M18 18l3 3M21 5l-3 3M8 18l-3 3" stroke="#F6C76A" stroke-width="1.8" stroke-linecap="round"/></svg>',
  twilight: '<svg width="26" height="26" viewBox="0 0 26 26" aria-hidden="true"><path d="M17 4a9 9 0 1 0 5 15A8 8 0 0 1 17 4z" fill="#9ED8CB"/></svg>',
  midnight: '<svg width="26" height="26" viewBox="0 0 26 26" aria-hidden="true"><circle cx="13" cy="13" r="11" fill="#F6E7A0" fill-opacity=".2"/><circle cx="13" cy="13" r="4" fill="#F6E7A0"/></svg>',
  abyss: '<svg width="26" height="26" viewBox="0 0 26 26" aria-hidden="true"><path d="M13 3v15M7 12l6 6 6-6" stroke="#9ED8CB" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M5 23h16" stroke="#9ED8CB" stroke-width="2" stroke-linecap="round"/></svg>'
};

function toast(msg) {
  const t = document.createElement('div');
  t.className = 'toast'; t.setAttribute('role', 'status'); t.textContent = msg;
  document.body.appendChild(t);
  setTimeout(() => t.remove(), 2200);
}
async function copyText(text) {
  try { await navigator.clipboard.writeText(text); return true; } catch (e) {
    const ta = document.createElement('textarea'); ta.value = text; document.body.appendChild(ta); ta.select();
    let ok = false; try { ok = document.execCommand('copy'); } catch (err) { ok = false; }
    ta.remove(); return ok;
  }
}

/* ---------- motifs (project illustrations, inline SVG so they can animate) ---------- */
const motifCache = new Map();
const GENERIC_MOTIF = 'assets/img/motifs/_generic.svg';
function motifSVG(url) {
  const src = url || GENERIC_MOTIF;
  if (!motifCache.has(src)) {
    motifCache.set(src, fetch(src).then((r) => (r.ok ? r.text() : Promise.reject(new Error(src))))
      .catch(() => (src === GENERIC_MOTIF ? '' : motifSVG(GENERIC_MOTIF))));
  }
  return motifCache.get(src);
}
function fillMotifs(root) {
  root.querySelectorAll('[data-motif]').forEach(async (el) => {
    const svg = await motifSVG(el.dataset.motif);
    el.innerHTML = String(svg).replace(/<script[\s\S]*?<\/script>/gi, '');
  });
}

/* ---------- lookups ---------- */
const topicLabel = (id) => { const t = state.data.topics.find((x) => x.id === id); return t ? L(t.label) : id; };
const projectById = (id) => state.data.projects.find((p) => p.id === id);
const projectsSorted = () => state.data.projects.slice().sort((a, b) => (a.order || 99) - (b.order || 99));
const projectHref = (p) => (p.page ? 'project.html?id=' + encodeURIComponent(p.id) : (PAGE === 'home' ? '#projects' : 'index.html#projects'));
const pubsSorted = (list) => list.slice().sort((a, b) => (b.year || 0) - (a.year || 0) || String(a.title).localeCompare(String(b.title)));

/* ---------- i18n application ---------- */
function applyI18n(root) {
  root.querySelectorAll('[data-i18n]').forEach((el) => {
    const v = T(el.dataset.i18n);
    if (typeof v === 'string') el.textContent = v;
  });
  root.querySelectorAll('[data-note]').forEach((el) => {
    const key = el.dataset.note;
    el.setAttribute('aria-label', T('noteLabel'));
    el.innerHTML = `${NOTE_ICON[key] || ''}<div><span class="label">${esc(T('noteLabel'))} · ${esc(T('zones.' + key + '.name'))}</span><p>${esc(T('zones.' + key + '.text'))}</p></div>`;
  });
}

/* ---------- calm mode (accessibility) ---------- */
function applyCalm() {
  const page = document.querySelector('.page');
  if (page) page.classList.toggle('calm', state.calm);
  ROOT.classList.toggle('is-calm', state.calm);
}

/* ---------- header & footer ---------- */
function navLinks() {
  const base = PAGE === 'home' ? '' : 'index.html';
  const items = [['about', '#about'], ['research', '#research'], ['projects', '#projects'], ['publications', 'publications.html'], ['teaching', '#teaching'], ['contact', '#contact']];
  return items.map(([k, href]) => {
    const url = href.startsWith('#') ? base + href : href;
    const current = (k === 'publications' && (PAGE === 'publications' || PAGE === 'publication')) || (k === 'projects' && PAGE === 'project');
    return `<a href="${url}"${current ? ' aria-current="page"' : ''}>${esc(T('nav.' + k))}</a>`;
  }).join('');
}
function renderSiteNotice() {
  document.querySelector('.site-notice')?.remove();
  if (!state.data.site.workInProgress) return;
  document.getElementById('site-header')?.insertAdjacentHTML('beforebegin', `
    <div class="site-notice">
      <p class="wrap">
        <span class="site-notice-icon" aria-hidden="true">!</span>
        <span><strong>${esc(T('siteNotice.title'))}</strong> ${esc(T('siteNotice.message'))}</span>
      </p>
    </div>`);
}
function renderHeader() {
  const h = document.getElementById('site-header');
  if (!h) return;
  const site = state.data.site;
  h.innerHTML = `
  <div class="wrap bar">
    <a class="brand" href="index.html" aria-label="${esc(site.name)}">${ICON.logo}<span><span class="full">${esc(site.name)}</span><span class="short">${esc(site.shortName || site.name)}</span></span></a>
    <nav class="nav-links" aria-label="${esc(T('navLabel'))}">${navLinks()}</nav>
    <div class="header-tools">
      <button type="button" class="icon-btn" id="a11y-btn" aria-haspopup="dialog" aria-expanded="false" aria-controls="a11y-panel" aria-label="${esc(T('a11y.btn'))}">${ICON.a11y}<span class="dot" aria-hidden="true"></span></button>
      <div class="lang-switch" role="group" aria-label="${esc(T('langLabel'))}">
        <button type="button" lang="en" data-lang="en" aria-pressed="${state.lang === 'en'}">EN</button>
        <button type="button" lang="es" data-lang="es" aria-pressed="${state.lang === 'es'}">ES</button>
      </div>
      <button type="button" class="menu-btn" id="menu-btn" aria-expanded="false" aria-controls="mobile-nav" aria-label="${esc(T('menu'))}"><span class="menu-icon" aria-hidden="true">${ICON.menu}</span><span>${esc(T('menu'))}</span></button>
    </div>
  </div>
  <nav class="mobile-nav" id="mobile-nav" aria-label="${esc(T('navLabel'))}">${navLinks()}</nav>
  <div class="a11y-panel" id="a11y-panel" role="dialog" aria-labelledby="a11y-title" aria-describedby="a11y-desc" hidden>
    <div class="head">
      <span aria-hidden="true" style="width:40px;height:40px;border-radius:50%;background:#DCEBE6;display:flex;align-items:center;justify-content:center;color:#0E2A36">${ICON.a11y}</span>
      <h2 id="a11y-title">${esc(T('a11y.title'))}</h2>
      <button type="button" class="close" data-close aria-label="${esc(T('a11y.close'))}">${ICON.close}</button>
    </div>
    <p id="a11y-desc">${esc(state.calm ? T('a11y.qOff') : T('a11y.q'))}</p>
    <p class="state">${esc(state.calm ? T('a11y.stateOff') : T('a11y.stateOn'))}</p>
    <div class="actions">
      <button type="button" class="btn btn-primary btn-small" id="calm-toggle" style="flex:1 1 auto">${esc(state.calm ? T('a11y.on') : T('a11y.off'))}</button>
      <button type="button" class="btn btn-ghost btn-small" data-close>${esc(T('a11y.keep'))}</button>
    </div>
    <p class="small">${esc(T('a11y.note'))}</p>
  </div>`;

  h.querySelectorAll('[data-lang]').forEach((b) => b.addEventListener('click', () => setLang(b.dataset.lang)));

  const menuBtn = h.querySelector('#menu-btn');
  const mobile = h.querySelector('#mobile-nav');
  const setMenu = (open) => {
    mobile.classList.toggle('open', open);
    menuBtn.setAttribute('aria-expanded', String(open));
    menuBtn.querySelector('.menu-icon').innerHTML = open ? ICON.close : ICON.menu;
  };
  menuBtn.addEventListener('click', () => setMenu(!mobile.classList.contains('open')));
  mobile.querySelectorAll('a').forEach((a) => a.addEventListener('click', () => setMenu(false)));
  const closeMenuOnEscape = (event) => {
    if (event.key === 'Escape' && mobile.classList.contains('open')) {
      setMenu(false);
      menuBtn.focus();
    }
  };
  menuBtn.addEventListener('keydown', closeMenuOnEscape);
  mobile.addEventListener('keydown', closeMenuOnEscape);

  const btn = h.querySelector('#a11y-btn');
  const panel = h.querySelector('#a11y-panel');
  const close = () => { panel.hidden = true; btn.setAttribute('aria-expanded', 'false'); btn.focus(); };
  btn.addEventListener('click', () => {
    const open = panel.hidden;
    panel.hidden = !open;
    btn.setAttribute('aria-expanded', String(open));
    if (open) panel.querySelector('#calm-toggle').focus();
  });
  panel.querySelectorAll('[data-close]').forEach((b) => b.addEventListener('click', close));
  panel.addEventListener('keydown', (e) => { if (e.key === 'Escape') close(); });
  panel.querySelector('#calm-toggle').addEventListener('click', () => {
    state.calm = !state.calm;
    store.set('cbc-calm', state.calm ? '1' : '0');
    applyCalm();
    renderHeader();
    document.getElementById('a11y-btn').focus();
  });
}
function renderFooter() {
  const f = document.getElementById('site-footer');
  if (!f) return;
  const site = state.data.site;
  const top = PAGE === 'home' ? '#top' : '#main';
  f.innerHTML = `<div class="wrap bar"><span>© ${esc(site.copyrightYear)} ${esc(site.name)} · ${esc(T('footer.langs'))}</span><a href="${top}">${esc(T('footer.back'))}${ICON.up}</a></div>`;
}

/* ---------- shared cards ---------- */
function projectCard(p) {
  const facts = [['audience', p.audience], ['role', p.role], ['team', p.team]]
    .map(([k, v]) => `<dt>${esc(T('projects.' + k))}</dt><dd>${esc(L(v))}</dd>`).join('');
  const action = p.page
    ? `<a class="btn btn-primary btn-small" href="${projectHref(p)}">${esc(T('projects.view'))}${ICON.arrow}</a>`
    : `<span class="soon">${esc(T('projects.soon'))}</span>`;
  return `<article class="project-card">
    <div class="art" style="background:${esc(p.tint || '#DCEBE6')}"><div class="motif" data-motif="${esc(p.motif || '')}"></div><span class="badge badge--${esc(p.status)}">${esc(T('projects.status.' + p.status))}</span></div>
    <div class="body">
      <div><span class="kind">${esc(L(p.type))}</span><h3>${esc(p.name)}</h3><span class="sub">${esc(L(p.subtitle))}</span></div>
      <p class="desc">${esc(L(p.summary))}</p>
      <dl class="facts">${facts}</dl>
      <div class="foot">${p.availability ? `<span class="avail">${p.availability === 'listed-online' ? ICON.arrow : ICON.lock}${esc(T('projects.availability.' + p.availability))}</span>` : ''}${action}</div>
    </div>
  </article>`;
}

function authorsHTML(list) {
  return (list || []).map((a) => (a.includes(ME_MATCH) ? `<strong>${esc(a)}</strong>` : esc(a))).join(', ');
}
/** APA-style citation built from the publication fields. */
function citation(p) {
  const a = p.authors || [];
  const authors = a.length > 1 ? a.slice(0, -1).join(', ') + ' & ' + a[a.length - 1] : (a[0] || '');
  const year = p.status === 'in-press' ? T('pub.inPressCitation') : p.year || 'n.d.';
  let s = `${authors} (${year}). ${p.title}.`;
  if (p.venue) {
    s += ` ${p.venue}`;
    if (p.volume) s += `, ${p.volume}`;
    if (p.issue) s += `(${p.issue})`;
    if (p.pages) s += `, ${p.pages}`;
    s += '.';
  }
  if (p.doi) s += ` https://doi.org/${p.doi}`; else if (p.url) s += ` ${p.url}`;
  return s;
}
function pubCard(p) {
  const year = p.year || '—';
  const tags = (p.topics || []).map((id) => `<a class="tag" href="publications.html?topic=${encodeURIComponent(id)}">${esc(topicLabel(id))}</a>`).join('');
  const projs = (p.projects || []).map((id) => { const pr = projectById(id); return pr ? `<a class="tag tag--project" href="${projectHref(pr)}">${esc(pr.name)}</a>` : ''; }).join('');
  const status = p.status && p.status !== 'published' ? `<span>${esc(T('pub.status.' + p.status))}</span>` : '';
  const actions = [
    p.doi ? `<a class="pub-btn" href="https://doi.org/${esc(p.doi)}" target="_blank" rel="noopener">${esc(T('pub.doi'))}</a>` : '',
    p.pdf ? `<a class="pub-btn" href="${esc(p.pdf)}" target="_blank" rel="noopener">${esc(T('pub.pdf'))}</a>` : '',
    p.poster ? `<a class="pub-btn" href="${esc(p.poster)}" target="_blank" rel="noopener">${esc(T('pub.poster'))}</a>` : '',
    !p.doi && p.url ? `<a class="pub-btn" href="${esc(p.url)}" target="_blank" rel="noopener">${esc(T('pub.link'))}</a>` : '',
    `<a class="pub-btn pub-btn--solid" href="publication.html?id=${encodeURIComponent(p.id)}">${esc(T('pub.details'))}</a>`,
    `<button type="button" class="pub-btn" data-cite="${esc(p.id)}">${esc(T('pub.copy'))}</button>`
  ].join('');
  return `<article class="pub-card">
    <div class="yr">${esc(year)}</div>
    <div class="main">
      <div class="meta"><span class="type">${esc(T('pub.types.' + p.type))}</span>${p.openAccess ? `<span class="oa">${esc(T('pub.openAccess'))}</span>` : ''}${status}</div>
      <h3><a href="publication.html?id=${encodeURIComponent(p.id)}">${esc(p.title)}</a></h3>
      <p class="authors">${authorsHTML(p.authors)}</p>
      ${p.venue ? `<p class="venue">${esc(p.venue)}</p>` : ''}
      ${tags || projs ? `<div class="tags">${projs}${tags}</div>` : ''}
      <div class="actions">${actions}</div>
    </div>
  </article>`;
}
function wireCitations(root) {
  root.querySelectorAll('[data-cite]').forEach((b) => b.addEventListener('click', async () => {
    const p = state.data.publications.find((x) => x.id === b.dataset.cite);
    if (p && await copyText(citation(p))) toast(T('pub.copied'));
  }));
}

/* ---------- HOME ---------- */
function renderHome() {
  document.title = T('meta.homeTitle');
  const site = state.data.site;
  document.getElementById('location').textContent = L(site.location);

  // featured fan
  const featured = projectsSorted().filter((p) => p.featured).slice(0, 3);
  document.getElementById('fan').innerHTML = featured.map((p) => `<a class="fan-card" href="${projectHref(p)}"><div class="art" style="background:${esc(p.tint)}"><div class="motif" data-motif="${esc(p.motif || '')}"></div></div><div class="txt"><span class="name">${esc(p.name)}</span><span class="sub">${esc(L(p.tagline))}</span></div></a>`).join('');

  const mobileFeatured = document.getElementById('mobile-featured');
  if (mobileFeatured && featured.length) {
    mobileFeatured.href = projectHref(featured[0]);
    mobileFeatured.textContent = T('hero.mobileFeatured') + ': ' + featured[0].name;
    mobileFeatured.hidden = false;
  }

  // currents
  document.getElementById('currents').innerHTML = T('currents.items').map((c) => `<a class="current" href="${esc(c.href)}"><span class="num">${esc(c.num)}</span><span class="title">${esc(c.title)}</span><span class="text">${esc(c.text)}</span><span class="go">${esc(c.link)}${ICON.arrow}</span></a>`).join('');

  const portrait = document.getElementById('portrait');
  if (site.portrait?.src) {
    const { src, alt, caption, note } = site.portrait;
    portrait.hidden = false;
    portrait.innerHTML = `<img src="${esc(src)}" alt="${esc(L(alt))}" fetchpriority="high">`
      + (caption ? `<figcaption>${esc(L(caption))}${note ? `<small>${esc(L(note))}</small>` : ''}</figcaption>` : '');
  }
  document.getElementById('networks').innerHTML = (site.networks || []).map(({ label, url }) => {
    return `<li><a class="dashed-pill" href="${esc(url)}" target="_blank" rel="noopener noreferrer">${esc(L(label))}</a></li>`;
  }).join('');

  // logbook
  document.getElementById('logbook').innerHTML = state.data.trajectory.map((e) => {
    const cls = ['log-item', e.track === 'side' ? 'side' : '', e.milestone ? 'milestone' : ''].join(' ');
    const flag = e.track === 'side' ? `<span class="flag">${esc(T('about.earlierPath'))}</span>` : (e.milestone ? `<span class="flag">${esc(T('about.milestone'))}</span>` : '');
    const detail = esc(L(e.detail));
    return `<li class="${cls}"><span class="dot" aria-hidden="true"></span><div class="body"><span class="period">${esc(e.period)}</span><span class="title">${esc(L(e.title))}</span><span class="detail">${e.url ? `<a href="${esc(e.url)}">${detail}</a>` : detail}</span>${flag}</div></li>`;
  }).join('');

  // research lines → filtered publications
  document.getElementById('lines').innerHTML = T('research.lines').map((r, i) => `<a class="line" href="publications.html?topic=${encodeURIComponent(r.topic)}"><svg width="44" height="44" viewBox="0 0 44 44" aria-hidden="true"><circle cx="22" cy="22" r="20" fill="none" stroke="#BFE7DE" stroke-width="1.3"/><circle cx="22" cy="22" r="${4 + i * 2}" fill="#F6A487"/><path d="M6 26c5-4 10-4 16 0s11 4 16 0" fill="none" stroke="#BFE7DE" stroke-width="1.3"/></svg><h3>${esc(r.title)}</h3><p>${esc(r.text)}</p><span class="more">${esc(T('nav.publications'))} →</span></a>`).join('');

  // selected publications
  const sel = pubsSorted(state.data.publications.filter((p) => p.selected)).slice(0, 4);
  const selEl = document.getElementById('pubs-selected');
  selEl.innerHTML = sel.map(pubCard).join('') + (sel.some((p) => p.placeholder) ? `<p style="font-family:var(--font-mono);font-size:12.5px;color:var(--seafoam-2)">${esc(T('research.placeholderNote'))}</p>` : '');
  wireCitations(selEl);

  // projects + filters
  renderProjectGrid();

  // teaching
  document.getElementById('teach-cols').innerHTML = state.data.teaching.map((c) => `<div class="teach-col"><h3>${esc(L(c.title))}</h3><ul>${c.items.map((i) => {
    const label = esc(L(i));
    return `<li>${i.url ? `<a href="${esc(i.url)}">${label}</a>` : label}</li>`;
  }).join('')}</ul></div>`).join('');

  // contact
  const li = site.links.linkedin;
  document.getElementById('hero-linkedin').innerHTML = li
    ? `<a class="btn btn-ghost hero-linkedin" href="${esc(li)}" target="_blank" rel="noopener" aria-label="${esc(T('contact.btn'))}" title="${esc(T('contact.btn'))}">${ICON.linkedin}</a>`
    : '';
  document.getElementById('linkedin').innerHTML = li
    ? `<a class="btn btn-coral" href="${esc(li)}" target="_blank" rel="noopener">${esc(T('contact.btn'))}</a>`
    : `<a class="btn btn-coral" href="#contact" aria-describedby="li-note">${esc(T('contact.btn'))}</a><span class="li-note" id="li-note">${esc(T('contact.linkedinMissing'))}</span>`;
  const profiles = [['ORCID', site.links.orcid], ['Google Scholar', site.links.googleScholar], ['ResearchGate', site.links.researchGate], [T('contact.institutionalPage'), site.links.institutionalPage]];
  document.getElementById('profiles').innerHTML = profiles.map(([name, url]) => (url
    ? `<li><a class="dashed-pill" style="border-style:solid;text-decoration:none;display:inline-flex" href="${esc(url)}" target="_blank" rel="noopener">${esc(name)}</a></li>`
    : `<li class="dashed-pill">${esc(name)} · ${esc(T('tbc'))}</li>`)).join('');

  fillMotifs(document);
}
function renderProjectGrid() {
  const all = projectsSorted();
  const cats = ['all', 'tabletop', 'cards', 'other', 'research'].filter((c) => c === 'all' || all.some((p) => p.category === c));
  const f = document.getElementById('project-filters');
  f.setAttribute('aria-label', T('projects.filterLabel'));
  f.innerHTML = `<span class="mono-label" style="margin-right:6px">${esc(T('projects.filterBy'))}</span>` + cats.map((c) => {
    const n = c === 'all' ? all.length : all.filter((p) => p.category === c).length;
    return `<button type="button" class="chip" data-cat="${c}" aria-pressed="${state.projectFilter === c}">${esc(T('projects.categories.' + c))} <span class="count">${n}</span></button>`;
  }).join('');
  f.querySelectorAll('[data-cat]').forEach((b) => b.addEventListener('click', () => { state.projectFilter = b.dataset.cat; renderProjectGrid(); }));
  const shown = state.projectFilter === 'all' ? all : all.filter((p) => p.category === state.projectFilter);
  const grid = document.getElementById('project-grid');
  grid.innerHTML = shown.map(projectCard).join('');
  fillMotifs(grid);
}

/* Zone change: bubbles + depth notice (home only) */
function setupBurst() {
  const burst = document.getElementById('burst');
  if (!burst) return;
  let zone; let raf = 0; let timer;
  const check = () => {
    raf = 0;
    const mid = window.innerHeight / 2;
    let z = null;
    document.querySelectorAll('[data-zone]').forEach((el) => {
      if (z !== null) return;
      const r = el.getBoundingClientRect();
      if (r.top <= mid && r.bottom > mid) z = Number(el.dataset.zone);
    });
    if (z === null) return;
    if (zone === undefined) { zone = z; return; }
    if (z === zone) return;
    const dir = z > zone ? '↓' : '↑';
    zone = z;
    if (state.calm) return;
    burst.querySelector('.arrow').textContent = dir;
    burst.querySelector('.txt').textContent = T('depth.' + z);
    burst.hidden = true; void burst.offsetWidth; burst.hidden = false; // restart CSS animations
    clearTimeout(timer);
    timer = setTimeout(() => { burst.hidden = true; }, 1650);
  };
  window.addEventListener('scroll', () => { if (!raf) raf = requestAnimationFrame(check); }, { passive: true });
  check();
}

/* ---------- PROJECT PAGE ---------- */
function renderProject() {
  const id = new URLSearchParams(location.search).get('id');
  const p = projectById(id);
  const main = document.getElementById('main');
  if (!p) {
    document.title = T('meta.projectTitle') + ' — ' + state.data.site.name;
    main.innerHTML = `<section class="inner-hero"><div class="wrap stack"><h1 class="smaller">${esc(T('projectPage.notFound'))}</h1><a class="btn btn-primary" href="index.html#projects">${ICON.back}${esc(T('projectPage.all'))}</a></div></section>`;
    return;
  }
  document.title = `${p.name} — ${state.data.site.name}`;
  const pg = p.page || {};
  const sorted = projectsSorted();
  const next = sorted[(sorted.indexOf(p) + 1) % sorted.length];
  const relatedPubs = pubsSorted(state.data.publications.filter((x) => (x.projects || []).includes(p.id)));
  const li = state.data.site.links.linkedin || 'index.html#contact';
  const access = pg.resourceLink
    ? `<a class="btn btn-coral" href="${esc(pg.resourceLink.url)}" target="_blank" rel="noopener">${esc(L(pg.resourceLink.label))}${ICON.arrow}</a>`
    : p.availability === 'downloadable' && p.download
    ? `<a class="btn btn-coral" href="${esc(p.download)}" download>${esc(T('projectPage.download'))}</a>`
    : `<button type="button" class="btn btn-ghost" disabled aria-describedby="dl-note" style="color:#BFD3D0;border-color:rgba(158,216,203,.4)">${ICON.lock}${esc(T('projectPage.dlUnavailable'))}</button><p id="dl-note" style="font-size:13.5px;line-height:1.5;color:#BFD3D0">${esc(T('projectPage.dlNote'))}</p>`;
  const sections = [];
  if (pg.whatItIs) sections.push(`<section><h2 class="h2-inner">${esc(T('projectPage.whatItIs'))}</h2><p class="lead">${esc(L(pg.whatItIs))}</p></section>`);
  if (pg.pieces && pg.pieces.length) sections.push(`<div class="pieces">${pg.pieces.map((x, i) => `<div class="piece"><span class="num">0${i + 1}</span><h3>${esc(L(x.title))}</h3><p>${esc(L(x.text))}</p></div>`).join('')}</div>`);
  if (pg.purpose) sections.push(`<section><h2 class="h2-inner">${esc(T('projectPage.purpose'))}</h2><p class="${isPlaceholder(L(pg.purpose)) ? 'dashed-box' : 'lead'}">${esc(L(pg.purpose))}</p></section>`);
  if (pg.gallery?.length) {
    const figures = pg.gallery.map(({ src, alt, caption, source }) => {
      const attribution = source ? `<span class="gallery-source"><a href="${esc(source.url)}" target="_blank" rel="noopener">${esc(L(source.label))}</a> · <a href="${esc(source.licenseUrl)}" target="_blank" rel="license noopener">${esc(source.license)}</a></span>` : '';
      return `<figure><img src="${esc(src)}" alt="${esc(L(alt))}" loading="lazy"><figcaption>${esc(L(caption))}${attribution}</figcaption></figure>`;
    });
    sections.push(`<section><h2 class="h2-inner">${esc(T('projectPage.gallery'))}</h2><div class="gallery">${figures.join('')}</div></section>`);
  } else if (pg.photosPending) {
    sections.push(`<p class="dashed-box">${esc(T('projectPage.photosPending'))}</p>`);
  }
  if (pg.credits && pg.credits.length) sections.push(`<section><h2 class="h2-inner">${esc(T('projectPage.credits'))}</h2><ul class="credits">${pg.credits.map((c) => `<li><span class="role">${esc(L(c.role))}</span><span>${esc(c.who)}</span></li>`).join('')}</ul></section>`);
  if (relatedPubs.length) sections.push(`<section><h2 class="h2-inner">${esc(T('projectPage.relatedPubs'))}</h2><div class="pub-list">${relatedPubs.map(pubCard).join('')}</div></section>`);
  if (!p.page) sections.push(`<p class="dashed-box">${esc(T('projectPage.noPage'))}</p>`);
  if (pg.links && pg.links.length) sections.push(`<div style="display:flex;flex-wrap:wrap;gap:10px">${pg.links.map((l) => `<a class="btn btn-ghost btn-small" href="${esc(l.url)}" target="_blank" rel="noopener">${esc(L(l.label))}</a>`).join('')}</div>`);

  main.innerHTML = `
  <section class="inner-hero">
    <div class="wrap stack" style="gap:34px">
      <nav class="crumbs" aria-label="${esc(T('projectPage.crumbLabel'))}"><ol><li><a href="index.html">${esc(T('nav.home'))}</a></li><li aria-hidden="true">/</li><li><a href="index.html#projects">${esc(T('nav.projects'))}</a></li><li aria-hidden="true">/</li><li aria-current="page">${esc(p.name)}</li></ol></nav>
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(min(440px,100%),1fr));gap:48px;align-items:center">
        <div class="stack">
          <div style="display:flex;flex-wrap:wrap;gap:8px"><span class="badge badge--${esc(p.status)}">${esc(T('projects.status.' + p.status))}</span><span class="tag">${esc(L(p.type))}</span>${(p.topics || []).map((t) => `<a class="tag" href="publications.html?topic=${encodeURIComponent(t)}">${esc(topicLabel(t))}</a>`).join('')}</div>
          <h1>${esc(p.name)}</h1>
          ${pg.lede ? `<p class="lede">${esc(L(pg.lede))}</p>` : `<p class="lede">${esc(L(p.subtitle))}</p>`}
          <p class="lead" style="max-width:600px">${esc(L(p.summary))}</p>
        </div>
        <div class="motif" data-motif="${esc(p.motif || '')}" style="max-width:380px;justify-self:center;width:100%"></div>
      </div>
    </div>
  </section>
  <section class="inner-body">
    <div class="wrap two-col">
      <div class="main">${sections.join('')}</div>
      <aside aria-label="${esc(T('projectPage.facts'))}">
        <div class="panel-dark">
          <h2 class="mono-label" style="color:var(--seafoam)">${esc(T('projectPage.facts'))}</h2>
          <dl>
            <div><dt>${esc(T('projects.audience'))}</dt><dd>${esc(L(p.audience))}</dd></div>
            <div><dt>${esc(T('projectPage.format'))}</dt><dd>${esc(L(p.type))}</dd></div>
            <div><dt>${esc(T('projects.role'))}</dt><dd>${esc(L(p.role))}</dd></div>
            <div><dt>${esc(T('projects.team'))}</dt><dd>${esc(L(p.team))}</dd></div>
            <div><dt>${esc(T('projectPage.status'))}</dt><dd>${esc(T('projects.status.' + p.status))}</dd></div>
            ${p.availability ? `<div><dt>${esc(T('projectPage.availability'))}</dt><dd>${esc(T('projects.availability.' + p.availability))}</dd></div>` : ''}
          </dl>
          ${p.availability ? access : ''}
          <a class="btn btn-coral" href="${esc(li)}"${state.data.site.links.linkedin ? ' target="_blank" rel="noopener"' : ''}>${esc(T('projectPage.ask'))}</a>
        </div>
      </aside>
    </div>
  </section>
  <section class="pager"><div class="wrap bar">
    <a href="index.html#projects" style="font-weight:600;display:inline-flex;align-items:center;gap:10px;min-height:44px">${ICON.back}${esc(T('projectPage.all'))}</a>
    ${next && next !== p ? `<a class="next" href="${projectHref(next)}"><span class="mono-label">${esc(T('projectPage.next'))}</span><span class="name">${esc(next.name)} →</span></a>` : ''}
  </div></section>`;
  fillMotifs(main);
  wireCitations(main);
}

/* ---------- PUBLICATIONS PAGE ---------- */
function renderPublications() {
  document.title = `${T('meta.publicationsTitle')} — ${state.data.site.name}`;
  const params = new URLSearchParams(location.search);
  const f = { q: params.get('q') || '', year: params.get('year') || '', type: params.get('type') || '', topic: params.get('topic') || '', project: params.get('project') || '' };
  const pubs = state.data.publications;
  const years = [...new Set(pubs.map((p) => p.year).filter(Boolean))].sort((a, b) => b - a);
  const types = [...new Set(pubs.map((p) => p.type))];
  const topics = state.data.topics.filter((t) => pubs.some((p) => (p.topics || []).includes(t.id)) || t.id === f.topic);
  const projects = projectsSorted().filter((pr) => pubs.some((p) => (p.projects || []).includes(pr.id)) || pr.id === f.project);
  const opt = (v, label, cur) => `<option value="${esc(v)}"${String(cur) === String(v) ? ' selected' : ''}>${esc(label)}</option>`;
  const main = document.getElementById('main');
  main.innerHTML = `
  <section class="inner-hero">
    <div class="wrap stack" style="gap:24px">
      <nav class="crumbs" aria-label="${esc(T('projectPage.crumbLabel'))}"><ol><li><a href="index.html">${esc(T('nav.home'))}</a></li><li aria-hidden="true">/</li><li aria-current="page">${esc(T('pub.allTitle'))}</li></ol></nav>
      <p class="depth-label">−50 m · ${esc(T('nav.research'))}</p>
      <h1 class="smaller">${esc(T('pub.allTitle'))}</h1>
      <p class="lead" style="max-width:720px">${esc(T('pub.allIntro'))}</p>
    </div>
  </section>
  <section class="inner-body">
    <div class="wrap stack" style="gap:30px">
      <form class="pub-tools" id="pub-tools" role="search" onsubmit="return false">
        <div class="field"><label for="f-q">${esc(T('pub.search'))}</label><input id="f-q" type="search" value="${esc(f.q)}" placeholder="${esc(T('pub.searchPlaceholder'))}"></div>
        <div class="field"><label for="f-topic">${esc(T('pub.filterTopic'))}</label><select id="f-topic">${opt('', T('pub.any'), f.topic)}${topics.map((t) => opt(t.id, L(t.label), f.topic)).join('')}</select></div>
        <div class="field"><label for="f-type">${esc(T('pub.filterType'))}</label><select id="f-type">${opt('', T('pub.any'), f.type)}${types.map((t) => opt(t, T('pub.types.' + t), f.type)).join('')}</select></div>
        <div class="field"><label for="f-year">${esc(T('pub.filterYear'))}</label><select id="f-year">${opt('', T('pub.any'), f.year)}${years.map((y) => opt(y, y, f.year)).join('')}</select></div>
        <div class="field"><label for="f-project">${esc(T('pub.filterProject'))}</label><select id="f-project">${opt('', T('pub.any'), f.project)}${projects.map((p) => opt(p.id, p.name, f.project)).join('')}</select></div>
        <button type="button" class="btn btn-ghost btn-small" id="f-clear">${esc(T('pub.clear'))}</button>
      </form>
      <p class="pub-count" id="pub-count" role="status"></p>
      <div id="pub-results" class="stack" style="gap:40px"></div>
    </div>
  </section>`;

  const read = () => ({ q: main.querySelector('#f-q').value.trim(), topic: main.querySelector('#f-topic').value, type: main.querySelector('#f-type').value, year: main.querySelector('#f-year').value, project: main.querySelector('#f-project').value });
  const draw = () => {
    const c = read();
    const qs = new URLSearchParams();
    Object.entries(c).forEach(([k, v]) => { if (v) qs.set(k, v); });
    history.replaceState(null, '', location.pathname + (qs.toString() ? '?' + qs : ''));
    const q = c.q.toLowerCase();
    const list = pubsSorted(pubs.filter((p) => (!c.topic || (p.topics || []).includes(c.topic))
      && (!c.type || p.type === c.type)
      && (!c.year || String(p.year) === c.year)
      && (!c.project || (p.projects || []).includes(c.project))
      && (!q || [p.title, p.venue, (p.authors || []).join(' ')].join(' ').toLowerCase().includes(q))));
    main.querySelector('#pub-count').textContent = list.length === 1 ? T('pub.countOne') : T('pub.count').replace('{n}', list.length);
    const groups = new Map();
    list.forEach((p) => {
      const key = p.status === 'in-press' ? 'in-press' : p.year || 0;
      if (!groups.has(key)) groups.set(key, []);
      groups.get(key).push(p);
    });
    const section = (label, items) => `<section class="year-group"><h2>${esc(label)}</h2><div class="pub-list">${items.map(pubCard).join('')}</div></section>`;
    const inPress = groups.get('in-press');
    groups.delete('in-press');
    const sections = [...groups.keys()].sort((a, b) => b - a)
      .map((year) => section(year || T('pub.yearUnknown'), groups.get(year)));
    if (inPress) sections.unshift(section(T('pub.inPressGroup'), inPress));
    const res = main.querySelector('#pub-results');
    res.innerHTML = list.length
      ? sections.join('')
      : `<p class="dashed-box">${esc(T('pub.none'))}</p>`;
    wireCitations(res);
  };
  main.querySelectorAll('#pub-tools input, #pub-tools select').forEach((el) => el.addEventListener('input', draw));
  main.querySelector('#f-clear').addEventListener('click', () => { main.querySelectorAll('#pub-tools input, #pub-tools select').forEach((el) => { el.value = ''; }); draw(); });
  draw();
}

/* ---------- PUBLICATION PAGE ---------- */
function renderPublication() {
  const id = new URLSearchParams(location.search).get('id');
  const p = state.data.publications.find((x) => x.id === id);
  const main = document.getElementById('main');
  if (!p) {
    document.title = `${T('meta.publicationTitle')} — ${state.data.site.name}`;
    main.innerHTML = `<section class="inner-hero"><div class="wrap stack"><h1 class="smaller">${esc(T('pub.notFound'))}</h1><a class="btn btn-primary" href="publications.html">${ICON.back}${esc(T('pub.backToAll'))}</a></div></section>`;
    return;
  }
  document.title = `${p.title} — ${state.data.site.name}`;
  const related = (p.projects || []).map(projectById).filter(Boolean);
  const links = [
    p.doi ? `<a class="btn btn-primary btn-small" href="https://doi.org/${esc(p.doi)}" target="_blank" rel="noopener">${esc(T('pub.doi'))}: ${esc(p.doi)}</a>` : '',
    p.pdf ? `<a class="btn btn-ghost btn-small" href="${esc(p.pdf)}" target="_blank" rel="noopener">${esc(T('pub.pdf'))}</a>` : '',
    p.poster ? `<a class="btn btn-ghost btn-small" href="${esc(p.poster)}" target="_blank" rel="noopener">${esc(T('pub.poster'))}</a>` : '',
    p.url ? `<a class="btn btn-ghost btn-small" href="${esc(p.url)}" target="_blank" rel="noopener">${esc(T('pub.link'))}</a>` : ''
  ].join('');
  const fig = p.figure && p.figure.src
    ? `<section><h2 class="h2-inner">${esc(T('pub.figure'))}</h2><figure style="margin:0;display:flex;flex-direction:column;gap:10px"><img src="${esc(p.figure.src)}" alt="${esc(L(p.figure.alt))}" style="border-radius:16px;background:#fff;border:1px solid rgba(14,42,54,.1)"><figcaption style="font-size:14px;color:var(--ink-2)">${esc(L(p.figure.caption))}</figcaption></figure></section>`
    : '';
  main.innerHTML = `
  <section class="inner-hero">
    <div class="wrap stack" style="gap:22px">
      <nav class="crumbs" aria-label="${esc(T('projectPage.crumbLabel'))}"><ol><li><a href="index.html">${esc(T('nav.home'))}</a></li><li aria-hidden="true">/</li><li><a href="publications.html">${esc(T('pub.allTitle'))}</a></li><li aria-hidden="true">/</li><li aria-current="page">${esc(T('pub.types.' + p.type))}</li></ol></nav>
      <div style="display:flex;flex-wrap:wrap;gap:8px;align-items:center"><span class="tag tag--project" style="background:#fff">${esc(T('pub.types.' + p.type))}</span>${p.year || p.status !== 'in-press' ? `<span class="mono-label" style="color:var(--coral-text)">${esc(p.year || T('pub.yearUnknown'))}</span>` : ''}${p.openAccess ? `<span class="badge badge--available">${esc(T('pub.openAccess'))}</span>` : ''}${p.status && p.status !== 'published' ? `<span class="badge badge--to-confirm">${esc(T('pub.status.' + p.status))}</span>` : ''}</div>
      <h1 class="smaller" style="max-width:900px">${esc(p.title)}</h1>
      <p style="font-size:17px">${authorsHTML(p.authors)}</p>
      ${p.venue ? `<p style="font-style:italic;color:var(--muted)">${esc([p.venue, p.volume && (p.volume + (p.issue ? '(' + p.issue + ')' : '')), p.pages].filter(Boolean).join(', '))}</p>` : ''}
    </div>
  </section>
  <section class="inner-body">
    <div class="wrap two-col">
      <div class="main">
        <section><h2 class="h2-inner">${esc(T('pub.inShort'))}</h2><p class="${isPlaceholder(L(p.summary)) ? 'dashed-box' : 'lead'}">${esc(L(p.summary))}</p></section>
        ${fig}
        <section><h2 class="h2-inner">${esc(T('pub.citation'))}</h2><p class="citation" id="cite-text">${esc(citation(p))}</p><div style="display:flex;flex-wrap:wrap;gap:10px;margin-top:12px"><button type="button" class="btn btn-ghost btn-small" data-cite="${esc(p.id)}">${esc(T('pub.copy'))}</button>${links}</div></section>
        ${related.length ? `<section><h2 class="h2-inner">${esc(T('pub.relatedProjects'))}</h2><div class="project-grid">${related.map(projectCard).join('')}</div></section>` : ''}
      </div>
      <aside>
        <div class="panel-dark">
          <h2 class="mono-label" style="color:var(--seafoam)">${esc(T('pub.topics'))}</h2>
          <div style="display:flex;flex-wrap:wrap;gap:8px">${(p.topics || []).map((t) => `<a class="tag" style="color:#fff;border-color:rgba(158,216,203,.5)" href="publications.html?topic=${encodeURIComponent(t)}">${esc(topicLabel(t))}</a>`).join('') || `<span>${esc(T('tbc'))}</span>`}</div>
          <a class="btn btn-coral btn-small" href="publications.html">${ICON.back}${esc(T('pub.backToAll'))}</a>
        </div>
      </aside>
    </div>
  </section>`;
  fillMotifs(main);
  wireCitations(main);
}

/* ---------- boot ---------- */
function render() {
  state.i18n = state.dict[state.lang];
  ROOT.lang = state.lang;
  const desc = document.querySelector('meta[name="description"]');
  if (desc && PAGE === 'home') desc.setAttribute('content', T('meta.homeDescription'));
  applyCalm();
  renderSiteNotice();
  renderHeader();
  renderFooter();
  applyI18n(document);
  if (PAGE === 'home') renderHome();
  else if (PAGE === 'project') renderProject();
  else if (PAGE === 'publications') renderPublications();
  else if (PAGE === 'publication') renderPublication();
  else if (PAGE === 'notfound') {
    document.title = `${T('notFound.title')} — ${state.data.site.name}`;
    document.getElementById('main').innerHTML = `<section class="inner-hero" style="min-height:60vh"><div class="wrap stack"><p class="depth-label">−∞ m</p><h1 class="smaller">${esc(T('notFound.title'))}</h1><p class="lead">${esc(T('notFound.text'))}</p><a class="btn btn-primary" href="index.html" style="align-self:flex-start">${ICON.up}${esc(T('footer.back'))}</a></div></section>`;
  }
}
function setLang(lang) {
  if (lang === state.lang || !state.dict[lang]) return;
  state.lang = lang;
  store.set('cbc-lang', lang);
  render();
  const b = document.querySelector(`[data-lang="${lang}"]`);
  if (b) b.focus();
}

async function init() {
  const [site, en, es, topics, projects, publications, trajectory, teaching] = await Promise.all([
    'content/site.json', 'content/i18n/en.json', 'content/i18n/es.json', 'content/topics.json',
    'content/projects.json', 'content/publications.json', 'content/trajectory.json', 'content/teaching.json'
  ].map(loadJSON));
  state.data = { site, topics, projects, publications, trajectory, teaching };
  state.dict = { en, es };
  const q = new URLSearchParams(location.search).get('lang');
  const saved = store.get('cbc-lang');
  state.lang = (q === 'en' || q === 'es') ? q : (saved === 'en' || saved === 'es' ? saved : (site.defaultLang || 'en'));
  const savedCalm = store.get('cbc-calm');
  let reduced = false;
  try { reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { reduced = false; }
  state.calm = savedCalm === '1' || (savedCalm === null && reduced);
  render();
  if (PAGE === 'home') setupBurst();
}

init().catch((err) => {
  console.error(err);
  const main = document.getElementById('main');
  if (main) main.insertAdjacentHTML('afterbegin', '<p style="padding:24px;background:#fff">Content could not be loaded. If you opened the file directly, run a local server (see README).</p>');
});
