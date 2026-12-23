# Packaging Design Concepts

**Concept portfolio lab — branding & design track.**
Author: **Ayomide Titus Alonge**, Ibadan, Nigeria.

Three **fictional** Nigerian product lines designed as complete packaging
systems, not just front-of-pack pictures. Every brand, recipe, INCI list and
origin lot here is invented, and labelled concept in the UI, the artwork and
this README. Nothing is for sale, and the regulatory panels are mocks marked
“not for production”.

## The three lines

| Line | Format | System idea |
| --- | --- | --- |
| **Adun Spice Co.** | Stand-up doy pouch, 120 × 180 mm front | Deep-green masterbrand; one hot accent per blend (suya ember, jollof gold, pepper-soup plum) so shoppers find their pepper from two metres |
| **Orewa Skin** | Folding carton, 70 × 110 mm front, 50 mm sides | Warm sand and white space against a loud beauty aisle; variant colour confined to one band |
| **Kolo Coffee Roasters** | Side-gusset bag, 130 × 220 mm front | Near-black bag, roast level as a big number, origin colour-coded for shelf and thumbnail reading |

Each line has **3 SKUs** with distinct accent colours, net weights,
descriptors and fictional ingredient/contents panels.

## What's designed, per line

- **Front, side and back panels** rendered as inline SVG (shapes and
  typography only — no stock photos, no external assets).
- **Flat dieline** at true relative dimensions with panel names and widths,
  3 mm bleed, trim, fold/seal lines and a 5 mm safe zone drawn in.
- **Shelf-impact preview**: the full range side by side, the way a shopper
  actually meets it.
- **Palette** with hex and CMYK values, plus **computed WCAG AA contrast**
  for every text/background pair actually used on pack.
- **Typography hierarchy** with point sizes and enforced floors
  (legal ≥ 6 pt, body ≥ 8 pt).
- **Ingredient/regulatory panel mock**, best-before/batch area, and an
  **EAN-13 barcode placeholder** with quiet zones (explicitly not a real
  barcode).
- **Print specifications**: flat size, artwork size including bleed, colour
  mode note, barcode area.

## Print thinking

- Dielines are data, not drawings: panel widths sum to the flat size, and
  artwork size is flat + bleed on every side. Tests assert the maths
  (spice pouch 260 × 190 mm flat → 266 × 196 mm artwork; carton
  255 × 210 → 261 × 216; coffee bag 340 × 230 → 346 × 236).
- Safe zones keep live matter 5 mm inside trim so seal/fold drift never
  eats type.
- CMYK values are **naive RGB conversions for spec reference** — a real run
  is governed by the printer's ICC profile, substrate and proofing, and the
  UI says so.
- Minimum type sizes are treated as a system rule, tested like code.

## How to view

```bash
npm start        # http://127.0.0.1:4190
npm test         # 47 tests
```

Or open `index.html` directly. Switch product lines and SKUs in the page;
front/side/back, shelf row, dieline, palette, type scale and print specs all
re-render from the single data source in `src/packaging.js`, which is also
what the tests run against — the tested system is the displayed system.

## Tests (actually run: 47 passed, 0 failed)

- Contrast maths against known values (black/white = 21:1) and **AA ≥ 4.5:1
  for all 14 on-pack text pairs**.
- CMYK conversion against known values.
- Dieline/bleed maths and contiguous panel offsets for all three formats.
- SKU completeness: 3+ SKUs per line, all fields present, distinct accents,
  accents present in the palette.
- Minimum type sizes (legal/body floors) and display-size shelf signal.
- Regulatory mocks labelled fictional / not for production; concept
  labelling present; zero external URLs.

## Limitations

- Concept work: effectiveness is unproven — no shelf testing, no sales data,
  no client. Panels are system previews at scale, not production artwork;
  final files would be built in Illustrator/InDesign on the printer's
  dieline with outlined fonts and embedded profiles.
- Fictional recipes/INCI/origins: real food and cosmetics packs in Nigeria
  need NAFDAC registration, verified nutrition/INCI data and legal review;
  coffee origin claims need supply-chain verification.
- Barcode is a placeholder pattern, not a scannable EAN-13; a real code
  needs GS1 registration and print-grade generation.
- Naive CMYK will shift on film vs board vs matte laminate — proofing is
  part of the production step, not optional.

## Production next steps

1. Printer dielines + substrate selection, ICC-profiled CMYK, spot-colour
   decisions for masterbrand/accent inks.
2. Regulatory copy sign-off (NAFDAC), GS1 barcode, nutrition/INCI verified
   by the manufacturer.
3. Physical mock-ups and shelf photography; legibility check at 2 m and as
   e-commerce thumbnails.
4. Range architecture review before SKU #4 — accents and naming must scale.

## Interview talking points

- Why design the dieline and back panel, not just the front: most packaging
  failures are production failures (bleed, safe zones, legal type, barcode
  quiet zones), and they are preventable at design stage.
- Range architecture: one masterbrand + one accent per SKU balances
  findability against family recognition.
- Treating contrast and type floors as tested constraints, the same
  discipline as accessibility in UI work.
- Honest labelling: concept work presented as concept, with the regulatory
  and proofing steps named instead of implied.
