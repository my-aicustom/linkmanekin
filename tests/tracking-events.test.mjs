import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';

const read = path => readFile(new URL(`../${path}`, import.meta.url), 'utf8');
const forbiddenPhone = new RegExp(['813', '8989', '6052'].join('-') + '|' + '62' + '813');
const placeholderGtm = 'GTM-' + 'X'.repeat(7);

test('ads-tracking exports pushTrackingEvent and wires all CTA & outbound events', async () => {
  const source = await read('src/scripts/ads-tracking.ts');

  assert.match(source, /export function pushTrackingEvent\(/);
  assert.match(source, /export function pushWhatsAppLeadEvent\(/);
  for (const eventName of [
    'whatsapp_click',
    'quote_modal_open',
    'view_product_spec',
    'outbound_channel_click',
  ]) {
    assert.ok(source.includes(`'${eventName}'`), `Missing event ${eventName}`);
  }
  assert.match(source, /\[data-quote-open\]/);
  assert.match(source, /\[data-spec-open\]/);
  for (const host of ['shopee.co.id', 'tokopedia.com', 'instagram.com', 'tiktok.com', 'maps.app.goo.gl']) {
    assert.ok(source.includes(host), `Missing outbound host ${host}`);
  }
  assert.ok(!source.includes(placeholderGtm));
  assert.doesNotMatch(source, forbiddenPhone);
});
