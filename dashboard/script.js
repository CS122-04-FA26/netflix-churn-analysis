// ---------- Filters, charts, and the map ----------
{
// Subscriber rows (build_dashboard.py puts them on the page as window.DASHBOARD_DATA)
const DATA = window.DASHBOARD_DATA;
const MIN_N = 30;  // fewer subscribers than this shows a warning (results may not be reliable)
const $ = id => document.getElementById(id);
const C = DATA.cats;
// Row layout: [age, gender, region, plan, payment, device, genre, profiles, watch_hours, last_login_days, churned]
const F = {age: 0, gender: 1, region: 2, plan: 3, pay: 4, device: 5, genre: 6, profiles: 7, watch: 8, login: 9, churned: 10};
// Groups (bins) for the two number columns
const WATCH = {labels: ["0-5", "5-10", "10-20", "20-40", "40+"], cuts: [5, 10, 20, 40]};
const LOGIN = {labels: ["0-7", "8-14", "15-30", "31-45", "46-60"], cuts: [7, 14, 30, 45]};
const band = (v, cuts) => { let i = 0; while (i < cuts.length && v > cuts[i]) i++; return i; };

// Which group each subscriber falls into for every chart (an index into that chart's labels)
const DIMS = {
  watch:    {labels: WATCH.labels, get: r => band(r[F.watch], WATCH.cuts), name: "Watch hours"},
  login:    {labels: LOGIN.labels, get: r => band(r[F.login], LOGIN.cuts), name: "Days since login"},
  profiles: {labels: ["1", "2", "3", "4", "5"], get: r => r[F.profiles] - 1, name: "Profiles"},
  plan:     {labels: C.plan, get: r => r[F.plan], name: "Plan"},
  pay:      {labels: C.pay, get: r => r[F.pay], name: "Payment"},
  genre:    {labels: C.genre, get: r => r[F.genre], name: "Genre"},
  device:   {labels: C.device, get: r => r[F.device], name: "Device"},
  region:   {labels: C.region, get: r => r[F.region], name: "Region"},
  gender:   {labels: C.gender, get: r => r[F.gender], name: "Gender"},
};
const AGE_MIN = Math.min(...DATA.rows.map(r => r[F.age])), AGE_MAX = Math.max(...DATA.rows.map(r => r[F.age]));
// Current filters
const sel = {ageMin: AGE_MIN, ageMax: AGE_MAX, pick: {}};   // pick: dimension -> Set of chosen label indexes

// True if a subscriber matches the filters (skip = ignore a chart's own filters, ex: "region" or ["age", "gender"])
function passes(r, skip) {
  const sk = [].concat(skip || []);
  if (!sk.includes("age") && (r[F.age] < sel.ageMin || r[F.age] > sel.ageMax)) return false;
  for (const [dim, set] of Object.entries(sel.pick)) if (!sk.includes(dim) && !set.has(DIMS[dim].get(r))) return false;
  return true;
}
// Number of subscribers, number cancelled, and churn rate
function stats(rows) {
  let n = 0, ch = 0;
  for (const r of rows) { n++; ch += r[F.churned]; }
  return {n, ch, rate: n ? 100 * ch / n : null};
}
// Churn rate for each group in one chart, using every filter except that chart's own
function groupRates(dim) {
  const d = DIMS[dim], n = new Array(d.labels.length).fill(0), ch = n.slice();
  let tn = 0, tc = 0;
  for (const r of DATA.rows) if (passes(r, dim)) { const i = d.get(r); n[i]++; ch[i] += r[F.churned]; tn++; tc += r[F.churned]; }
  return {n, rate: n.map((v, i) => v ? 100 * ch[i] / v : null), base: tn ? 100 * tc / tn : 0};
}
// Add or remove one filter (nothing picked = show everyone)
function toggle(dim, i) {
  const set = sel.pick[dim] || (sel.pick[dim] = new Set());
  if (set.has(i)) set.delete(i); else set.add(i);
  if (!set.size) delete sel.pick[dim];
  render();
}
const isOn = (dim, i) => !sel.pick[dim] || sel.pick[dim].has(i);   // highlighted when nothing is picked or it is picked

// ---------- Filters ----------
// Age slider
["ageMin", "ageMax"].forEach(id => { const el = $(id); el.min = AGE_MIN; el.max = AGE_MAX; el.step = 1; });
$("ageMin").value = AGE_MIN; $("ageMax").value = AGE_MAX;
function onAge(e) {
  let a = +$("ageMin").value, b = +$("ageMax").value;
  if (a > b) { if (e.target.id === "ageMin") a = b; else b = a; }
  sel.ageMin = a; sel.ageMax = b; render();
}
$("ageMin").addEventListener("input", onAge); $("ageMax").addEventListener("input", onAge);

// Gender buttons ("All" clears gender; the others toggle on and off)
["All", ...C.gender].forEach((label, i) => {
  const b = document.createElement("button"); b.textContent = label; b.dataset.i = i - 1;
  b.addEventListener("click", () => { if (i === 0) { delete sel.pick.gender; render(); } else toggle("gender", i - 1); });
  $("gender").appendChild(b);
});
// Region dropdown: one checkbox per region (opens and closes when the button is clicked)
C.region.forEach((label, i) => {
  const row = document.createElement("label"), box = document.createElement("input");
  box.type = "checkbox"; box.dataset.i = i;
  box.addEventListener("change", () => toggle("region", i));
  row.append(box, label); $("regionMenu").appendChild(row);
});
$("regionBtn").addEventListener("click", e => {
  e.stopPropagation(); const menu = $("regionMenu"); menu.hidden = !menu.hidden;
  $("regionBtn").setAttribute("aria-expanded", String(!menu.hidden));
});
document.addEventListener("click", e => { if (!e.target.closest(".dd")) { $("regionMenu").hidden = true; $("regionBtn").setAttribute("aria-expanded", "false"); } });

// Reset button
$("reset").addEventListener("click", () => { sel.ageMin = AGE_MIN; sel.ageMax = AGE_MAX; sel.pick = {}; render(); });

// ---------- Charts ----------
// Shared chart settings (dark background, light text, fixed 0-100% axis)
const CONFIG = {displayModeBar: false, responsive: true};
const AXIS = {gridcolor: "#2c2c2c", linecolor: "#333", zeroline: false, fixedrange: true, tickfont: {color: "#d0d0d0"}};
function layout(extra) {
  return Object.assign({paper_bgcolor: "rgba(0,0,0,0)", plot_bgcolor: "rgba(0,0,0,0)", showlegend: false,
    font: {family: "Inter, sans-serif", size: 13, color: "#e5e5e5"}, margin: {t: 8, r: 10, b: 40, l: 44},
    hoverlabel: {bgcolor: "#000", bordercolor: "#e50914", font: {family: "Inter, sans-serif", color: "#fff"}},
    xaxis: Object.assign({}, AXIS), yaxis: Object.assign({}, AXIS, {ticksuffix: "%", range: [0, 100]})}, extra);
}
// Draw one bar chart of churn rate for each answer (selected bars red, the rest gray)
function barChart(id, dim, horizontal, xTitle) {
  const g = groupRates(dim), d = DIMS[dim];
  const colors = d.labels.map((_, i) => isOn(dim, i) ? "#e50914" : "#5c5c5c");
  const text = g.rate.map(v => v == null ? "none" : v.toFixed(0) + "%");  // "none" = no subscribers in this group
  g.rate = g.rate.map(v => v ?? 0);
  const trace = {type: "bar", marker: {color: colors}, customdata: g.n, text, textposition: "outside",
    textfont: {color: g.n.map(v => v >= MIN_N ? "#fff" : "#8c8c8c")}, cliponaxis: false,   // gray labels = fewer than 30 subscribers
    hovertemplate: (horizontal ? "%{y}" : "%{x}") + "<br>Churn rate: " + (horizontal ? "%{x:.1f}" : "%{y:.1f}") + "%<br>Subscribers: %{customdata:,}<extra></extra>"};
  // Dotted line at the churn rate for the current filters
  const base = {type: "line", line: {color: "#ffffff", width: 1.5, dash: "dot"}};
  let lay;
  if (horizontal) {
    Object.assign(trace, {orientation: "h", y: d.labels, x: g.rate});
    lay = layout({margin: {t: 8, r: 34, b: 44, l: 10}, xaxis: Object.assign({}, AXIS, {ticksuffix: "%", range: [0, 100], title: {text: "Churn rate", font: {size: 12, color: "#b3b3b3"}}}),
      yaxis: Object.assign({}, AXIS, {automargin: true, autorange: "reversed"}),
      shapes: [Object.assign(base, {xref: "x", x0: g.base, x1: g.base, yref: "paper", y0: 0, y1: 1})]});
  } else {
    Object.assign(trace, {x: d.labels, y: g.rate});
    lay = layout({margin: {t: 8, r: 10, b: 48, l: 52},
      xaxis: Object.assign({}, AXIS, {type: "category", title: {text: xTitle, font: {size: 12, color: "#b3b3b3"}}}),
      yaxis: Object.assign({}, AXIS, {ticksuffix: "%", range: [0, 100], title: {text: "Churn rate", font: {size: 12, color: "#b3b3b3"}}}),
      shapes: [Object.assign(base, {yref: "y", y0: g.base, y1: g.base, xref: "paper", x0: 0, x1: 1})]});
  }
  Plotly.react(id, [trace], lay, CONFIG);

  // Clicking a bar adds or removes it as a filter
  const el = $(id);
  if (!el.dataset.bound) {
    el.dataset.bound = "1";
    el.on("plotly_click", ev => {
      const label = horizontal ? ev.points[0].y : ev.points[0].x;
      toggle(dim, DIMS[dim].labels.indexOf(String(label)));
    });
  }
}

// ---------- Age and gender ----------
// Churn rate for each age group, one line per gender (uses every filter except age and gender)
const AGE_BANDS = [[18, 24], [25, 34], [35, 44], [45, 54], [55, 64], [65, 70]];
const LINE_STYLE = [["#e50914", "solid", "circle"], ["#ffffff", "dash", "square"], ["#9a9a9a", "dot", "diamond"]];   // color, dash, marker
function ageGenderChart() {
  const labels = AGE_BANDS.map(([a, b]) => `${a}-${b}`);
  const n = C.gender.map(() => AGE_BANDS.map(() => 0)), ch = C.gender.map(() => AGE_BANDS.map(() => 0));
  let tn = 0, tc = 0;
  for (const r of DATA.rows) {
    if (!passes(r, ["age", "gender"])) continue;
    const b = AGE_BANDS.findIndex(([a, z]) => r[F.age] >= a && r[F.age] <= z);
    if (b < 0) continue;
    n[r[F.gender]][b]++; ch[r[F.gender]][b] += r[F.churned]; tn++; tc += r[F.churned];
  }
  const picked = !!sel.pick.gender;
  const traces = C.gender.map((g, gi) => {
    const [color, dash, symbol] = LINE_STYLE[gi % LINE_STYLE.length];
    return {type: "scatter", mode: "lines+markers", name: g, x: labels, customdata: n[gi],
      y: n[gi].map((v, i) => v ? 100 * ch[gi][i] / v : null),
      line: {color, dash, width: picked && sel.pick.gender.has(gi) ? 4 : 2}, marker: {color, symbol, size: 8},
      hovertemplate: "%{x}, " + g + "<br>Churn rate: %{y:.1f}%<br>Subscribers: %{customdata:,}<extra></extra>"};
  });
  // Shade the age groups inside the age filter
  const inRange = AGE_BANDS.map(([a, z]) => z >= sel.ageMin && a <= sel.ageMax);
  const first = inRange.indexOf(true), last = inRange.lastIndexOf(true);
  const shapes = [{type: "line", yref: "y", y0: tn ? 100 * tc / tn : 0, y1: tn ? 100 * tc / tn : 0, xref: "paper", x0: 0, x1: 1,
    line: {color: "#ffffff", width: 1.5, dash: "dot"}}];
  if ((sel.ageMin !== AGE_MIN || sel.ageMax !== AGE_MAX) && first >= 0)
    shapes.push({type: "rect", xref: "x", yref: "paper", x0: first - 0.5, x1: last + 0.5, y0: 0, y1: 1,
      fillcolor: "rgba(229,9,20,.12)", line: {width: 0}, layer: "below"});
  Plotly.react("c_agegender", traces, layout({showlegend: true, legend: {orientation: "h", x: 0, y: 1.12, font: {color: "#e5e5e5"}},
    margin: {t: 30, r: 10, b: 48, l: 52}, shapes,
    xaxis: Object.assign({}, AXIS, {type: "category", title: {text: "Age group", font: {size: 12, color: "#b3b3b3"}}}),
    yaxis: Object.assign({}, AXIS, {ticksuffix: "%", range: [0, 100], title: {text: "Churn rate", font: {size: 12, color: "#b3b3b3"}}})}), CONFIG);
}

// ---------- Region map ----------
// Center point of each region on the map
const CENTER = {"Africa": [5, 20], "Asia": [35, 95], "Europe": [50, 12], "North America": [45, -100],
                "Oceania": [-25, 135], "South America": [-15, -60]};
// Circle size = number of subscribers, color = churn rate
function drawMap() {
  const g = groupRates("region"), picked = i => sel.pick.region && sel.pick.region.has(i);
  const maxN = Math.max(1, ...g.n);
  const labels = C.region;
  const rates = g.rate.filter(v => v != null);
  Plotly.react("map", [{type: "scattergeo", mode: "markers+text",
    lat: labels.map(r => (CENTER[r] || [0, 0])[0]), lon: labels.map(r => (CENTER[r] || [0, 0])[1]),
    text: labels.map((r, i) => g.rate[i] == null ? r : `${r} ${g.rate[i].toFixed(1)}%`), textposition: "bottom center",
    textfont: {color: "#ffffff", size: 12, family: "Inter, sans-serif"}, customdata: g.n,
    marker: {size: g.n.map(v => 14 + 26 * Math.sqrt(v / maxN)), color: g.rate.map(v => v ?? 0),
      colorscale: [[0, "#5c0a0e"], [1, "#ff2a33"]], cmin: Math.min(...rates) - 1, cmax: Math.max(...rates) + 1,
      line: {color: labels.map((_, i) => picked(i) ? "#ffffff" : "#141414"), width: labels.map((_, i) => picked(i) ? 3 : 1)},
      opacity: labels.map((_, i) => isOn("region", i) ? 1 : 0.45)},
    hovertemplate: "%{customdata:,} subscribers<extra>%{text}</extra>"}],
    {paper_bgcolor: "rgba(0,0,0,0)", margin: {t: 0, r: 0, b: 0, l: 0}, showlegend: false, dragmode: false,
     geo: {projection: {type: "natural earth"}, showframe: false, showcoastlines: false, showcountries: false,
       landcolor: "#2e2e2e", showland: true, showocean: false, bgcolor: "rgba(0,0,0,0)", lataxis: {range: [-50, 80]}}},
    CONFIG);
}

// ---------- Update the whole page ----------
const fmt = v => Math.round(v).toLocaleString();
// Runs every time a filter changes
function render() {
  const s = stats(DATA.rows.filter(r => passes(r)));
  // Key numbers (always calculated, only blank if no one matches)
  $("kRate").textContent = s.n ? s.rate.toFixed(1) + "%" : "–";
  $("kChurned").textContent = fmt(s.ch);
  $("kSubs").textContent = fmt(s.n);

  // Warn when few subscribers match, since one person can change the results a lot
  const warn = $("warn");
  warn.hidden = s.n >= MIN_N;
  if (s.n === 0) warn.innerHTML = "<b>No subscribers match these filters.</b> Try removing a filter.";
  else if (s.n < MIN_N) warn.innerHTML = `<b>Only ${s.n} subscribers match these filters.</b> Results may not be reliable because one person can change the churn rate a lot. Try widening the filters.`;

  // Move the slider and buttons to match the filters
  $("ageText").textContent = `${sel.ageMin} – ${sel.ageMax}`;
  $("ageMin").value = sel.ageMin; $("ageMax").value = sel.ageMax;
  const span = AGE_MAX - AGE_MIN;
  $("ageFill").style.left = (100 * (sel.ageMin - AGE_MIN) / span) + "%";
  $("ageFill").style.right = (100 * (AGE_MAX - sel.ageMax) / span) + "%";
  $("gender").querySelectorAll("button").forEach(b => {
    const i = +b.dataset.i; b.setAttribute("aria-pressed", String(i < 0 ? !sel.pick.gender : !!sel.pick.gender && sel.pick.gender.has(i))); });
  $("miniRate").textContent = s.n ? s.rate.toFixed(1) + "%" : "–";
  // Region dropdown: tick the chosen regions and show them on the button
  const regions = sel.pick.region ? [...sel.pick.region] : [];
  $("regionMenu").querySelectorAll("input").forEach(box => box.checked = regions.includes(+box.dataset.i));
  $("regionBtn").textContent = (!regions.length ? "All" : regions.length === 1 ? C.region[regions[0]] : `${regions.length} regions`) + " ▾";

  // One removable tag for each active filter
  const chips = $("chips"); chips.replaceChildren();
  const addChip = (text, clear) => { const b = document.createElement("button"); b.className = "chip"; b.textContent = text;
    b.setAttribute("aria-label", "Remove filter " + text); b.addEventListener("click", clear); chips.appendChild(b); };
  if (sel.ageMin !== AGE_MIN || sel.ageMax !== AGE_MAX) addChip(`Age: ${sel.ageMin}-${sel.ageMax}`, () => { sel.ageMin = AGE_MIN; sel.ageMax = AGE_MAX; render(); });
  for (const [dim, set] of Object.entries(sel.pick)) for (const i of set) addChip(`${DIMS[dim].name}: ${DIMS[dim].labels[i]}`, () => toggle(dim, i));
  if (!chips.children.length) { const e = document.createElement("span"); e.style.cssText = "color:var(--muted);font-size:14px"; e.textContent = "None"; chips.appendChild(e); }

  // Redraw every chart and the map
  barChart("c_watch", "watch", false, "Total watch hours"); barChart("c_login", "login", false, "Days since last login");
  barChart("c_profiles", "profiles", false, "Profiles on the account"); barChart("c_plan", "plan", false, "Plan");
  barChart("c_pay", "pay", true); barChart("c_device", "device", true);
  barChart("c_genre", "genre", false, "Favorite genre");
  ageGenderChart(); drawMap();
}
render();
// Clicking a region on the map adds or removes it as a filter
$("map").on("plotly_click", ev => toggle("region", ev.points[0].pointIndex));
}

