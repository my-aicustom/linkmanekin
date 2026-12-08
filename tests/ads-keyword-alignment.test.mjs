import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';

const read = path => readFile(new URL(`../${path}`, import.meta.url), 'utf8');
const rfqImport = /import InlineRfqForm from ['"][^'"]+\/InlineRfqForm\.astro['"]/;
const forbiddenPhone = new RegExp(['813', '8989', '6052'].join('-') + '|' + '62' + '813');
const placeholderGtm = 'GTM-' + 'X'.repeat(7);
const previewOrigin = process.env.ADS_TEST_ORIGIN;
const verifyBuild = process.env.ADS_TEST_BUILD === '1';

function parseCsv(source) {
  const rows = [];
  let row = [];
  let field = '';
  let quoted = false;
  const csv = source.replace(/^\uFEFF/, '').replaceAll('\r\n', '\n');
  for (let i = 0; i < csv.length; i++) {
    const char = csv[i];
    if (char === '"') {
      if (quoted && csv[i + 1] === '"') {
        field += '"';
        i++;
      } else {
        quoted = !quoted;
      }
    } else if (!quoted && (char === ',' || char === '\n')) {
      row.push(field);
      field = '';
      if (char === '\n') {
        rows.push(row);
        row = [];
      }
    } else {
      field += char;
    }
  }
  if (row.length || field) rows.push([...row, field]);
  assert.equal(quoted, false, 'CSV ends inside a quoted field');
  const headers = rows.shift();
  return rows.filter(cells => cells.some(Boolean)).map(cells => {
    assert.equal(cells.length, headers.length, 'CSV row has unexpected columns');
    return Object.fromEntries(headers.map((header, i) => [header, cells[i]]));
  });
}

const groups = new Map();
for (const row of parseCsv(await read('docs/google-ads-editor-import.csv'))) {
  if (!row['Ad Group']) continue;
  const key = `${row.Campaign} / ${row['Ad Group']}`;
  if (!groups.has(key)) groups.set(key, { urls: new Set(), keywords: new Set() });
  const { urls, keywords } = groups.get(key);
  if (row['Final URL']) urls.add(new URL(row['Final URL']).pathname);
  if (row.Keyword && !/negative/i.test(row['Criterion Type'])) {
    keywords.add(row.Keyword.toLowerCase());
  }
}

test('Ads Editor maps 12 keyword groups to 12 landing pages', () => {
  assert.equal(groups.size, 12);
  assert.equal(new Set([...groups.values()].flatMap(({ urls }) => [...urls])).size, 12);
});

for (const [group, { urls, keywords }] of groups) {
  test(`${group} renders an RFQ and covers each positive keyword`, async () => {
    assert.equal(urls.size, 1);
    assert.ok(keywords.size > 0);
    const [path] = urls;
    const slug = path.split('/').filter(Boolean).join('/');
    const source = await read(`src/pages/${slug || 'index'}.astro`);
    assert.match(source, rfqImport);
    assert.match(source, /<InlineRfqForm\s/);
    for (const keyword of keywords) {
      assert.ok(source.toLowerCase().includes(keyword), `${path} missing "${keyword}"`);
    }
    assert.doesNotMatch(source, forbiddenPhone);
    assert.ok(!source.includes(placeholderGtm));
    if (previewOrigin || (verifyBuild && slug)) {
      let html;
      if (verifyBuild && slug) {
        html = await read(`dist/client/${slug}/index.html`);
      } else {
        const response = await fetch(new URL(path, previewOrigin));
        assert.equal(response.status, 200, path);
        html = await response.text();
      }
      const body = html.match(/<main\b[^>]*>([\s\S]*?)<\/main>/i)?.[1] ?? '';
      const visibleCopy = body
        .replace(/<(script|style|noscript)\b[^>]*>[\s\S]*?<\/\1>/gi, '')
        .replace(/<[^>]+>/g, ' ')
        .replace(/\s+/g, ' ')
        .toLowerCase();
      for (const keyword of keywords) {
        assert.ok(visibleCopy.includes(keyword), `${path} rendered copy missing "${keyword}"`);
      }
      assert.match(body, /<form\b[^>]*\bdata-inline-rfq\b/);
      assert.doesNotMatch(html, forbiddenPhone);
      assert.ok(!html.includes(placeholderGtm));
    }
  });
}

test('Layout initializes tracking and guards tag IDs', async () => {
  const layout = await read('src/layouts/Layout.astro');
  assert.match(layout, /import ['"]\.\.\/scripts\/ads-tracking['"]/);
  assert.match(layout, /window\.dataLayer = window\.dataLayer \|\| \[\]/);
  assert.match(layout, /!\/\^GTM-X\+\$\/i\.test\(gtmId\)/);
  assert.doesNotMatch(layout, /<meta\s+name=["']keywords["']/i);

  const otherFiles = [
    'src/components/ComparisonTable.astro',
    'src/components/InlineRfqForm.astro',
    'src/scripts/ads-tracking.ts',
    'src/scripts/showroom.ts',
    'src/styles/ads-rfq.css',
    'tests/ads-keyword-alignment.test.mjs',
  ];
  for (const source of [layout, ...await Promise.all(otherFiles.map(read))]) {
    assert.ok(!source.includes(placeholderGtm));
    assert.doesNotMatch(source, forbiddenPhone);
  }
});
