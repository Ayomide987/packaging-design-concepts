/* Packaging Design Concepts — single source of truth.
   Three FICTIONAL product lines (concept work, labelled everywhere).
   Runs in the browser (window.Packaging) and in Node tests (module.exports).
   No real brand, no stock photos, no external assets. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.Packaging = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  var BLEED_MM = 3;      // standard print bleed on every side
  var SAFE_MM = 5;       // keep live matter this far inside the trim
  var MIN_LEGAL_PT = 6;  // smallest legal/regulatory type we will set
  var MIN_BODY_PT = 8;

  /* ---------- colour maths (pure, tested) ---------- */
  function hexToRgb(hex) {
    var h = hex.replace('#', '');
    return {
      r: parseInt(h.slice(0, 2), 16),
      g: parseInt(h.slice(2, 4), 16),
      b: parseInt(h.slice(4, 6), 16)
    };
  }
  function channelLuminance(c) {
    var s = c / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  }
  function relativeLuminance(hex) {
    var rgb = hexToRgb(hex);
    return 0.2126 * channelLuminance(rgb.r) +
           0.7152 * channelLuminance(rgb.g) +
           0.0722 * channelLuminance(rgb.b);
  }
  function contrastRatio(fg, bg) {
    var l1 = relativeLuminance(fg), l2 = relativeLuminance(bg);
    var hi = Math.max(l1, l2), lo = Math.min(l1, l2);
    return (hi + 0.05) / (lo + 0.05);
  }
  /* Naive RGB->CMYK for spec sheets. Real production uses the printer's
     ICC profile; these values are a starting reference, stated as such. */
  function hexToCmyk(hex) {
    var rgb = hexToRgb(hex);
    var r = rgb.r / 255, g = rgb.g / 255, b = rgb.b / 255;
    var k = 1 - Math.max(r, g, b);
    if (k === 1) return { c: 0, m: 0, y: 0, k: 100 };
    return {
      c: Math.round(((1 - r - k) / (1 - k)) * 100),
      m: Math.round(((1 - g - k) / (1 - k)) * 100),
      y: Math.round(((1 - b - k) / (1 - k)) * 100),
      k: Math.round(k * 100)
    };
  }
  function cmykString(hex) {
    var v = hexToCmyk(hex);
    return 'C' + v.c + ' M' + v.m + ' Y' + v.y + ' K' + v.k;
  }

  /* ---------- dieline maths (pure, tested) ---------- */
  /* A dieline is a row of panels (left to right as printed flat) plus
     top/bottom allowances (seals or flaps). Flat size = sum of panels;
     artwork size adds BLEED_MM on every side. */
  function dielineTotals(line) {
    var d = line.dieline;
    var flatW = d.panels.reduce(function (sum, p) { return sum + p.w; }, 0);
    var flatH = d.topMm + d.panelHeightMm + d.bottomMm;
    return {
      flatW: flatW,
      flatH: flatH,
      artworkW: flatW + BLEED_MM * 2,
      artworkH: flatH + BLEED_MM * 2,
      bleedMm: BLEED_MM,
      safeMm: SAFE_MM
    };
  }
  function panelOffsets(line) {
    var x = 0;
    return line.dieline.panels.map(function (p) {
      var out = { name: p.name, role: p.role, x: x, w: p.w };
      x += p.w;
      return out;
    });
  }

  /* ---------- the three fictional product lines ---------- */
  var lines = [
    {
      id: 'adun-spice',
      brand: 'Adun Spice Co.',
      concept: true,
      category: 'Nigerian spice blends — stand-up pouch',
      story: 'Market-stall colour, supermarket discipline. A deep green ' +
        'masterbrand carries the range; each blend owns one hot accent so ' +
        'shoppers can find their pepper from two metres away.',
      packFormat: 'Stand-up doy pouch, matte film, resealable zip',
      dieline: {
        panelHeightMm: 180, topMm: 5, bottomMm: 5,
        panels: [
          { name: 'Left seal', role: 'seal', w: 10 },
          { name: 'Front', role: 'front', w: 120 },
          { name: 'Back', role: 'back', w: 120 },
          { name: 'Right seal', role: 'seal', w: 10 }
        ]
      },
      palette: [
        { name: 'Masterbrand green', hex: '#14532D', use: 'Front field, masterbrand block' },
        { name: 'Cream', hex: '#FFF7E6', use: 'Primary text on green' },
        { name: 'Suya ember', hex: '#B91C1C', use: 'SKU accent — Suya Pepper' },
        { name: 'Jollof gold', hex: '#B45309', use: 'SKU accent — Jollof Base' },
        { name: 'Pepper-soup plum', hex: '#6D28D9', use: 'SKU accent — Pepper Soup' },
        { name: 'Ink', hex: '#1F2937', use: 'Back-panel body text on cream' }
      ],
      textPairs: [
        { fg: '#FFF7E6', bg: '#14532D', label: 'Cream on masterbrand green (front)' },
        { fg: '#FFFFFF', bg: '#B91C1C', label: 'White on suya ember (SKU band)' },
        { fg: '#FFFFFF', bg: '#B45309', label: 'White on jollof gold (SKU band)' },
        { fg: '#FFFFFF', bg: '#6D28D9', label: 'White on pepper-soup plum (SKU band)' },
        { fg: '#1F2937', bg: '#FFF7E6', label: 'Ink on cream (back panel)' }
      ],
      typeScale: [
        { role: 'Brand wordmark', pt: 34, weight: 'ExtraBold', note: 'Front, top third' },
        { role: 'Product name', pt: 26, weight: 'Bold', note: 'SKU band, two lines max' },
        { role: 'Descriptor', pt: 11, weight: 'Medium', note: 'Heat level + use line' },
        { role: 'Back-panel body', pt: 8.5, weight: 'Regular', note: 'Story, directions' },
        { role: 'Legal / ingredients', pt: 6.5, weight: 'Regular', note: 'Never below 6pt' }
      ],
      skus: [
        { name: 'Suya Pepper Blend', accent: '#B91C1C', netWeight: '100 g', heat: 'Hot — 4/5',
          descriptor: 'Groundnut, chilli & warm spice for grilled meats',
          ingredients: 'Roasted groundnut, dried chilli, ginger, garlic, ' +
            'cloves, salt, smoked paprika (fictional recipe).' },
        { name: 'Jollof Base Blend', accent: '#B45309', netWeight: '100 g', heat: 'Medium — 3/5',
          descriptor: 'Tomato, thyme & bay for party jollof at home',
          ingredients: 'Tomato powder, thyme, bay leaf, curry powder, ' +
            'onion, white pepper, salt (fictional recipe).' },
        { name: 'Pepper Soup Spice', accent: '#6D28D9', netWeight: '80 g', heat: 'Warming — 2/5',
          descriptor: 'Uda, ehuru & scent leaf for catfish or goat',
          ingredients: 'Uda pods, ehuru, uziza seed, scent leaf, ginger, ' +
            'salt (fictional recipe).' }
      ],
      regulatoryMock: 'Ingredients, allergen advice (contains groundnut ' +
        'where stated), best-before panel, batch code area, manufacturer ' +
        'placeholder. Fictional mock — not for production; real packs need ' +
        'NAFDAC registration and verified nutrition data.'
    },
    {
      id: 'orewa-skin',
      brand: 'Orewa Skin',
      concept: true,
      category: 'Skincare — folding carton for a glass jar',
      story: 'Calm shelf presence against loud beauty aisles: warm sand, ' +
        'one botanical line motif, generous white space. Variant colour ' +
        'lives in a single band so the range reads as one family.',
      packFormat: 'Folding carton, 350gsm board, soft-touch lamination',
      dieline: {
        panelHeightMm: 110, topMm: 50, bottomMm: 50,
        panels: [
          { name: 'Glue flap', role: 'flap', w: 15 },
          { name: 'Side (INCI)', role: 'side', w: 50 },
          { name: 'Front', role: 'front', w: 70 },
          { name: 'Side (directions)', role: 'side', w: 50 },
          { name: 'Back', role: 'back', w: 70 }
        ]
      },
      palette: [
        { name: 'Warm sand', hex: '#F5EFE6', use: 'Carton field' },
        { name: 'Deep umber', hex: '#3B2A20', use: 'Primary text on sand' },
        { name: 'Shea clay', hex: '#9A3412', use: 'SKU accent — Shea Whip' },
        { name: 'Hibiscus', hex: '#9D174D', use: 'SKU accent — Hibiscus Glow' },
        { name: 'Baobab teal', hex: '#115E59', use: 'SKU accent — Baobab Calm' },
        { name: 'White', hex: '#FFFFFF', use: 'Text on SKU bands' }
      ],
      textPairs: [
        { fg: '#3B2A20', bg: '#F5EFE6', label: 'Umber on warm sand (front/back)' },
        { fg: '#FFFFFF', bg: '#9A3412', label: 'White on shea clay (SKU band)' },
        { fg: '#FFFFFF', bg: '#9D174D', label: 'White on hibiscus (SKU band)' },
        { fg: '#FFFFFF', bg: '#115E59', label: 'White on baobab teal (SKU band)' }
      ],
      typeScale: [
        { role: 'Brand wordmark', pt: 24, weight: 'Light, letterspaced', note: 'Front, centred' },
        { role: 'Product name', pt: 16, weight: 'SemiBold', note: 'On SKU band' },
        { role: 'Descriptor', pt: 9.5, weight: 'Regular', note: 'Skin type + key ingredient' },
        { role: 'Side-panel body', pt: 8, weight: 'Regular', note: 'Directions, INCI list' },
        { role: 'Legal / warnings', pt: 6, weight: 'Regular', note: 'Floor size, never smaller' }
      ],
      skus: [
        { name: 'Shea Whip Body Butter', accent: '#9A3412', netWeight: '150 ml', heat: 'Dry skin',
          descriptor: 'Whipped shea + cocoa butter',
          ingredients: 'Butyrospermum Parkii Butter, Theobroma Cacao Seed ' +
            'Butter, Cocos Nucifera Oil (fictional INCI mock).' },
        { name: 'Hibiscus Glow Face Cream', accent: '#9D174D', netWeight: '50 ml', heat: 'Dull skin',
          descriptor: 'Hibiscus extract + niacinamide',
          ingredients: 'Aqua, Hibiscus Sabdariffa Flower Extract, ' +
            'Niacinamide, Glycerin (fictional INCI mock).' },
        { name: 'Baobab Calm Moisturiser', accent: '#115E59', netWeight: '100 ml', heat: 'Sensitive skin',
          descriptor: 'Baobab oil + oat extract',
          ingredients: 'Aqua, Adansonia Digitata Seed Oil, Avena Sativa ' +
            'Kernel Extract (fictional INCI mock).' }
      ],
      regulatoryMock: 'INCI list, directions, warnings, period-after-' +
        'opening symbol area, manufacturer placeholder. Fictional mock — ' +
        'not for production; cosmetics need safety assessment and ' +
        'registration before any real sale.'
    },
    {
      id: 'kolo-coffee',
      brand: 'Kolo Coffee Roasters',
      concept: true,
      category: 'Coffee beans — gusseted bag with valve',
      story: 'Roastery honesty: near-black bag, roast level as a big ' +
        'number, origin colour-coded. Built to be read across a cafe ' +
        'shelf and to photograph well for e-commerce thumbnails.',
      packFormat: 'Side-gusset bag, one-way degassing valve, tin tie',
      dieline: {
        panelHeightMm: 220, topMm: 5, bottomMm: 5,
        panels: [
          { name: 'Left gusset', role: 'side', w: 40 },
          { name: 'Front', role: 'front', w: 130 },
          { name: 'Right gusset', role: 'side', w: 40 },
          { name: 'Back', role: 'back', w: 130 }
        ]
      },
      palette: [
        { name: 'Roast black', hex: '#171210', use: 'Bag field' },
        { name: 'Parchment', hex: '#F3E9D7', use: 'Primary text on black' },
        { name: 'Mambilla red', hex: '#991B1B', use: 'SKU accent — Mambilla Plateau' },
        { name: 'Jos amber', hex: '#92400E', use: 'SKU accent — Jos Highlands' },
        { name: 'House blend slate', hex: '#334155', use: 'SKU accent — House Blend' },
        { name: 'Ink', hex: '#1F2937', use: 'Back-panel text on parchment label' }
      ],
      textPairs: [
        { fg: '#F3E9D7', bg: '#171210', label: 'Parchment on roast black (front)' },
        { fg: '#FFFFFF', bg: '#991B1B', label: 'White on Mambilla red (origin band)' },
        { fg: '#FFFFFF', bg: '#92400E', label: 'White on Jos amber (origin band)' },
        { fg: '#FFFFFF', bg: '#334155', label: 'White on house slate (origin band)' },
        { fg: '#1F2937', bg: '#F3E9D7', label: 'Ink on parchment (back label)' }
      ],
      typeScale: [
        { role: 'Brand wordmark', pt: 30, weight: 'Black', note: 'Front, stacked' },
        { role: 'Origin name', pt: 22, weight: 'Bold', note: 'On origin band' },
        { role: 'Roast number', pt: 48, weight: 'Black', note: 'Shelf-distance signal' },
        { role: 'Tasting notes', pt: 10, weight: 'Medium', note: 'Three notes max' },
        { role: 'Legal / roast date', pt: 6.5, weight: 'Regular', note: 'Stamp area on back' }
      ],
      skus: [
        { name: 'Mambilla Plateau', accent: '#991B1B', netWeight: '250 g', heat: 'Roast 3/5',
          descriptor: 'Washed arabica — cocoa, plum, brown sugar',
          ingredients: '100% arabica coffee beans (fictional origin lot).' },
        { name: 'Jos Highlands', accent: '#92400E', netWeight: '250 g', heat: 'Roast 2/5',
          descriptor: 'Honey process — apricot, honey, citrus',
          ingredients: '100% arabica coffee beans (fictional origin lot).' },
        { name: 'House Blend No. 4', accent: '#334155', netWeight: '500 g', heat: 'Roast 4/5',
          descriptor: 'Espresso blend — dark chocolate, hazelnut',
          ingredients: 'Arabica/robusta blend (fictional recipe).' }
      ],
      regulatoryMock: 'Net weight, roast-date stamp area, storage advice, ' +
        'roaster placeholder, recycling note. Fictional mock — not for ' +
        'production; origin claims would need supply-chain verification.'
    }
  ];

  /* ---------- validation helpers (used by tests + UI) ---------- */
  function skuIssues(line) {
    var issues = [];
    if (!line.skus || line.skus.length < 3) issues.push(line.id + ': fewer than 3 SKUs');
    (line.skus || []).forEach(function (sku) {
      ['name', 'accent', 'netWeight', 'descriptor', 'ingredients'].forEach(function (field) {
        if (!sku[field]) issues.push(line.id + '/' + (sku.name || '?') + ': missing ' + field);
      });
      if (sku.accent && !/^#[0-9A-Fa-f]{6}$/.test(sku.accent)) {
        issues.push(line.id + '/' + sku.name + ': accent is not a hex colour');
      }
    });
    var accents = (line.skus || []).map(function (s) { return s.accent; });
    if (new Set(accents).size !== accents.length) {
      issues.push(line.id + ': SKU accent colours are not distinct');
    }
    return issues;
  }

  function printSpecs(line) {
    var t = dielineTotals(line);
    return {
      flatSizeMm: t.flatW + ' × ' + t.flatH + ' mm',
      artworkSizeMm: t.artworkW + ' × ' + t.artworkH + ' mm (incl. ' + BLEED_MM + ' mm bleed)',
      bleedMm: BLEED_MM,
      safeMm: SAFE_MM,
      minLegalPt: MIN_LEGAL_PT,
      minBodyPt: MIN_BODY_PT,
      colourMode: 'CMYK (values are naive conversions — printer ICC profile governs production)',
      barcode: 'EAN-13 placeholder area 37.29 × 25.93 mm at 100%, quiet zones kept clear'
    };
  }

  return {
    BLEED_MM: BLEED_MM, SAFE_MM: SAFE_MM,
    MIN_LEGAL_PT: MIN_LEGAL_PT, MIN_BODY_PT: MIN_BODY_PT,
    hexToRgb: hexToRgb, relativeLuminance: relativeLuminance,
    contrastRatio: contrastRatio, hexToCmyk: hexToCmyk, cmykString: cmykString,
    dielineTotals: dielineTotals, panelOffsets: panelOffsets,
    lines: lines, skuIssues: skuIssues, printSpecs: printSpecs
  };
});