// ---------- Subscriber risk lookup ----------
{
// Test subscribers scored by the final model (build_dashboard.py puts them on the page as window.LOOKUP_DATA)
const LOOKUP = window.LOOKUP_DATA;
// Row layout: [customer_id, churn %, churned, plan, payment, profiles, watch_hours, last_login_days, reasons]
const $ = id => document.getElementById(id);
const level = p => p >= 70 ? "High" : p >= 40 ? "Medium" : "Low";
const PAGE_SIZE = 50;   // subscribers per page
let riskPick = "All", chosen = LOOKUP.rows[0][0], page = 0;

$("lkNote").textContent = `Churn risk from our final model (${LOOKUP.model}) for the ${LOOKUP.rows.length.toLocaleString()} test subscribers it never saw during training. High = 70% or more, Medium = 40-70%, Low = under 40%.`;

// Risk level buttons
["All", "High", "Medium", "Low"].forEach(name => {
  const b = document.createElement("button"); b.textContent = name;
  b.addEventListener("click", () => { riskPick = name; page = 0; drawList(); });
  $("lkRisk").appendChild(b);
});
$("lkSearch").addEventListener("input", () => { page = 0; drawList(); });
// Page buttons
$("lkPrev").addEventListener("click", () => { page--; drawList(); $("lkList").scrollTop = 0; });
$("lkNext").addEventListener("click", () => { page++; drawList(); $("lkList").scrollTop = 0; });

// List of matching subscribers, highest risk first (50 per page)
function drawList() {
  const q = $("lkSearch").value.trim().toLowerCase();
  const rows = LOOKUP.rows.filter(r => (riskPick === "All" || level(r[1]) === riskPick) && r[0].toLowerCase().includes(q));
  $("lkRisk").querySelectorAll("button").forEach(b => b.setAttribute("aria-pressed", String(b.textContent === riskPick)));
  const list = $("lkList"); list.replaceChildren();
  const pages = Math.max(1, Math.ceil(rows.length / PAGE_SIZE));
  page = Math.min(Math.max(page, 0), pages - 1);
  const start = page * PAGE_SIZE, end = Math.min(start + PAGE_SIZE, rows.length);
  rows.slice(start, end).forEach(r => {
    const b = document.createElement("button");
    b.innerHTML = `${r[0].slice(0, 13)}… <span>${r[1].toFixed(1)}%</span>`;
    b.setAttribute("aria-pressed", String(r[0] === chosen));
    b.addEventListener("click", () => { chosen = r[0]; drawList(); });
    list.appendChild(b);
  });
  $("lkCount").textContent = rows.length ? `Showing ${start + 1}-${end} of ${rows.length.toLocaleString()} matches` : "No matches";
  $("lkPage").textContent = `Page ${page + 1} of ${pages}`;
  $("lkPrev").disabled = page === 0; $("lkNext").disabled = page >= pages - 1;
  drawDetail();
}

// Details for the chosen subscriber: churn risk, account facts, and top reasons
function drawDetail() {
  const r = LOOKUP.rows.find(x => x[0] === chosen);
  if (!r) { $("lkDetail").textContent = "Pick a subscriber from the list."; return; }
  const lv = level(r[1]);
  const maxV = Math.max(...r[8].map(x => Math.abs(x[1])), 0.001);
  const reasons = r[8].map(([label, v]) => `
    <div class="reason"><div>${label} <small style="color:var(--muted)">(${v > 0 ? "toward churning" : "toward staying"})</small></div>
    <div class="bar ${v > 0 ? "up" : "down"}" style="width:${Math.max(4, 100 * Math.abs(v) / maxV)}%"></div></div>`).join("");
  $("lkDetail").innerHTML = `
    <small style="color:var(--muted)">Customer ${r[0]}</small>
    <div style="margin-top:6px"><span class="big">${r[1].toFixed(1)}%</span><span class="badge ${lv}">${lv} risk</span></div>
    <small style="color:var(--muted)">chance of cancelling · actually ${r[2] ? "cancelled" : "stayed"}</small>
    <div class="facts">
      <div><small>Watch hours</small>${r[6]}</div><div><small>Days since login</small>${r[7]}</div><div><small>Profiles</small>${r[5]}</div>
      <div><small>Plan</small>${r[3]}</div><div><small>Payment</small>${r[4]}</div>
    </div>
    <h2 style="font-size:16px">Top reasons</h2>${reasons}
    <p class="why">Reasons come from SHAP values: red bars pushed this subscriber's risk up, gray bars pushed it down. Longer bars had a bigger effect.</p>`;
}
drawList();
}
