import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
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
const cfg = (await import('../astro.config.mjs')).default;
const SITE = new URL(cfg.base.replace(/\/?$/, '/'), cfg.site).href;
const BASE = new URL(SITE).pathname;
const DEMO = process.env.PUBLIC_DEMO !== 'false';

test('html lang per locale', () => each((h, l) => assert.match(h, new RegExp(`<html[^>]*lang="${l}"`))));
test('demo mode: noindex, robots Disallow, no sitemap', () => {
  const noindex = (h) => tags(h, 'meta').some((t) => attr(t, 'name') === 'robots');
  each((h) => assert.equal(noindex(h), DEMO));
  if (DEMO) {
    each((h) => assert.ok(tags(h, 'meta').some((t) => attr(t, 'name') === 'robots' && attr(t, 'content') === 'noindex, nofollow')));
    assert.match(read('robots.txt'), /Disallow: \//);
  } else {
    assert.match(read('robots.txt'), /Allow: \//);
    assert.doesNotMatch(read('robots.txt'), /Disallow: \//);
  }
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
  each((h, l) => assert.equal(attr(tags(h, 'meta').find((t) => attr(t, 'property') === 'og:image'), 'content'), `${SITE}og-${l}.jpg`));
});
test('every root-relative URL carries the base', () => each((h) => {
  const urls = [...h.matchAll(/\s(?:href|src)="(\/[^"]*)"/g)].map((m) => m[1])
    .concat([...h.matchAll(/\ssrcset="([^"]*)"/g)].flatMap((m) => m[1].split(',').map((s) => s.trim().split(' ')[0])));
  for (const u of urls.filter((u) => u.startsWith('/') && !u.startsWith('//'))) assert.ok(u.startsWith(BASE), u);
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
  const IMPORT = /(?:\bfrom\s*|\bimport\s*\(?\s*)["']([^"']+\.js)["']/g;
  const gzipOf = (h) => {
    const seen = new Set();
    let total = 0;
    const walk = (code, dir) => {
      total += gzipSync(code).length;
      for (const [, spec] of code.matchAll(IMPORT)) {
        const file = spec.startsWith(BASE) ? join(DIST, spec.slice(BASE.length)) : join(dir, spec);
        if (seen.has(file)) continue;
        seen.add(file);
        walk(readFileSync(file, 'utf8'), dirname(file));
      }
    };
    for (const m of h.matchAll(/\s(?:src|href)="[^"]*?(\/_astro\/[^"]+\.js)"/g)) {
      const file = join(DIST, m[1]);
      if (seen.has(file)) continue;
      seen.add(file);
      walk(readFileSync(file, 'utf8'), dirname(file));
    }
    for (const m of h.matchAll(/<script(?![^>]*\ssrc=)(?![^>]*ld\+json)[^>]*>([\s\S]*?)<\/script>/g)) walk(m[1], DIST);
    return total;
  };
  each((h, l) => { const gz = gzipOf(h); assert.ok(gz <= 15 * 1024, `${l} JS gzip ${gz} B`); });
});
test('language switch: links with base, hreflang, aria-current', () => {
  const lang = (h) => tags(h, 'a').filter((t) => has(t, 'hreflang') && !attr(t, 'rel'));
  const ro = lang(page.ro), ru = lang(page.ru);
  assert.ok(ro.some((t) => attr(t, 'href') === BASE + 'ru/' && attr(t, 'hreflang') === 'ru'));
  assert.ok(ro.some((t) => attr(t, 'hreflang') === 'ro' && attr(t, 'aria-current') === 'page'));
  assert.ok(ru.some((t) => attr(t, 'href') === BASE && attr(t, 'hreflang') === 'ro'));
  assert.ok(ru.some((t) => attr(t, 'hreflang') === 'ru' && attr(t, 'aria-current') === 'page'));
});
test('every tel: link is tel:+37378150263, at least header + bar + footer', () => each((h) => {
  const tel = tags(h, 'a').map((t) => attr(t, 'href')).filter((u) => u?.startsWith('tel:'));
  assert.ok(tel.length >= 3, `only ${tel.length}`);
  tel.forEach((u) => assert.equal(u, 'tel:+37378150263'));
}));
test('menu dialog, mobile bar and footer legal line', () => each((h, l) => {
  assert.match(h, /<dialog\b[^>]*id="menu"/);
  assert.ok(tags(h, 'button').some((t) => attr(t, 'aria-controls') === 'menu'));
  assert.ok(h.includes('© 2026 OPTIM-VET S.R.L.'));
  assert.equal(h.includes(l === 'ro' ? 'Versiune demonstrativă' : 'демонстрационная версия'), DEMO);
}));
test('one h1 with the hero headline per locale', () => {
  for (const [l, title] of [['ro', 'Aceeași grijă pentru fiecare animal, de acasă sau de pe stradă.'], ['ru', 'Одинаковая забота о каждом животном — из дома или с улицы.']]) {
    const h1 = page[l].match(/<h1\b[\s\S]*?<\/h1>/g);
    assert.equal(h1.length, 1);
    assert.equal(h1[0].replace(/<[^>]+>/g, '').trim(), title);
  }
});
test('hero image is the only eager high-priority image', () => each((h) => {
  const imgs = tags(h, 'img');
  assert.equal(imgs.filter((t) => attr(t, 'fetchpriority') === 'high').length, 1);
  imgs.filter((t) => attr(t, 'fetchpriority') !== 'high' && !/logo/.test(attr(t, 'src'))).forEach((t) => assert.equal(attr(t, 'loading'), 'lazy', attr(t, 'src')));
}));
test('every img has an alt attribute', () => each((h) => tags(h, 'img').forEach((t) => assert.ok(has(t, 'alt'), t))));
test('#services and #equipment: 6 cards each, services has a tel price CTA', () => each((h) => {
  const s = section(h, 'services');
  for (const x of [s, section(h, 'equipment')]) assert.equal((x.match(/<h3\b/g) ?? []).length, 6);
  assert.ok(tags(s, 'a').some((t) => attr(t, 'href') === 'tel:+37378150263'));
}));
test('CSS never hides content outside keyframes, @starting-style and closed dialogs', () => {
  const strip = (css) => { let out = '', i = 0;
    while (i < css.length) { const m = css.slice(i).match(/@(?:-webkit-)?(?:keyframes|starting-style)\b[^{]*\{/);
      if (!m) { out += css.slice(i); break; } out += css.slice(i, i + m.index); let j = i + m.index + m[0].length, d = 1;
      while (d && j < css.length) { if (css[j] === '{') d++; else if (css[j] === '}') d--; j++; } i = j; }
    return out; };
  for (const f of files('.css'))
    for (const [, sel, body] of strip(readFileSync(f, 'utf8')).matchAll(/([^{}]+)\{([^{}]*)\}/g))
      if (/opacity:\s*0(?![.\d])/.test(body)) assert.match(sel, /dialog/, `${sel.trim()} in ${f}`);
});
test('price CTA keeps a single space after the colon', () => {
  const text = (h) => section(h, 'services').replace(/<[^>]+>/g, '').replace(/\s+/g, ' ');
  assert.ok(text(page.ro).includes('Află costul: 0781 50 263'));
  assert.ok(text(page.ru).includes('Узнать стоимость: 0781 50 263'));
});

test('#about and #reviews: every blockquote sits in a figure with a figcaption', () => each((h) => {
  for (const id of ['about', 'reviews']) {
    const s = section(h, id);
    const figs = s.match(/<figure\b[\s\S]*?<\/figure>/g) ?? [];
    assert.ok(figs.length >= (id === 'about' ? 3 : 4));
    figs.forEach((f) => { assert.match(f, /<blockquote\b[^>]*lang="(ro|ru)"/); assert.match(f, /<figcaption\b/); });
  }
}));
test('RU marks every translated quote (reviews + 3 stories); RO shows none', () => {
  const n = (h, s) => h.split(s).length - 1;
  assert.equal(n(page.ru, '(перевод с румынского)'), n(page.ru, 'data-review') + 3);
  assert.equal(n(page.ro, '(traducere din rusă)'), 0);
});
test('customer "first in Moldova" claim never appears in headings or meta description', () => each((h) => {
  const claim = /prim[aăe]\b[^<]*Moldov|перв[^<]*Молдов/i;
  assert.doesNotMatch((h.match(/<h[1-3]\b[\s\S]*?<\/h[1-3]>/g) ?? []).join(' '), claim);
  assert.doesNotMatch(attr(tags(h, 'meta').find((t) => attr(t, 'name') === 'description'), 'content'), claim);
}));
test('press links and review controls', () => each((h) => {
  const a = tags(section(h, 'about'), 'a');
  for (const id of ['dOh4Us0r0Nc', '5ywESBOcHhs']) assert.ok(a.some((t) => attr(t, 'href')?.includes(id) && attr(t, 'target') === '_blank'));
  const btns = tags(section(h, 'reviews'), 'button');
  assert.equal(btns.length, 2);
  btns.forEach((b) => assert.ok(has(b, 'hidden')));
}));
test('#gallery: 6–8 thumbnail links to ≤1600w images with localized alt', () => each((h) => {
  const s = section(h, 'gallery');
  const links = s.match(/<a\b[^>]*>[\s\S]*?<\/a>/g) ?? [];
  assert.ok(links.length >= 6 && links.length <= 8, `${links.length}`);
  links.forEach((a) => { assert.match(attr(a.match(/<a\b[^>]*>/)[0], 'href'), new RegExp(`^${BASE}_astro/`)); assert.ok(attr(tags(a, 'img')[0], 'alt').length > 5); });
}));
test('lightbox dialog: close form, counter, controls', () => each((h) => {
  const d = h.match(/<dialog\b[^>]*id="lightbox"[\s\S]*?<\/dialog>/);
  assert.ok(d);
  assert.match(d[0], /<form\b[^>]*method="dialog"/);
  assert.match(d[0], /aria-live="polite"/);
  assert.ok(tags(d[0], 'img').every((t) => attr(t, 'loading') === 'lazy'));
}));

test('#news: 3–6 cards, label matches link host, new tab, RU translation note', () => each((h, l) => {
  const cards = section(h, 'news').match(/<article\b[\s\S]*?<\/article>/g) ?? [];
  assert.ok(cards.length >= 3 && cards.length <= 6, `${cards.length}`);
  for (const c of cards) {
    const a = tags(c, 'a'); assert.equal(a.length, 1);
    const host = new URL(attr(a[0], 'href')).hostname;
    const label = /instagram\.com$/.test(host) ? 'Instagram' : /facebook\.com$/.test(host) ? 'Facebook' : assert.fail(host);
    assert.ok(c.replace(/<[^>]+>/g, ' ').includes(label));
    assert.equal(attr(a[0], 'target'), '_blank'); assert.match(attr(a[0], 'rel'), /noopener/);
    assert.match(c, /<time\b[^>]*datetime="/);
    if (l === 'ru') assert.ok(c.includes('(перевод)'));
  }
  assert.ok(tags(section(h, 'news'), 'a').some((t) => attr(t, 'href') === 'https://www.instagram.com/clinica_veterinara_optimvet/'));
}));

test('#contact: actionable details come before the map iframe', () => each((h) => {
  const s = section(h, 'contact').replace(/&amp;/g, '&');
  const at = (re) => s.search(re);
  const iframe = at(/<iframe\b/);
  assert.ok(iframe > 0);
  for (const re of [/href="tel:\+37378150263"/, /href="mailto:optimvet@yahoo\.com"/, /href="https:\/\/www\.google\.com\/maps\/dir\/\?api=1&destination=47\.0538665,28\.8914815"/, /href="https:\/\/www\.google\.com\/maps\?cid=6931025681988965398"/, /<address\b/, /<table\b/])
    assert.ok(at(re) > -1 && at(re) < iframe, String(re));
}));
test('map iframe: lazy, titled, locale hl', () => each((h, l) => {
  const f = tags(section(h, 'contact'), 'iframe')[0];
  assert.equal(attr(f, 'loading'), 'lazy');
  assert.ok(attr(f, 'title').length > 10);
  assert.match(attr(f, 'src').replace(/&amp;/g, '&'), new RegExp(`output=embed&hl=${l}$`));
}));
test('section ids identical and ordered in both locales', () => each((h) => {
  const ids = [...h.matchAll(/<section\b[^>]*\sid="([^"]+)"/g)].map((m) => m[1]);
  assert.deepEqual(ids, ['about', 'services', 'equipment', 'reviews', 'gallery', 'news', 'contact']);
}));
test('RU page shows the Russian address in contact and footer', () => {
  const ru = page.ru;
  assert.ok(section(ru, 'contact').includes('Чеканы'));
  assert.match(ru.match(/<footer[\s\S]*<\/footer>/)[0], /Мирча чел Бэтрын, 34\/6, Чеканы, Кишинёв/);
  assert.ok(!/<p lang="ro"/.test(ru.match(/<footer[\s\S]*<\/footer>/)[0]));
});

const png = (p) => { const b = readFileSync(join(DIST, p)); return [b.readUInt32BE(16), b.readUInt32BE(20)]; };
const jpeg = (p) => {
  const b = readFileSync(join(DIST, p));
  for (let i = 2; i < b.length; i += 2 + b.readUInt16BE(i + 2))
    if (b[i + 1] === 0xc0 || b[i + 1] === 0xc2) return [b.readUInt16BE(i + 7), b.readUInt16BE(i + 5)];
};
test('favicons and OG images exist at the right sizes', () => {
  assert.ok(existsSync(join(DIST, 'favicon.svg')));
  assert.deepEqual(png('favicon-32.png'), [32, 32]);
  assert.deepEqual(png('apple-touch-icon.png'), [180, 180]);
  for (const l of ['ro', 'ru']) {
    assert.deepEqual(jpeg(`og-${l}.jpg`), [1200, 630]);
    assert.ok(readFileSync(join(DIST, `og-${l}.jpg`)).length <= 150 * 1024, `og-${l}.jpg too heavy`);
  }
  assert.ok(!files('.png').some((f) => /og-/.test(f)));
});

const text = (html) => html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ');
test('rating uses a decimal comma in hero and reviews', () => each((h) => {
  const hero = h.match(/<section\b[^>]*aria-labelledby="hero-title"[\s\S]*?<\/section>/)[0];
  for (const s of [text(hero), text(section(h, 'reviews'))]) {
    assert.ok(s.includes('4,6'));
    assert.ok(!s.includes('4.6'));
  }
}));
test('tel: links with an aria-label start it with their visible text', () => each((h) => {
  for (const a of h.match(/<a\b[^>]*href="tel:[^"]*"[^>]*>[\s\S]*?<\/a>/g)) {
    const label = attr(a.match(/<a\b[^>]*>/)[0], 'aria-label');
    if (label) assert.ok(label.startsWith(text(a).trim()), `"${label}" vs "${text(a).trim()}"`);
  }
}));
test('desktop nav links are at least 44px tall', () => each((h) => {
  const nav = h.match(/<header\b[\s\S]*?<nav\b[\s\S]*?<\/nav>/)[0];
  const links = tags(nav, 'a').filter((t) => attr(t, 'href').startsWith('#'));
  assert.deepEqual(links.map((t) => attr(t, 'href')), ['#about', '#services', '#equipment', '#contact']);
  links.forEach((t) => assert.match(attr(t, 'class'), /\bmin-h-11\b/));
}));
test('menu closes at lg; review buttons use aria-disabled, never disabled', () => each((h) => {
  const js = [...h.matchAll(/<script type="module">([\s\S]*?)<\/script>/g)].map((m) => m[1]).join('\n');
  assert.match(js, /matchMedia\(`\(min-width: 1024px\)`\)/);
  assert.match(js, /aria-disabled/);
  assert.doesNotMatch(js, /\.disabled\s*=/);
  tags(section(h, 'reviews'), 'button').forEach((b) => assert.doesNotMatch(attr(b, 'class'), /(^|\s)disabled:/));
}));

test('mobile call bar: visible by default, hook on hero and contact CTAs, observer present', () => each((h) => {
  const nav = tags(h, 'nav').find((t) => attr(t, 'id') === 'call-bar');
  assert.ok(nav, 'bar nav missing');
  assert.ok(!has(nav, 'data-bar-hidden') && !has(nav, 'hidden'));
  assert.match(nav, /md:hidden/);
  assert.match(section(h, 'contact'), /data-cta/);
  assert.match(h.slice(0, h.indexOf('id="call-bar"')), /data-cta/);
  assert.match(h, /new IntersectionObserver/);
}));
