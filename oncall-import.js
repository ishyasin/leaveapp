/* On-call rota: import from Excel.
   Drop a rota spreadsheet (4-weeks-across layout with "Pharmacist on call" and optional
   "On-site on-call shift" columns) onto the drop zone. The file is read in the browser only. The
   names found in it are shown next to the portal's pharmacists; nothing is written until every
   name has been paired (or skipped) and the pairing has been confirmed. */
(function (root) {
  "use strict";
  var PLACEHOLDER = /^(tbc|tba|tbd|n\/a|na|none|vacant|closed|unfilled|\?+|-+)$/i;

  function pad(n) { return (n < 10 ? "0" : "") + n; }
  function serialToYmd(n) { var d = new Date(Date.UTC(1899, 11, 30) + Math.round(n) * 86400000); return d.getUTCFullYear() + "-" + pad(d.getUTCMonth() + 1) + "-" + pad(d.getUTCDate()); }
  function cellDate(c) {
    if (!c) return null;
    if (c.t === "n") return (c.v >= 36526 && c.v <= 73050) ? serialToYmd(c.v) : null;
    var m = /^(\d{1,2})[\/.\-](\d{1,2})[\/.\-](\d{4})$/.exec(String(c.v).trim());
    if (!m) return null;
    var d = +m[1], mo = +m[2], y = +m[3], dt = new Date(Date.UTC(y, mo - 1, d));
    return (dt.getUTCFullYear() === y && dt.getUTCMonth() === mo - 1 && dt.getUTCDate() === d) ? y + "-" + pad(mo) + "-" + pad(d) : null;
  }
  function clean(v) { return String(v == null ? "" : v).replace(/\s+/g, " ").trim(); }
  function keyOf(s) { return s.toLowerCase(); }

  /* sheets -> { days: [{date, onCall, onSite}], names: [{key,label,onCall,onSite,placeholder}], warnings: [] } */
  function parseRota(sheets) {
    var days = {}, warnings = [], nameMap = {};
    function note(label, field) {
      if (!label) return;
      var k = keyOf(label), e = nameMap[k] || (nameMap[k] = { key: k, label: label, onCall: 0, onSite: 0, placeholder: PLACEHOLDER.test(label) });
      e[field]++;
    }
    sheets.forEach(function (sh) {
      var heads = {}, cells = sh.cells;
      Object.keys(cells).forEach(function (k) {
        var c = cells[k]; if (c.t !== "s") return;
        var t = String(c.v).toLowerCase().replace(/\s+/g, " ");
        if (t.indexOf("pharmacist on call") < 0) return;
        var rc = k.split(","), r = +rc[0], col = +rc[1], h = heads[col];
        if (!h || r < h.row) heads[col] = { row: r, col: col };
      });
      Object.keys(heads).forEach(function (cs) {
        var h = heads[cs], dateCol = h.col - 1, siteCol = -1, sc = cells[h.row + "," + (h.col + 1)];
        if (dateCol < 0) return;
        if (sc && sc.t === "s" && /on-?\s?site/i.test(sc.v)) siteCol = h.col + 1;
        Object.keys(cells).forEach(function (k) {
          var rc = k.split(","), r = +rc[0];
          if (+rc[1] !== dateCol || r <= h.row) return;
          var date = cellDate(cells[k]); if (!date) return;
          var nc = cells[r + "," + h.col], oc = siteCol >= 0 ? cells[r + "," + siteCol] : null;
          var onCall = nc ? clean(nc.v) : "", onSite = oc ? clean(oc.v) : "";
          if (days[date]) { warnings.push("Date " + date + " appears more than once; the first one was used."); return; }
          days[date] = { date: date, onCall: onCall, onSite: onSite };
          note(onCall, "onCall"); note(onSite, "onSite");
        });
      });
    });
    var list = Object.keys(days).sort().map(function (d) { return days[d]; });
    var names = Object.keys(nameMap).map(function (k) { return nameMap[k]; }).sort(function (a, b) { return a.label.localeCompare(b.label); });
    return { days: list, names: names, warnings: warnings };
  }

  root.OncallImportParse = { parseRota: parseRota };
  if (typeof document === "undefined") return;

  /* ---------------- UI ---------------- */
  var esc = function (s) { return escapeHtml(String(s == null ? "" : s)); };
  var S = null;   // { file, parsed, pool }

  function overlay() {
    var o = document.getElementById("xlOverlay");
    if (o) return o;
    o = document.createElement("div"); o.className = "overlay"; o.id = "xlOverlay"; o.style.display = "none";
    o.innerHTML = '<div class="modal" style="max-width:760px;"><h3 style="margin-top:0;">Import rota from Excel</h3><div id="xlSub" class="small"></div><div id="xlModalMsg"></div>' +
      '<div id="xlBody"></div></div>';
    document.body.appendChild(o);
    return o;
  }
  function close() { overlay().style.display = "none"; S = null; }

  function readFile(file) {
    var msg = document.getElementById("xlMsg"); msg.innerHTML = "";
    if (!isLeadPlus(PROFILE)) { showMsg(msg, "Only Lead Pharmacists and above can import a rota.", "error"); return; }
    if (!canEdit()) { showMsg(msg, "Unlock on-call editing first (use the Unlock button at the top of the rota), then drop the file again.", "error"); return; }
    if (!SELECTED_PERIOD) { showMsg(msg, "Create or choose a rota period first (step 1).", "error"); return; }
    if (SELECTED_PERIOD.status === "archived") { showMsg(msg, "This rota period is archived. Reopen it to make changes.", "error"); return; }
    if (!/\.xlsx$/i.test(file.name)) { showMsg(msg, "That is not an .xlsx file. Save the rota as an Excel Workbook (.xlsx) and try again.", "error"); return; }
    if (typeof DecompressionStream === "undefined") { showMsg(msg, "This browser is too old to read Excel files. Use a current Chrome, Edge, Safari or Firefox.", "error"); return; }
    showMsg(msg, "Reading " + esc(file.name) + "\u2026", "ok");
    file.arrayBuffer().then(MiniXlsxRead.read).then(function (sheets) {
      var parsed = parseRota(sheets);
      if (!parsed.days.length) throw new Error("No rota found in that file. I look for columns headed \u201cPharmacist on call\u201d with the date in the column to their left.");
      msg.innerHTML = "";
      S = { file: file, parsed: parsed, pool: poolFor(SELECTED_SITE) };
      if (!S.pool.length) throw new Error("No pharmacists are set up for " + (SITE_LABEL[SELECTED_SITE] || SELECTED_SITE) + " on-call yet (Admin, then On-call pharmacists).");
      render();
    }).catch(function (e) { showMsg(msg, e.message || String(e), "error"); });
  }

  function inPeriod(d) { return d >= SELECTED_PERIOD.start_date && d <= SELECTED_PERIOD.end_date; }

  function render() {
    var p = S.parsed, o = overlay(), days = p.days, within = days.filter(function (d) { return inPeriod(d.date); }), outside = days.length - within.length;
    document.getElementById("xlSub").innerHTML = "<strong>" + esc(S.file.name) + "</strong> \u00b7 " + days.length + " days found (" + fmtDate(days[0].date) + " to " + fmtDate(days[days.length - 1].date) + ")" +
      "<br>Importing into <strong>" + esc(SITE_LABEL[SELECTED_SITE] || SELECTED_SITE) + "</strong>, rota period <strong>" + esc(SELECTED_PERIOD.label) + "</strong> (" + fmtDate(SELECTED_PERIOD.start_date) + " to " + fmtDate(SELECTED_PERIOD.end_date) + ")." +
      (outside ? '<br><span style="color:var(--rejected);">' + outside + " date" + (outside === 1 ? " is" : "s are") + " outside this rota period and will not be imported.</span>" : "");
    if (!within.length) { showMsg(document.getElementById("xlModalMsg"), "None of the dates in this file fall inside the selected rota period. Choose or create the right period first.", "error"); }
    else document.getElementById("xlModalMsg").innerHTML = "";
    var opts = '<option value="">Choose pharmacist\u2026</option>' + S.pool.map(function (x) { return '<option value="' + x.id + '">' + esc(x.full_name) + (x.initials ? " (" + esc(x.initials) + ")" : "") + "</option>"; }).join("") + '<option value="skip">Don\u2019t import this name</option>';
    var rows = p.names.map(function (n, i) {
      var tag = n.placeholder ? '<span class="small"> (looks like a placeholder, not a person)</span>' : "";
      return '<tr><td style="padding:6px 8px 6px 0;"><strong>' + esc(n.label) + "</strong>" + tag + '<div class="small">' + n.onCall + " on call" + (n.onSite ? " \u00b7 " + n.onSite + " on-site" : "") + "</div></td>" +
        '<td style="padding:6px 0;"><select class="xl-pair" data-i="' + i + '" style="width:100%;" aria-label="Portal pharmacist for ' + esc(n.label) + '">' + opts + "</select></td></tr>";
    }).join("");
    document.getElementById("xlBody").innerHTML =
      '<p style="margin:12px 0 6px;"><strong>Pair each name in the spreadsheet with a pharmacist in the portal.</strong> Nothing is changed until you have checked every pairing and tick the box below.</p>' +
      '<table style="width:100%;border-collapse:collapse;"><thead><tr><th style="text-align:left;" class="small">In the spreadsheet</th><th style="text-align:left;" class="small">In the portal</th></tr></thead><tbody>' + rows + "</tbody></table>" +
      '<div id="xlWarn" class="small" style="margin-top:10px;"></div><div id="xlSum" style="margin-top:10px;"></div>' +
      '<label style="display:flex;gap:8px;align-items:flex-start;margin-top:12px;font-weight:400;"><input type="checkbox" id="xlOk" style="margin-top:3px;width:auto;"> <span>I have checked that every name above is paired with the right pharmacist.</span></label>' +
      '<div class="modal-actions"><button type="button" class="secondary" id="xlCancel">Cancel</button><button type="button" class="primary" id="xlGo" disabled>Import rota</button></div>';
    document.getElementById("xlCancel").onclick = close;
    document.getElementById("xlGo").onclick = run;
    document.getElementById("xlOk").onchange = refresh;
    Array.prototype.forEach.call(document.querySelectorAll(".xl-pair"), function (s) { s.onchange = function () { document.getElementById("xlOk").checked = false; refresh(); }; });
    refresh();
    o.style.display = "flex";
  }

  function pairing() { var m = {}; Array.prototype.forEach.call(document.querySelectorAll(".xl-pair"), function (s) { m[S.parsed.names[+s.dataset.i].key] = s.value; }); return m; }

  function plan() {
    var m = pairing(), calls = {}, nOn = 0, nSite = 0, keys = {};
    S.parsed.days.forEach(function (d) {
      if (!inPeriod(d.date)) return;
      [["on_call", d.onCall], ["onsite", d.onSite]].forEach(function (x) {
        if (!x[1]) return; var uid = m[keyOf(x[1])]; if (!uid || uid === "skip") return;
        var ck = x[0] + "|" + uid; (calls[ck] = calls[ck] || { duty: x[0], uid: uid, dates: [] }).dates.push(d.date);
        keys[d.date + "|" + x[0]] = 1; if (x[0] === "on_call") nOn++; else nSite++;
      });
    });
    var replace = ASSIGNMENTS.filter(function (a) { return a.site === SELECTED_SITE && keys[a.shift_date + "|" + a.duty_type]; }).length;
    return { m: m, calls: Object.keys(calls).map(function (k) { return calls[k]; }), nOn: nOn, nSite: nSite, replace: replace };
  }

  function refresh() {
    var pl = plan(), pending = S.parsed.names.filter(function (n) { return !pl.m[n.key]; }).length, ok = document.getElementById("xlOk").checked;
    var used = {}, dup = [];
    S.parsed.names.forEach(function (n) { var v = pl.m[n.key]; if (v && v !== "skip") { (used[v] = used[v] || []).push(n.label); } });
    Object.keys(used).forEach(function (u) { if (used[u].length > 1) { var p = S.pool.filter(function (x) { return x.id === u; })[0]; dup.push(used[u].join(" and ") + " are both paired with " + (p ? p.full_name : "the same pharmacist")); } });
    var unused = S.pool.filter(function (x) { return !used[x.id]; }).map(function (x) { return x.full_name; });
    document.getElementById("xlWarn").innerHTML = (dup.length ? '<div style="color:var(--rejected);margin-bottom:4px;">' + dup.map(esc).join("<br>") + ". Is that right?</div>" : "") +
      (unused.length ? "Portal pharmacists not paired with any name: " + unused.map(esc).join(", ") + "." : "");
    document.getElementById("xlSum").innerHTML = pending ? '<span style="color:var(--pending);font-weight:600;">' + pending + " name" + (pending === 1 ? " still needs" : "s still need") + " a choice.</span>" :
      "This will write <strong>" + pl.nOn + "</strong> overnight on-call slots and <strong>" + pl.nSite + "</strong> on-site slots." + (pl.replace ? " <strong>" + pl.replace + "</strong> slots that already have someone will be replaced." : "") + (S.parsed.warnings.length ? "<br>" + esc(S.parsed.warnings[0]) : "");
    document.getElementById("xlGo").disabled = !(ok && !pending && (pl.nOn + pl.nSite) > 0);
  }

  function run() {
    var pl = plan(), btn = document.getElementById("xlGo"), msg = document.getElementById("xlModalMsg"), done = 0;
    btn.disabled = true; document.getElementById("xlCancel").disabled = true;
    (function next(i) {
      if (i >= pl.calls.length) {
        close(); AUDIT_LOADED = false;
        loadAssignments().then(function () { renderRota(); showMsg(document.getElementById("xlMsg"), "Imported " + pl.nOn + " overnight and " + pl.nSite + " on-site slots from " + esc(S && S.file ? S.file.name : "the file") + ".", "ok"); });
        return;
      }
      var c = pl.calls[i]; btn.textContent = "Importing " + (i + 1) + " of " + pl.calls.length + "\u2026";
      sb.rpc("bulk_set_oncall_assignments", { p_site: SELECTED_SITE, p_duty_type: c.duty, p_user_id: c.uid, p_dates: c.dates, p_note: null, p_highlight_color: null, p_fill_onsite: false })
        .then(function (r) { if (r.error) throw r.error; next(i + 1); })
        .catch(function (e) {
          showMsg(msg, "Stopped after " + i + " of " + pl.calls.length + " steps: " + (e.message || e) + ". What was already written stays; importing again simply overwrites it.", "error");
          btn.disabled = false; btn.textContent = "Import rota"; document.getElementById("xlCancel").disabled = false;
        });
    })(0);
  }

  function init() {
    var drop = document.getElementById("xlDrop"), inp = document.getElementById("xlFile");
    if (!drop) return;
    ["dragenter", "dragover"].forEach(function (ev) { drop.addEventListener(ev, function (e) { e.preventDefault(); drop.classList.add("over"); }); });
    ["dragleave", "drop"].forEach(function (ev) { drop.addEventListener(ev, function (e) { e.preventDefault(); drop.classList.remove("over"); }); });
    drop.addEventListener("drop", function (e) { var f = e.dataTransfer && e.dataTransfer.files[0]; if (f) readFile(f); });
    drop.addEventListener("click", function () { inp.click(); });
    drop.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); inp.click(); } });
    inp.addEventListener("change", function () { if (inp.files[0]) readFile(inp.files[0]); inp.value = ""; });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init); else init();
})(typeof window !== "undefined" ? window : globalThis);
