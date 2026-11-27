/* Minimal .xlsx READER for the Pharmacy Portal. READ ONLY and runs entirely in the browser: the file never
   leaves the device and there is no third-party code. Supports text, numbers and cached formula values.
   Usage: MiniXlsxRead.read(arrayBuffer).then(sheets => ...) where sheets = [{ name, cells }] and
   cells is an object keyed "row,col" (both 0-based) with { v: value, t: "s" | "n" }. */
(function (root) {
  "use strict";
  var dec = new TextDecoder("utf-8");
  function u16(b, o) { return b[o] | (b[o + 1] << 8); }
  function u32(b, o) { return (b[o] | (b[o + 1] << 8) | (b[o + 2] << 16) | (b[o + 3] << 24)) >>> 0; }
  function inflate(data) {
    var ds = new DecompressionStream("deflate-raw");
    var w = ds.writable.getWriter(); w.write(data); w.close();
    return new Response(ds.readable).arrayBuffer().then(function (a) { return new Uint8Array(a); });
  }
  function unzip(buf) {
    var b = new Uint8Array(buf), i = b.length - 22, files = {};
    while (i >= 0 && u32(b, i) !== 0x06054b50) i--;
    if (i < 0) throw new Error("This is not an Excel (.xlsx) file.");
    var n = u16(b, i + 10), p = u32(b, i + 16), jobs = [];
    for (var k = 0; k < n; k++) {
      if (u32(b, p) !== 0x02014b50) throw new Error("The Excel file is damaged.");
      var method = u16(b, p + 10), csize = u32(b, p + 20), nl = u16(b, p + 28), el = u16(b, p + 30), cl = u16(b, p + 32), lo = u32(b, p + 42);
      var name = dec.decode(b.subarray(p + 46, p + 46 + nl));
      p += 46 + nl + el + cl;
      if (!/^xl\/(workbook\.xml|_rels\/workbook\.xml\.rels|sharedStrings\.xml|worksheets\/[^\/]+\.xml)$/.test(name)) continue;
      (function (name, method, csize, lo) {
        var ds = lo + 30 + u16(b, lo + 26) + u16(b, lo + 28), raw = b.subarray(ds, ds + csize);
        jobs.push((method === 0 ? Promise.resolve(raw) : method === 8 ? inflate(raw) : Promise.reject(new Error("Unsupported compression in the Excel file.")))
          .then(function (d) { files[name] = dec.decode(d); }));
      })(name, method, csize, lo);
    }
    return Promise.all(jobs).then(function () { return files; });
  }
  function xml(s) { return new DOMParser().parseFromString(s, "application/xml"); }
  function kids(el, tag) { var o = []; for (var c = el.firstChild; c; c = c.nextSibling) if (c.nodeType === 1 && c.localName === tag) o.push(c); return o; }
  function first(el, tag) { return kids(el, tag)[0] || null; }
  function colIdx(ref) { var m = /^([A-Z]+)(\d+)$/.exec(ref), c = 0, s = m[1]; for (var i = 0; i < s.length; i++) c = c * 26 + s.charCodeAt(i) - 64; return [parseInt(m[2], 10) - 1, c - 1]; }
  function textOf(si) { var t = ""; (function walk(n) { for (var c = n.firstChild; c; c = c.nextSibling) { if (c.nodeType !== 1) continue; if (c.localName === "t") t += c.textContent; else if (c.localName !== "rPh") walk(c); } })(si); return t; }
  function read(buf) {
    return unzip(buf).then(function (f) {
      if (!f["xl/workbook.xml"]) throw new Error("This is not an Excel (.xlsx) file.");
      var shared = [];
      if (f["xl/sharedStrings.xml"]) kids(xml(f["xl/sharedStrings.xml"]).documentElement, "si").forEach(function (si) { shared.push(textOf(si)); });
      var rels = {}; if (f["xl/_rels/workbook.xml.rels"]) kids(xml(f["xl/_rels/workbook.xml.rels"]).documentElement, "Relationship").forEach(function (r) { rels[r.getAttribute("Id")] = r.getAttribute("Target"); });
      var out = [], sheets = first(xml(f["xl/workbook.xml"]).documentElement, "sheets");
      kids(sheets, "sheet").forEach(function (s, idx) {
        var rid = s.getAttributeNS("http://schemas.openxmlformats.org/officeDocument/2006/relationships", "id") || s.getAttribute("r:id");
        var tgt = rels[rid] || ("worksheets/sheet" + (idx + 1) + ".xml"); tgt = tgt.replace(/^\/?(xl\/)?/, "");
        var src = f["xl/" + tgt]; if (!src) return;
        var cells = {}, sd = first(xml(src).documentElement, "sheetData");
        if (sd) kids(sd, "row").forEach(function (row) { kids(row, "c").forEach(function (c) {
          var ref = c.getAttribute("r"); if (!ref) return; var rc = colIdx(ref), t = c.getAttribute("t"), vEl = first(c, "v"), v, ty;
          if (t === "inlineStr") { var is = first(c, "is"); v = is ? textOf(is) : ""; ty = "s"; }
          else if (!vEl) return;
          else if (t === "s") { v = shared[parseInt(vEl.textContent, 10)]; ty = "s"; }
          else if (t === "str" || t === "e") { v = vEl.textContent; ty = "s"; }
          else if (t === "b") { v = vEl.textContent === "1" ? "TRUE" : "FALSE"; ty = "s"; }
          else { v = parseFloat(vEl.textContent); ty = "n"; if (isNaN(v)) return; }
          cells[rc[0] + "," + rc[1]] = { v: v, t: ty };
        }); });
        out.push({ name: s.getAttribute("name"), cells: cells });
      });
      return out;
    });
  }
  root.MiniXlsxRead = { read: read };
})(typeof window !== "undefined" ? window : globalThis);
