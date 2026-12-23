/* Renders the packaging concepts from src/packaging.js (single source).
   All artwork is inline SVG shapes/typography — no stock photos. */
(function () {
  'use strict';
  var P = window.Packaging;
  var state = { line: 0, sku: 0 };

  function esc(s) {
    return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;')
      .replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }
  function wrap(text, maxChars) {
    var words = text.split(' '), lines = [], cur = '';
    words.forEach(function (w) {
      if ((cur + ' ' + w).trim().length > maxChars && cur) { lines.push(cur); cur = w; }
      else cur = (cur + ' ' + w).trim();
    });
    if (cur) lines.push(cur);
    return lines;
  }
  function tspans(lines, x, y, dy, attrs) {
    return '<text x="' + x + '" y="' + y + '" ' + attrs + '>' +
      lines.map(function (l, i) {
        return '<tspan x="' + x + '" dy="' + (i === 0 ? 0 : dy) + '">' + esc(l) + '</tspan>';
      }).join('') + '</text>';
  }
  function panelOf(line, role) {
    return line.dieline.panels.filter(function (p) { return p.role === role; })[0];
  }
  function barcode(x, y, w, h) {
    var bars = '', bx = x + 6, seed = 7;
    while (bx < x + w - 8) {
      seed = (seed * 37 + 11) % 13;
      var bw = 1 + (seed % 3);
      if (seed % 2 === 0) bars += '<rect x="' + bx + '" y="' + (y + 4) + '" width="' + bw +
        '" height="' + (h - 22) + '" fill="#111"/>';
      bx += bw + 1.6;
    }
    return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h +
      '" fill="#fff" stroke="#999"/>' + bars +
      '<text x="' + (x + w / 2) + '" y="' + (y + h - 5) + '" text-anchor="middle" ' +
      'font-size="8.5" fill="#111">EAN-13 placeholder — not a real barcode</text>';
  }
  /* Decorative motif per line: arcs (spice), botanical stem (skin), rings (coffee). */
  function motif(line, cx, cy, colour) {
    var out = '', i;
    if (line.id === 'adun-spice') {
      for (i = 0; i < 4; i++) out += '<path d="M ' + (cx - 52 + i * 9) + ' ' + cy +
        ' A ' + (52 - i * 9) + ' ' + (52 - i * 9) + ' 0 0 1 ' + (cx + 52 - i * 9) + ' ' + cy +
        '" fill="none" stroke="' + colour + '" stroke-width="3" opacity="' + (0.95 - i * 0.18) + '"/>';
    } else if (line.id === 'orewa-skin') {
      out += '<path d="M ' + cx + ' ' + (cy + 34) + ' C ' + (cx - 4) + ' ' + cy + ', ' +
        (cx + 4) + ' ' + (cy - 20) + ', ' + cx + ' ' + (cy - 38) +
        '" fill="none" stroke="' + colour + '" stroke-width="3"/>';
      [-22, -6, 12].forEach(function (dy, j) {
        var dir = j % 2 === 0 ? -1 : 1;
        out += '<ellipse cx="' + (cx + dir * 15) + '" cy="' + (cy + dy) + '" rx="16" ry="7" ' +
          'fill="' + colour + '" opacity="0.75" transform="rotate(' + (dir * -28) + ' ' +
          (cx + dir * 15) + ' ' + (cy + dy) + ')"/>';
      });
    } else {
      for (i = 0; i < 3; i++) out += '<circle cx="' + cx + '" cy="' + cy + '" r="' + (36 - i * 11) +
        '" fill="none" stroke="' + colour + '" stroke-width="3" opacity="' + (0.95 - i * 0.22) + '"/>';
      out += '<path d="M ' + cx + ' ' + (cy - 14) + ' C ' + (cx - 9) + ' ' + (cy - 5) + ', ' +
        (cx + 9) + ' ' + (cy + 5) + ', ' + cx + ' ' + (cy + 14) +
        '" fill="none" stroke="' + colour + '" stroke-width="3"/>';
    }
    return out;
  }

  function frontSvg(line, sku, scale) {
    var panel = panelOf(line, 'front');
    var w = panel.w * scale, h = line.dieline.panelHeightMm * scale;
    var field = line.palette[0].hex, ink = line.palette[1].hex;
    var nameLines = wrap(sku.name, 16);
    return '<svg width="' + w + '" height="' + h + '" viewBox="0 0 ' + w + ' ' + h +
      '" role="img" aria-label="' + esc(line.brand + ' ' + sku.name + ' front of pack (concept)') + '">' +
      '<rect width="' + w + '" height="' + h + '" fill="' + field + '"/>' +
      motif(line, w / 2, h * 0.30, sku.accent) +
      tspans(wrap(line.brand, 18), w / 2, h * 0.52, 30,
        'text-anchor="middle" font-size="27" font-weight="800" fill="' + ink + '"') +
      '<rect x="0" y="' + (h * 0.62) + '" width="' + w + '" height="' + (h * 0.20) +
        '" fill="' + sku.accent + '"/>' +
      tspans(nameLines, w / 2, h * 0.62 + 30, 25,
        'text-anchor="middle" font-size="21" font-weight="700" fill="#ffffff"') +
      '<text x="' + (w / 2) + '" y="' + (h * 0.62 + 30 + nameLines.length * 25) +
        '" text-anchor="middle" font-size="12.5" fill="#ffffff">' + esc(sku.heat) + '</text>' +
      tspans(wrap(sku.descriptor, 30), w / 2, h * 0.88, 16,
        'text-anchor="middle" font-size="12" fill="' + ink + '"') +
      '<text x="' + (w / 2) + '" y="' + (h - 12) + '" text-anchor="middle" font-size="13" ' +
        'font-weight="700" fill="' + ink + '">Net ' + esc(sku.netWeight) + ' · CONCEPT</text></svg>';
  }

  function backSvg(line, sku, scale) {
    var panel = panelOf(line, 'back');
    var w = panel.w * scale, h = line.dieline.panelHeightMm * scale;
    var light = line.id === 'orewa-skin' ? line.palette[0].hex : '#FFF7E6';
    if (line.id === 'kolo-coffee') light = '#F3E9D7';
    var ink = '#1F2937';
    var y = 34, out = '<svg width="' + w + '" height="' + h + '" viewBox="0 0 ' + w + ' ' + h +
      '" role="img" aria-label="' + esc(line.brand + ' back of pack (concept mock)') + '">' +
      '<rect width="' + w + '" height="' + h + '" fill="' + light + '"/>' +
      '<rect width="' + w + '" height="10" fill="' + sku.accent + '"/>';
    out += tspans([line.brand + ' — ' + sku.name], 16, y, 18,
      'font-size="15" font-weight="800" fill="' + ink + '"'); y += 30;
    out += tspans(wrap(line.story, 34), 16, y, 15, 'font-size="11" fill="' + ink + '"');
    y += wrap(line.story, 34).length * 15 + 16;
    out += '<text x="16" y="' + y + '" font-size="11" font-weight="800" fill="' + ink +
      '">INGREDIENTS / CONTENTS (mock)</text>'; y += 16;
    out += tspans(wrap(sku.ingredients, 38), 16, y, 13.5, 'font-size="10" fill="' + ink + '"');
    y += wrap(sku.ingredients, 38).length * 13.5 + 16;
    out += '<text x="16" y="' + y + '" font-size="11" font-weight="800" fill="' + ink +
      '">REGULATORY PANEL (mock)</text>'; y += 16;
    out += tspans(wrap(line.regulatoryMock, 38), 16, y, 13.5, 'font-size="10" fill="' + ink + '"');
    y += wrap(line.regulatoryMock, 38).length * 13.5 + 14;
    out += '<text x="16" y="' + y + '" font-size="10" fill="' + ink +
      '">Best before / batch: __________</text>';
    out += barcode(w - 128, h - 74, 112, 58);
    out += '<text x="16" y="' + (h - 16) + '" font-size="10" font-weight="700" fill="' + ink +
      '">Net ' + esc(sku.netWeight) + ' · CONCEPT — not for production</text></svg>';
    return out;
  }

  function sideSvg(line, sku, scale) {
    var panel = panelOf(line, 'side') || panelOf(line, 'seal');
    var w = Math.max(panel.w * scale, 74), h = line.dieline.panelHeightMm * scale;
    return '<svg width="' + w + '" height="' + h + '" viewBox="0 0 ' + w + ' ' + h +
      '" role="img" aria-label="' + esc(line.brand + ' side panel (concept)') + '">' +
      '<rect width="' + w + '" height="' + h + '" fill="' + sku.accent + '"/>' +
      '<text transform="rotate(-90 ' + (w / 2) + ' ' + (h / 2) + ')" x="' + (w / 2) +
      '" y="' + (h / 2) + '" text-anchor="middle" font-size="15" font-weight="800" ' +
      'fill="#ffffff" letter-spacing="2">' + esc((line.brand + ' · ' + sku.name).toUpperCase()) +
      '</text><text x="' + (w / 2) + '" y="' + (h - 12) + '" text-anchor="middle" ' +
      'font-size="10" fill="#ffffff">CONCEPT</text></svg>';
  }

  function dielineSvg(line) {
    var t = P.dielineTotals(line), scale = 2.4;
    var w = t.artworkW * scale, h = t.artworkH * scale, b = P.BLEED_MM * scale;
    var out = '<svg width="' + w + '" height="' + (h + 34) + '" viewBox="0 0 ' + w + ' ' + (h + 34) +
      '" role="img" aria-label="' + esc(line.brand + ' flat dieline with bleed and safe zones') + '">' +
      '<rect x="0" y="0" width="' + w + '" height="' + h + '" fill="#fde68a" opacity="0.55"/>' +
      '<rect x="' + b + '" y="' + b + '" width="' + (t.flatW * scale) + '" height="' +
      (t.flatH * scale) + '" fill="#ffffff" stroke="#111" stroke-width="1.5"/>';
    var topY = b + line.dieline.topMm * scale;
    var panelH = line.dieline.panelHeightMm * scale;
    P.panelOffsets(line).forEach(function (p) {
      var x = b + p.x * scale, pw = p.w * scale;
      var fill = p.role === 'front' ? '#dcfce7' : p.role === 'back' ? '#dbeafe' :
        p.role === 'side' ? '#fef3c7' : '#f3f4f6';
      out += '<rect x="' + x + '" y="' + topY + '" width="' + pw + '" height="' + panelH +
        '" fill="' + fill + '" stroke="#6b7280" stroke-dasharray="5 4"/>' +
        '<rect x="' + (x + P.SAFE_MM * scale) + '" y="' + (topY + P.SAFE_MM * scale) +
        '" width="' + Math.max(pw - P.SAFE_MM * 2 * scale, 1) + '" height="' +
        (panelH - P.SAFE_MM * 2 * scale) + '" fill="none" stroke="#dc2626" ' +
        'stroke-dasharray="2 3" opacity="0.7"/>' +
        '<text x="' + (x + pw / 2) + '" y="' + (topY + 18) + '" text-anchor="middle" ' +
        'font-size="11" font-weight="700" fill="#111">' + esc(p.name) + '</text>' +
        '<text x="' + (x + pw / 2) + '" y="' + (topY + 33) + '" text-anchor="middle" ' +
        'font-size="10" fill="#374151">' + p.w + ' mm</text>';
    });
    out += '<text x="' + (w / 2) + '" y="' + (h + 22) + '" text-anchor="middle" font-size="12" ' +
      'fill="#374151">Flat ' + t.flatW + ' × ' + t.flatH + ' mm · artwork ' + t.artworkW + ' × ' +
      t.artworkH + ' mm incl. ' + P.BLEED_MM + ' mm bleed (amber) · red dashed = ' + P.SAFE_MM +
      ' mm safe zone · panel height ' + line.dieline.panelHeightMm + ' mm</text></svg>';
    return out;
  }

  function render() {
    var line = P.lines[state.line], sku = line.skus[state.sku];
    var specs = P.printSpecs(line);

    document.getElementById('line-nav').innerHTML = P.lines.map(function (l, i) {
      return '<button type="button" data-line="' + i + '" aria-pressed="' +
        (i === state.line) + '">' + esc(l.brand) + '</button>';
    }).join('');

    var paletteRows = line.palette.map(function (c) {
      return '<tr><td><span class="chip" style="background:' + c.hex + '"></span>' +
        esc(c.name) + '</td><td>' + c.hex + '</td><td>' + P.cmykString(c.hex) +
        '</td><td>' + esc(c.use) + '</td></tr>';
    }).join('');
    var pairRows = line.textPairs.map(function (pair) {
      var ratio = P.contrastRatio(pair.fg, pair.bg);
      return '<tr><td>' + esc(pair.label) + '</td><td>' + pair.fg + ' on ' + pair.bg +
        '</td><td>' + ratio.toFixed(2) + ':1</td><td class="' +
        (ratio >= 4.5 ? 'pass' : '') + '">' + (ratio >= 4.5 ? 'AA pass' : 'FAIL') + '</td></tr>';
    }).join('');
    var typeRows = line.typeScale.map(function (t) {
      return '<tr><td>' + esc(t.role) + '</td><td>' + t.pt + ' pt</td><td>' +
        esc(t.weight) + '</td><td>' + esc(t.note) + '</td></tr>';
    }).join('');
    var specRows = Object.keys(specs).map(function (k) {
      return '<tr><td>' + esc(k) + '</td><td>' + esc(String(specs[k])) + '</td></tr>';
    }).join('');

    document.getElementById('app').innerHTML =
      '<section class="card"><h2>' + esc(line.brand) +
      ' <span class="concept-tag">Fictional concept</span></h2>' +
      '<p class="sub">' + esc(line.category) + ' · ' + esc(line.packFormat) + '</p>' +
      '<p>' + esc(line.story) + '</p>' +
      '<div class="sku-tabs" role="group" aria-label="SKU variants">' +
      line.skus.map(function (s, i) {
        return '<button type="button" data-sku="' + i + '" aria-pressed="' + (i === state.sku) +
          '"><span class="swatch" style="background:' + s.accent + '"></span>' +
          esc(s.name) + '</button>';
      }).join('') + '</div>' +
      '<div class="panels">' +
      '<figure class="panel">' + frontSvg(line, sku, 2.2) +
      '<figcaption>Front — ' + panelOf(line, 'front').w + ' × ' +
      line.dieline.panelHeightMm + ' mm</figcaption></figure>' +
      '<figure class="panel">' + sideSvg(line, sku, 2.2) +
      '<figcaption>Side panel</figcaption></figure>' +
      '<figure class="panel">' + backSvg(line, sku, 2.2) +
      '<figcaption>Back — ingredients &amp; regulatory mock, barcode placeholder</figcaption></figure>' +
      '</div></section>' +

      '<section class="card"><h3>Shelf impact — the range together</h3>' +
      '<p class="sub">One masterbrand, one accent per SKU: findable from two metres, ' +
      'still one family up close.</p><div class="shelf">' +
      line.skus.map(function (s) {
        return '<figure>' + frontSvg(line, s, 1.15) + '<figcaption>' + esc(s.name) +
          ' · ' + esc(s.netWeight) + '</figcaption></figure>';
      }).join('') + '</div></section>' +

      '<section class="card"><h3>Flat dieline</h3>' +
      '<p class="sub">Printed flat, then folded/sealed. Bleed, trim, fold lines and safe ' +
      'zones are part of the design, not an afterthought.</p>' +
      '<div class="dieline-wrap">' + dielineSvg(line) + '</div></section>' +

      '<div class="grid2">' +
      '<section class="card"><h3>Palette — screen &amp; print values</h3><table>' +
      '<tr><th>Token</th><th>Hex</th><th>CMYK*</th><th>Use</th></tr>' + paletteRows +
      '</table><p class="sub">*Naive conversion for spec reference; printer ICC profile ' +
      'governs production.</p>' +
      '<h3>Text contrast (WCAG AA, computed)</h3><table>' +
      '<tr><th>Pair</th><th>Colours</th><th>Ratio</th><th>Verdict</th></tr>' + pairRows +
      '</table></section>' +
      '<section class="card"><h3>Typography hierarchy</h3><table>' +
      '<tr><th>Role</th><th>Size</th><th>Weight</th><th>Note</th></tr>' + typeRows +
      '</table><p class="sub">Legal floor ' + P.MIN_LEGAL_PT + ' pt, body floor ' +
      P.MIN_BODY_PT + ' pt — enforced in tests.</p>' +
      '<h3>Print specifications</h3><table>' + specRows + '</table></section>' +
      '</div>';

    document.querySelectorAll('[data-line]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        state.line = Number(btn.getAttribute('data-line')); state.sku = 0; render();
      });
    });
    document.querySelectorAll('[data-sku]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        state.sku = Number(btn.getAttribute('data-sku')); render();
      });
    });
  }

  render();
})();
