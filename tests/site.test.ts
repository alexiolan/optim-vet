import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { mapsEmbedUrl, formatRating, veterinaryCareJsonLd } from '../src/lib/site.ts';
import { clinic } from '../src/data/clinic.ts';
import { reviews, stories } from '../src/data/reviews.ts';

const srcFiles = (dir = 'src') => readdirSync(dir, { recursive: true, withFileTypes: true })
  .filter((e) => e.isFile()).map((e) => join(e.parentPath, e.name));

test('mapsEmbedUrl adds hl per locale', () => {
  assert.match(mapsEmbedUrl('ro'), /^https:\/\/maps\.google\.com\/maps\?q=Optim-VET\+Clinica.*&z=16&output=embed&hl=ro$/);
  assert.ok(mapsEmbedUrl('ru').endsWith('&output=embed&hl=ru'));
});
test('formatRating uses a decimal comma in both locales', () => {
  assert.equal(formatRating('ro'), '4,6');
  assert.equal(formatRating('ru'), '4,6');
});
test('JSON-LD is VeterinaryCare built from clinic data, without aggregateRating', () => {
  const ld = veterinaryCareJsonLd({ url: 'https://x.test/', image: 'https://x.test/og.png' });
  assert.equal(ld['@type'], 'VeterinaryCare');
  assert.equal(ld.telephone, clinic.phone.e164);
  assert.ok(!('aggregateRating' in ld));
  assert.deepEqual(ld.openingHoursSpecification.map((s: any) => [s.dayOfWeek, s.opens, s.closes]),
    clinic.hours.map((h) => [h.days, h.open, h.close]));
});
test('hero chip relies on every opening time being equal', () => {
  assert.ok(clinic.hours.every((h) => h.open === clinic.hours[0].open));
});
test('phone and hours live only in clinic.ts', () => {
  for (const f of srcFiles()) {
    if (f.endsWith(join('data', 'clinic.ts'))) continue;
    const s = readFileSync(f, 'utf8');
    for (const needle of ['781 50 263', '37378150263', '15:30', '22:00']) assert.ok(!s.includes(needle), `${needle} in ${f}`);
  }
});
test('no hardcoded base path in src', () => {
  for (const f of srcFiles()) assert.doesNotMatch(readFileSync(f, 'utf8'), /\/optim-vet\b/, f);
});
test('Romanian copy uses comma-below ș ț', () => {
  assert.doesNotMatch(readFileSync('src/i18n/ro.ts', 'utf8'), /[şţŞŢ]/);
});

const RESEARCH = '../research/browser-findings.md';
const norm = (s: string) => s.replace(/[„“”"«»]/g, '"').replace(/\s+/g, ' ').trim();

test('quote lengths and author format', () => {
  for (const q of reviews) { assert.ok(q.text.length <= 280 && q.translation.length <= 280, q.author); }
  for (const q of stories) { assert.ok(q.text.length <= 240 && q.translation.length <= 240, q.pet); }
  for (const q of [...reviews, ...stories]) assert.match(q.author, /^\p{Lu}\p{Ll}+ \p{Lu}\.$/u);
  assert.deepEqual(stories.map((s) => s.pet).sort(), ['Buffy', 'Luna', 'Rici']);
  assert.ok(reviews.length >= 4 && reviews.length <= 5);
});
test('quotes are verbatim from research (cuts only as [...])', { skip: !existsSync(RESEARCH) }, () => {
  const src = norm(readFileSync(RESEARCH, 'utf8'));
  for (const q of [...reviews, ...stories])
    for (const frag of q.text.split('[...]').map(norm).filter((f) => f.length >= 12))
      assert.ok(src.includes(frag), `not in research: "${frag}"`);
});
