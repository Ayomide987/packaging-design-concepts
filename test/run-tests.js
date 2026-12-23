/* Tests for Packaging Design Concepts. Run: npm test */
'use strict';
const assert = require('assert');
const fs = require('fs');
const path = require('path');
const P = require('../src/packaging.js');

let passed = 0, failed = 0;
function test(name, fn) {
  try { fn(); passed++; console.log('ok - ' + name); }
  catch (err) { failed++; console.log('FAIL - ' + name + ': ' + err.message); }
}

/* --- colour maths against known values --- */
test('contrast black on white is 21:1', () => {
  assert.ok(Math.abs(P.contrastRatio('#000000', '#FFFFFF') - 21) < 0.01);
});
test('contrast of a colour with itself is 1:1', () => {
  assert.ok(Math.abs(P.contrastRatio('#14532D', '#14532D') - 1) < 0.001);
});
test('CMYK conversion: pure red, black, white', () => {
  assert.deepStrictEqual(P.hexToCmyk('#FF0000'), { c: 0, m: 100, y: 100, k: 0 });
  assert.deepStrictEqual(P.hexToCmyk('#000000'), { c: 0, m: 0, y: 0, k: 100 });
  assert.deepStrictEqual(P.hexToCmyk('#FFFFFF'), { c: 0, m: 0, y: 0, k: 0 });
});

/* --- every declared text pair passes WCAG AA --- */
P.lines.forEach((line) => {
  line.textPairs.forEach((pair) => {
    test(`AA contrast ${line.id}: ${pair.label}`, () => {
      const ratio = P.contrastRatio(pair.fg, pair.bg);
      assert.ok(ratio >= 4.5, `ratio ${ratio.toFixed(2)} < 4.5`);
    });
  });
});

/* --- dieline / bleed maths --- */
const expectedFlat = {
  'adun-spice': { w: 260, h: 190 },   // 10+120+120+10, 5+180+5
  'orewa-skin': { w: 255, h: 210 },   // 15+50+70+50+70, 50+110+50
  'kolo-coffee': { w: 340, h: 230 }   // 40+130+40+130, 5+220+5
};
P.lines.forEach((line) => {
  test(`dieline flat size ${line.id}`, () => {
    const t = P.dielineTotals(line);
    assert.strictEqual(t.flatW, expectedFlat[line.id].w);
    assert.strictEqual(t.flatH, expectedFlat[line.id].h);
  });
  test(`artwork adds bleed on every side ${line.id}`, () => {
    const t = P.dielineTotals(line);
    assert.strictEqual(t.artworkW, t.flatW + P.BLEED_MM * 2);
    assert.strictEqual(t.artworkH, t.flatH + P.BLEED_MM * 2);
    assert.strictEqual(P.BLEED_MM, 3);
    assert.strictEqual(P.SAFE_MM, 5);
  });
  test(`panel offsets are contiguous ${line.id}`, () => {
    const offsets = P.panelOffsets(line);
    let x = 0;
    offsets.forEach((p) => { assert.strictEqual(p.x, x); x += p.w; });
    assert.strictEqual(x, P.dielineTotals(line).flatW);
  });
  test(`front and back panels exist ${line.id}`, () => {
    const roles = line.dieline.panels.map((p) => p.role);
    assert.ok(roles.includes('front') && roles.includes('back'));
  });
});

/* --- SKU variant completeness --- */
test('three fictional product lines, each flagged concept', () => {
  assert.strictEqual(P.lines.length, 3);
  P.lines.forEach((l) => assert.strictEqual(l.concept, true));
});
P.lines.forEach((line) => {
  test(`SKU completeness ${line.id} (3+ SKUs, fields, distinct accents)`, () => {
    assert.deepStrictEqual(P.skuIssues(line), []);
  });
  test(`every SKU accent is in the palette ${line.id}`, () => {
    const hexes = line.palette.map((c) => c.hex.toUpperCase());
    line.skus.forEach((s) => assert.ok(hexes.includes(s.accent.toUpperCase()), s.name));
  });
  test(`regulatory mock labelled not for production ${line.id}`, () => {
    assert.ok(/not for production/i.test(line.regulatoryMock));
    assert.ok(/fictional/i.test(line.regulatoryMock));
  });
});

/* --- typography floors --- */
P.lines.forEach((line) => {
  test(`min type sizes respected ${line.id}`, () => {
    line.typeScale.forEach((t) => {
      assert.ok(t.pt >= P.MIN_LEGAL_PT, `${t.role} at ${t.pt}pt below legal floor`);
      if (/body/i.test(t.role)) assert.ok(t.pt >= P.MIN_BODY_PT, `${t.role} below body floor`);
    });
    const sizes = line.typeScale.map((t) => t.pt);
    assert.ok(Math.max(...sizes) >= 24, 'display size too small for shelf impact');
  });
});

/* --- print specs + honesty labelling --- */
P.lines.forEach((line) => {
  test(`print specs complete ${line.id}`, () => {
    const s = P.printSpecs(line);
    assert.ok(s.flatSizeMm.includes('mm') && s.artworkSizeMm.includes('bleed'));
    assert.ok(/EAN-13 placeholder/.test(s.barcode));
    assert.ok(/CMYK/.test(s.colourMode));
  });
});
test('no external URLs in page assets (zero dependencies)', () => {
  ['index.html', 'styles.css', 'app.js', 'src/packaging.js'].forEach((f) => {
    const src = fs.readFileSync(path.join(__dirname, '..', f), 'utf8');
    assert.ok(!/https?:\/\//.test(src), f + ' references an external URL');
  });
});
test('concept labelling present in page and data', () => {
  const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
  assert.ok(/fictional/i.test(html) && /concept/i.test(html));
  const js = fs.readFileSync(path.join(__dirname, '..', 'app.js'), 'utf8');
  assert.ok(/not a real barcode/i.test(js));
  assert.ok(/CONCEPT/.test(js));
});

console.log(`\n${passed} passed, ${failed} failed, ${passed + failed} total`);
process.exit(failed ? 1 : 0);
