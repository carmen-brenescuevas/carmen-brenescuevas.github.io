#!/usr/bin/env node
/*
 * Content validator — run before every commit:   node scripts/validate.mjs
 * Checks that every content file is valid JSON, that bilingual fields have both
 * "en" and "es", that ids are unique, that cross-references exist, that images
 * referenced in content exist on disk, and that en/es interface files have the
 * same keys. Exits with code 1 if there are errors. Warnings do not fail.
 */
import { readFileSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const errors = [];
const warnings = [];
const read = (p) => {
  try { return JSON.parse(readFileSync(join(ROOT, p), 'utf8')); } catch (e) { errors.push(`${p}: invalid JSON — ${e.message}`); return null; }
};
const bi = (obj, where, { optional = false } = {}) => {
  if (obj == null) { if (!optional) errors.push(`${where}: missing bilingual field`); return; }
  if (typeof obj !== 'object' || Array.isArray(obj)) { errors.push(`${where}: must be {"en": "...", "es": "..."}`); return; }
  for (const l of ['en', 'es']) {
    if (typeof obj[l] !== 'string' || !obj[l].trim()) errors.push(`${where}.${l}: missing or empty`);
  }
};
const fileExists = (p, where) => { if (p && !/^https?:\/\//.test(p) && !existsSync(join(ROOT, p))) errors.push(`${where}: file not found → ${p}`); };
const unique = (list, where) => {
  const seen = new Set();
  list.forEach((x) => { if (seen.has(x.id)) errors.push(`${where}: duplicate id "${x.id}"`); seen.add(x.id); if (!/^[a-z0-9-]+$/.test(x.id || '')) errors.push(`${where}: id "${x.id}" must be lowercase-kebab-case`); });
};

const site = read('content/site.json');
const en = read('content/i18n/en.json');
const es = read('content/i18n/es.json');
const topics = read('content/topics.json') || [];
const projects = read('content/projects.json') || [];
const pubs = read('content/publications.json') || [];
const trajectory = read('content/trajectory.json') || [];
const teaching = read('content/teaching.json') || [];

// i18n parity
const keys = (o, pre = '') => Object.entries(o || {}).flatMap(([k, v]) => (v && typeof v === 'object' && !Array.isArray(v) ? keys(v, pre + k + '.') : [pre + k]));
if (en && es) {
  const a = new Set(keys(en)); const b = new Set(keys(es));
  [...a].filter((k) => !b.has(k)).forEach((k) => errors.push(`i18n: "${k}" exists in en.json but not in es.json`));
  [...b].filter((k) => !a.has(k)).forEach((k) => errors.push(`i18n: "${k}" exists in es.json but not in en.json`));
}

// site
if (site) {
  bi(site.location, 'site.location');
  if (site.workInProgress !== undefined && typeof site.workInProgress !== 'boolean') {
    errors.push('site.workInProgress: must be a boolean');
  }
  if (!Array.isArray(site.networks)) {
    errors.push('site.networks: must be an array');
  } else {
    site.networks.forEach((network, i) => {
      const field = `site.networks[${i}]`;
      bi(network?.label, `${field}.label`);
      if (typeof network?.url !== 'string' || !URL.canParse(network.url) || new URL(network.url).protocol !== 'https:') {
        errors.push(`${field}.url: must be an HTTPS URL`);
      }
    });
  }
  if (site.portrait?.src) {
    fileExists(site.portrait.src, 'site.portrait.src');
    bi(site.portrait.alt, 'site.portrait.alt');
    bi(site.portrait.caption, 'site.portrait.caption', { optional: true });
    bi(site.portrait.note, 'site.portrait.note', { optional: true });
  }
  if (!site.links || !site.links.linkedin) warnings.push('site.links.linkedin is empty (contact button shows a placeholder)');
}

// topics
unique(topics, 'topics');
topics.forEach((t) => bi(t.label, `topics[${t.id}].label`));
const topicIds = new Set(topics.map((t) => t.id));

// projects
const STATUS = ['in-development', 'available', 'completed', 'to-confirm'];
const AVAIL = ['not-downloadable', 'downloadable', 'listed-online', 'on-request', 'to-confirm'];
const CATS = ['tabletop', 'cards', 'other', 'research'];
unique(projects, 'projects');
const projectIds = new Set(projects.map((p) => p.id));
projects.forEach((p) => {
  const w = `projects[${p.id}]`;
  if (!p.name) errors.push(`${w}.name: missing`);
  if (!STATUS.includes(p.status)) errors.push(`${w}.status must be one of ${STATUS.join(', ')}`);
  if (!(p.category === 'research' && p.availability == null) && !AVAIL.includes(p.availability)) errors.push(`${w}.availability must be one of ${AVAIL.join(', ')}`);
  if (!CATS.includes(p.category)) errors.push(`${w}.category must be one of ${CATS.join(', ')}`);
  if (p.availability === 'downloadable' && !p.download) errors.push(`${w}: availability is "downloadable" but no "download" file/URL is set`);
  if (p.availability === 'listed-online' && !p.page?.resourceLink) errors.push(`${w}: add page.resourceLink for an online listing`);
  if (p.download) fileExists(p.download, `${w}.download`);
  if (p.tint && !/^#[0-9A-Fa-f]{6}$/.test(p.tint)) errors.push(`${w}.tint must be a hex colour like #DCEBE6`);
  ['subtitle', 'type', 'tagline', 'summary', 'audience', 'role', 'team'].forEach((k) => bi(p[k], `${w}.${k}`));
  if (p.motif) fileExists(p.motif, `${w}.motif`); else warnings.push(`${w}: no motif (generic illustration will be used)`);
  (p.topics || []).forEach((t) => { if (!topicIds.has(t)) errors.push(`${w}.topics: unknown topic "${t}" (add it to content/topics.json)`); });
  if (p.page) {
    if (p.page.photosPending !== undefined && typeof p.page.photosPending !== 'boolean') errors.push(`${w}.page.photosPending: must be a boolean`);
    if (p.page.resourceLink) {
      const { label, url } = p.page.resourceLink;
      bi(label, `${w}.page.resourceLink.label`);
      if (!URL.canParse(url) || new URL(url).protocol !== 'https:') errors.push(`${w}.page.resourceLink.url: must be an HTTPS URL`);
    }
    ['lede', 'whatItIs', 'purpose'].forEach((k) => bi(p.page[k], `${w}.page.${k}`, { optional: true }));
    (p.page.pieces || []).forEach((x, i) => { bi(x.title, `${w}.page.pieces[${i}].title`); bi(x.text, `${w}.page.pieces[${i}].text`); });
    (p.page.gallery || []).forEach((g, i) => {
      const field = `${w}.page.gallery[${i}]`;
      if (!g.src) errors.push(`${field}.src: missing`);
      fileExists(g.src, `${field}.src`);
      bi(g.alt, `${field}.alt`);
      bi(g.caption, `${field}.caption`, { optional: true });
      if (g.source) {
        bi(g.source.label, `${field}.source.label`);
        if (typeof g.source.license !== 'string' || !g.source.license.trim()) errors.push(`${field}.source.license: missing`);
        for (const key of ['url', 'licenseUrl']) {
          if (!URL.canParse(g.source[key]) || new URL(g.source[key]).protocol !== 'https:') {
            errors.push(`${field}.source.${key}: must be an HTTPS URL`);
          }
        }
      }
    });
    (p.page.credits || []).forEach((c, i) => { bi(c.role, `${w}.page.credits[${i}].role`); if (!c.who) errors.push(`${w}.page.credits[${i}].who: missing`); });
    (p.page.links || []).forEach((l, i) => { bi(l.label, `${w}.page.links[${i}].label`); if (!l.url) errors.push(`${w}.page.links[${i}].url: missing`); });
  }
});

// publications
const TYPES = ['journal-article', 'book-chapter', 'book', 'conference', 'report', 'thesis', 'outreach', 'preprint'];
const PSTATUS = ['published', 'presented', 'in-press', 'under-review', 'to-confirm'];
unique(pubs, 'publications');
pubs.forEach((p) => {
  const w = `publications[${p.id}]`;
  if (!p.title) errors.push(`${w}.title: missing`);
  if (!Array.isArray(p.authors) || !p.authors.length) errors.push(`${w}.authors: must be a non-empty list`);
  else if (!p.authors.some((a) => a.includes('Brenes'))) warnings.push(`${w}: Carmen does not appear in authors (check spelling "Brenes-Cuevas")`);
  if (!TYPES.includes(p.type)) errors.push(`${w}.type must be one of ${TYPES.join(', ')}`);
  if (p.status && !PSTATUS.includes(p.status)) errors.push(`${w}.status must be one of ${PSTATUS.join(', ')}`);
  if (p.year != null && !(Number.isInteger(p.year) && p.year > 1990 && p.year < 2100)) errors.push(`${w}.year must be a 4-digit number or null`);
  if (p.year == null && p.status !== 'in-press' && !p.placeholder) warnings.push(`${w}: year is empty`);
  if (p.doi && /^https?:/.test(p.doi)) errors.push(`${w}.doi: write only the DOI (10.xxxx/...), not the full URL`);
  bi(p.summary, `${w}.summary`);
  (p.topics || []).forEach((t) => { if (!topicIds.has(t)) errors.push(`${w}.topics: unknown topic "${t}"`); });
  (p.projects || []).forEach((id) => { if (!projectIds.has(id)) errors.push(`${w}.projects: unknown project "${id}"`); });
  if (p.poster !== undefined && (!URL.canParse(p.poster) || new URL(p.poster).protocol !== 'https:')) errors.push(`${w}.poster: must be an HTTPS URL`);
  if (p.pdf) fileExists(p.pdf, `${w}.pdf`);
  if (p.figure) { fileExists(p.figure.src, `${w}.figure.src`); bi(p.figure.alt, `${w}.figure.alt`); bi(p.figure.caption, `${w}.figure.caption`, { optional: true }); }
});
if (pubs.filter((p) => p.selected).length > 4) warnings.push('More than 4 publications are "selected"; only the 4 most recent appear on the home page');

// trajectory & teaching
unique(trajectory, 'trajectory');
trajectory.forEach((e) => {
  const w = `trajectory[${e.id}]`;
  bi(e.title, `${w}.title`);
  bi(e.detail, `${w}.detail`);
  if (!['main', 'side'].includes(e.track)) errors.push(`${w}.track must be "main" or "side"`);
  if (e.url !== undefined && (!URL.canParse(e.url) || new URL(e.url).protocol !== 'https:')) errors.push(`${w}.url: must be an HTTPS URL`);
});
unique(teaching, 'teaching');
teaching.forEach((c) => {
  bi(c.title, `teaching[${c.id}].title`);
  (c.items || []).forEach((it, i) => {
    const field = `teaching[${c.id}].items[${i}]`;
    bi(it, field);
    if (it?.url !== undefined && (!URL.canParse(it.url) || new URL(it.url).protocol !== 'https:')) errors.push(`${field}.url: must be an HTTPS URL`);
  });
});

// placeholders report
const all = JSON.stringify([site, projects, pubs, trajectory, teaching]);
const ph = (all.match(/\[[^\]"]{2,80}\]/g) || []).length;
if (ph) warnings.push(`${ph} placeholder fragments like "[to be confirmed]" remain in content`);

warnings.forEach((w) => console.log('⚠️  ' + w));
if (errors.length) {
  errors.forEach((e) => console.log('❌ ' + e));
  console.log(`\n${errors.length} error(s). Fix them before publishing.`);
  process.exit(1);
}
console.log(`\n✅ Content OK — ${projects.length} projects, ${pubs.length} publications, ${topics.length} topics.`);
