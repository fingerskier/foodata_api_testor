const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const root = path.join(__dirname, '../public');
test('FoodData install metadata and icons resolve inside a Pages subpath', () => {
  const data = require('../public/manifest.json');
  const page = new URL('https://example.org/project/');
  assert.match(data.name, /FoodData/);
  assert.equal(data.display, 'standalone');
  for (const field of ['scope', 'start_url', 'id']) assert.equal(new URL(data[field], page).href, page.href);
  for (const size of [192, 512]) {
    const icon = data.icons.find(i => i.sizes === `${size}x${size}` && i.type === 'image/png');
    assert.ok(new URL(icon.src, page).href.startsWith(page.href));
    const png = fs.readFileSync(path.join(root, icon.src));
    assert.equal(png.readUInt32BE(16), size);
    assert.equal(png.readUInt32BE(20), size);
  }
});
