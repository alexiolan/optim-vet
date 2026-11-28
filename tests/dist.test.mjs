import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { gzipSync } from 'node:zlib';

const DIST = 'dist';
const read = (p) => readFileSync(join(DIST, p), 'utf8');
const page = { ro: read('index.html'), ru: read('ru/index.html') };
const each = (fn) => Object.entries(page).forEach(([l, h]) => fn(h, l));
const tags = (h, name) => h.match(new RegExp(`<${name}\\b[^>]*>`, 'g')) ?? [];
const attr = (tag, a) => tag.match(new RegExp(`\\s${a}="([^"]*)"`))?.[1];
const has = (tag, a) => new RegExp(`\\s${a}(=|\\s|>|/)`).test(tag);
const section = (h, id) => { const m = h.match(new RegExp(`<section\\b[^>]*\\sid="${id}"[\\s\\S]*?</section>`)); assert.ok(m, `#${id} missing`); return m[0]; };
const files = (ext) => readdirSync(DIST, { recursive: true, withFileTypes: true }).filter((e) => e.isFile() && e.name.endsWith(ext)).map((e) => join(e.parentPath, e.name));
const SITE = 'https://alexiolan.github.io/optim-vet/';

test('html lang per locale', () => each((h, l) => assert.match(h, new RegExp(`<html[^>]*lang="${l}"`))));
test('demo mode: noindex, robots Disallow, no sitemap', () => {
  each((h) => assert.ok(tags(h, 'meta').some((t) => attr(t, 'name') === 'robots' && attr(t, 'content') === 'noindex, nofollow')));
  assert.match(read('robots.txt'), /Disallow: \//);
  assert.ok(!files('.xml').some((f) => f.includes('sitemap')));
});
test('canonical and hreflang are built from site + base', () => {
  const href = (h, rel, lang) => tags(h, 'link').find((t) => attr(t, 'rel') === rel && (!lang || attr(t, 'hreflang') === lang));
  assert.equal(attr(href(page.ro, 'canonical'), 'href'), SITE);
  assert.equal(attr(href(page.ru, 'canonical'), 'href'), SITE + 'ru/');
  each((h) => {
    assert.equal(attr(href(h, 'alternate', 'ro'), 'href'), SITE);
    assert.equal(attr(href(h, 'alternate', 'ru'), 'href'), SITE + 'ru/');
    assert.equal(attr(href(h, 'alternate', 'x-default'), 'href'), SITE);
  });
  each((h, l) => assert.equal(attr(tags(h, 'meta').find((t) => attr(t, 'property') === 'og:image'), 'content'), `${SITE}og-${l}.png`));
});
test('every root-relative URL carries the base', () => each((h) => {
  const urls = [...h.matchAll(/\s(?:href|src)="(\/[^"]*)"/g)].map((m) => m[1])
    .concat([...h.matchAll(/\ssrcset="([^"]*)"/g)].flatMap((m) => m[1].split(',').map((s) => s.trim().split(' ')[0])));
  for (const u of urls.filter((u) => u.startsWith('/') && !u.startsWith('//'))) assert.ok(u.startsWith('/optim-vet/'), u);
}));
test('JSON-LD is VeterinaryCare without aggregateRating', () => each((h) => {
  const ld = JSON.parse(h.match(/<script type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/)[1]);
  assert.equal(ld['@type'], 'VeterinaryCare');
  assert.ok(!('aggregateRating' in ld));
}));
test('viewport-fit=cover and skip link is the first link', () => each((h) => {
  assert.match(attr(tags(h, 'meta').find((t) => attr(t, 'name') === 'viewport'), 'content'), /viewport-fit=cover/);
  assert.equal(attr(tags(h, 'a')[0], 'href'), '#main');
}));
test('font preloads per locale', () => {
  const pre = (h) => tags(h, 'link').filter((t) => attr(t, 'rel') === 'preload' && attr(t, 'as') === 'font').map((t) => attr(t, 'href')).join(' ');
  assert.match(pre(page.ro), /latin-ext-wght/);
  assert.match(pre(page.ru), /cyrillic-wght/);
});
test('no hydrated islands and JS within 15 KB gzip', () => {
  each((h) => assert.ok(!h.includes('<astro-island')));
  const shipped = new Set();
  const inline = [];
  each((h) => {
    for (const m of h.matchAll(/\s(?:src|href)="[^"]*?(\/_astro\/[^"]+\.js)"/g)) shipped.add(join(DIST, m[1]));
    for (const m of h.matchAll(/<script(?![^>]*\ssrc=)(?![^>]*ld\+json)[^>]*>([\s\S]*?)<\/script>/g)) inline.push(m[1]);
  });
  const gz = [...shipped].reduce((n, f) => n + gzipSync(readFileSync(f)).length, 0)
    + inline.reduce((n, c) => n + gzipSync(c).length, 0);
  assert.ok(gz <= 15 * 1024, `JS gzip ${gz} B`);
});
