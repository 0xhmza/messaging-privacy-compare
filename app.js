const MARKS = { y: "●", p: "◐", n: "○", u: "?", x: "–" };
const STATUS = { y: "Yes", p: "Partial", n: "No", u: "Unclear", x: "Not applicable" };
const POINTS = { y: 1, p: 0.5, u: 0, n: 0 };
const ORDER = { y: 4, p: 3, u: 2, x: 1, n: 0 };
const TYPES = { "": "All", private: "Private", mainstream: "Mainstream", social: "Social", work: "Work" };
const MUSTS = ["e2ee", "groups", "pq", "location", "phone", "open"];
const SCORED = FEATURES.filter((f) => f.weight);

const $ = (selector) => document.querySelector(selector);

function el(tag, props = {}, ...children) {
  const node = Object.assign(document.createElement(tag), props);
  node.append(...children);
  return node;
}

/* ---- Scoring ----------------------------------------------------------- */
function score(app) {
  let earned = 0;
  let possible = 0;
  for (const feature of SCORED) {
    const status = app.cells[feature.id][0];
    if (status === "x") continue; // not applicable: leave out of the total
    possible += feature.weight;
    earned += feature.weight * POINTS[status];
  }
  return Math.round((100 * earned) / possible);
}

for (const app of APPS) app.score = score(app);
const ranked = [...APPS].sort((a, b) => b.score - a.score || a.name.localeCompare(b.name));
// Equal scores share a rank.
for (const app of ranked) app.rank = 1 + ranked.findIndex((other) => other.score === app.score);

/* ---- Columns ----------------------------------------------------------- */
const COLUMNS = [
  { id: "rank", name: "#", sort: (a, b) => a.rank - b.rank },
  { id: "name", name: "App", sort: (a, b) => a.name.localeCompare(b.name) },
  { id: "score", name: "Score", sort: (a, b) => b.score - a.score },
  { id: "server", name: "Servers", help: "Jurisdiction where the servers are", sort: (a, b) => a.server.label.localeCompare(b.server.label) },
  ...FEATURES.map((feature) => ({
    id: feature.id, feature, name: feature.name, help: feature.help,
    sort: (a, b) => ORDER[b.cells[feature.id][0]] - ORDER[a.cells[feature.id][0]]
  }))
];

const state = { query: "", type: "", zone: "", musts: new Set(), sort: "rank", desc: false };

function visibleApps() {
  const query = state.query.trim().toLowerCase();
  const column = COLUMNS.find((c) => c.id === state.sort);
  const direction = state.desc ? -1 : 1;
  return ranked
    .filter((app) =>
      (!state.type || app.type === state.type) &&
      (!state.zone || app.server.zones.includes(state.zone)) &&
      (!query || `${app.name} ${app.owner} ${app.server.label}`.toLowerCase().includes(query)) &&
      [...state.musts].every((id) => app.cells[id][0] === "y"))
    .sort((a, b) => direction * column.sort(a, b) || a.rank - b.rank);
}

/* ---- Detail panel ------------------------------------------------------ */
function openPanel(kicker, title, ...content) {
  $("#panel-kicker").textContent = kicker;
  $("#panel-title").textContent = title;
  $("#panel-body").replaceChildren(...content);
  $("#panel").showModal();
  $("#panel-body").scrollTop = 0;
}

function links(sources) {
  return el("ul", { className: "sources" }, ...sources.map(([label, href]) =>
    el("li", {}, el("a", { href, target: "_blank", rel: "noopener noreferrer" }, label))));
}

function status(cell) {
  return el("span", { className: `status ${cell[0]}` },
    el("span", { className: "mark", ariaHidden: "true" }, MARKS[cell[0]]),
    el("span", {}, cell[1]));
}

function table(rows, head) {
  return el("table", { className: "mini" },
    el("thead", {}, el("tr", {}, ...head.map((text) => el("th", { scope: "col" }, text)))),
    el("tbody", {}, ...rows.map((row) => el("tr", {}, ...row.map((value) => el("td", {}, value))))));
}

function showApp(app) {
  const breakdown = SCORED.map((feature) => {
    const cell = app.cells[feature.id];
    const points = cell[0] === "x" ? "n/a" : `${feature.weight * POINTS[cell[0]]} / ${feature.weight}`;
    return [feature.name, status(cell), points];
  });
  openPanel(`Rank ${app.rank} of ${APPS.length}`, app.name,
    el("p", { className: "big" }, String(app.score), el("small", {}, " / 100")),
    el("p", {}, app.summary),
    el("h3", {}, "Score breakdown"),
    table(breakdown, ["Feature", "Status", "Points"]),
    el("h3", {}, "Servers"),
    el("p", {}, app.server.detail),
    ...(app.server.source ? [] : [el("p", { className: "muted" }, "Not confirmed by a source in this comparison.")]),
    el("p", { className: "muted" }, `Owner: ${app.owner}. Company base: ${app.base}. Funding: ${app.funding}.`),
    el("h3", {}, "Sources"),
    links([...app.sources, ...app.locationSources, ...(app.server.source ? [app.server.source] : [])]));
}

function showServer(app) {
  openPanel(app.name, "Server jurisdiction",
    el("p", { className: "big text" }, app.server.label),
    el("p", {}, app.server.detail),
    el("p", { className: "muted" }, app.server.source
      ? "Backed by the source below."
      : "Not confirmed by a source in this comparison. Treat it as an assumption."),
    el("p", { className: "muted" }, `Company base: ${app.base}. A company can be subject to its home country's law wherever the servers are.`),
    ...(app.server.source ? [links([app.server.source])] : []));
}

function showCell(app, feature) {
  const cell = app.cells[feature.id];
  const sources = feature.id === "location" ? app.locationSources : app.sources;
  openPanel(app.name, feature.name,
    el("p", { className: "big text" }, status(cell)),
    ...(cell[2] ? [el("p", {}, cell[2])] : []),
    el("p", { className: "muted" }, feature.help),
    el("p", { className: "muted" }, feature.weight
      ? `Worth ${feature.weight} of 100 points. Yes counts fully, partial counts half.`
      : "Not part of the score."),
    ...(sources.length
      ? [el("h3", {}, feature.id === "location" ? "Research" : "Sources for this app"), links(sources)]
      : []));
}

function showMethod() {
  openPanel("Method", "How scoring works",
    el("p", {}, "The score measures security features only. Yes earns the full weight, partial earns half, unclear and no earn nothing. Features that do not apply (for example calls in an app without calls) are left out of that app's total, so the rest is scaled to 100."),
    table(SCORED.map((f) => [f.name, String(f.weight)]), ["Feature", "Weight"]),
    el("p", { className: "muted" }, "Phone number requirement, metadata and server jurisdiction are shown but not scored. Weights are an editorial choice; change them in data.js."),
    el("h3", {}, "Location timing"),
    el("p", {}, "Someone who messages you can time how long delivery receipts take. Published research compared timings to tell receiver locations apart. Only the apps with a research link were covered by a study; every rating marked Inferred is a judgement from the design."),
    links([HOPE, WHISPER]),
    el("h3", {}, "Limits"),
    el("p", {}, "Many sources are press or secondary reports. Some long-standing attributes come from general knowledge and were not re-verified. An unclear rating lowers a score even if the app does well in practice. A score cannot account for a compromised phone or a contact who forwards your message."));
}

/* ---- Rendering --------------------------------------------------------- */
function headerCell(column) {
  const button = el("button", { type: "button", title: column.help || `Sort by ${column.name}` },
    el("span", {}, column.name));
  if (column.feature) button.append(el("small", {}, column.feature.weight ? `${column.feature.weight} pts` : "not scored"));
  const th = el("th", { scope: "col", className: `col-${column.id}` }, button);
  if (state.sort === column.id) {
    th.ariaSort = state.desc ? "descending" : "ascending";
    button.firstChild.append(state.desc ? " ↑" : " ↓");
  }
  button.addEventListener("click", () => {
    state.desc = state.sort === column.id ? !state.desc : false;
    state.sort = column.id;
    render();
    // The header is redrawn, so put keyboard focus back on the same column.
    $(`#table th.col-${column.id} button`).focus();
  });
  return th;
}

function row(app) {
  const name = el("button", { type: "button" },
    el("span", { className: "name" }, app.name),
    el("span", { className: "sub" }, app.owner));
  name.addEventListener("click", () => showApp(app));

  const bar = el("span", { className: "bar", ariaHidden: "true" }, el("i"));
  bar.firstChild.style.width = `${app.score}%`;
  const total = el("button", { type: "button", ariaLabel: `${app.name} score ${app.score} of 100` },
    el("span", { className: "num" }, String(app.score)), bar);
  total.dataset.band = app.score >= 75 ? "high" : app.score >= 50 ? "mid" : "low";
  total.addEventListener("click", () => showApp(app));

  const servers = el("button", { type: "button", title: app.server.detail },
    el("span", {}, app.server.label),
    el("span", { className: "sub" }, app.server.source ? "sourced" : "unconfirmed"));
  servers.addEventListener("click", () => showServer(app));

  const cells = COLUMNS.filter((c) => c.feature).map(({ feature }) => {
    const cell = app.cells[feature.id];
    const button = el("button", { type: "button", title: cell[2] || "" }, status(cell),
      el("span", { className: "sr" }, ` (${STATUS[cell[0]]}, ${app.name}, ${feature.name})`));
    button.addEventListener("click", () => showCell(app, feature));
    return el("td", { className: `col-${feature.id}` }, button);
  });

  return el("tr", {},
    el("td", { className: "col-rank" }, String(app.rank).padStart(2, "0")),
    el("th", { scope: "row", className: "col-name" }, name),
    el("td", { className: "col-score" }, total),
    el("td", { className: "col-server" }, servers),
    ...cells);
}

function render() {
  const apps = visibleApps();
  $("#table thead").replaceChildren(el("tr", {}, ...COLUMNS.map(headerCell)));
  $("#table tbody").replaceChildren(...apps.map(row));
  if (!apps.length) {
    $("#table tbody").append(el("tr", {}, el("td", { className: "empty", colSpan: COLUMNS.length }, "No apps match these filters.")));
  }
  $("#count").textContent = `${apps.length} of ${APPS.length} apps`;
  document.querySelectorAll("#types button").forEach((b) => { b.ariaPressed = String(b.value === state.type); });
  document.querySelectorAll("#musts button").forEach((b) => { b.ariaPressed = String(state.musts.has(b.value)); });
}

/* ---- Controls ---------------------------------------------------------- */
$("#updated").textContent = UPDATED;
$("#updated").dateTime = UPDATED;

$("#types").append(...Object.entries(TYPES).map(([value, label]) => {
  const button = el("button", { type: "button", value }, label);
  button.addEventListener("click", () => { state.type = value; render(); });
  return button;
}));

$("#zone").append(...Object.entries(ZONES).map(([value, label]) => el("option", { value }, label)));

$("#musts").append(...MUSTS.map((id) => {
  const feature = FEATURES.find((f) => f.id === id);
  const button = el("button", { type: "button", value: id, title: `Only apps with a full yes. ${feature.help}` }, feature.name);
  button.addEventListener("click", () => {
    state.musts.has(id) ? state.musts.delete(id) : state.musts.add(id);
    render();
  });
  return button;
}));

$("#search").addEventListener("input", (event) => { state.query = event.target.value; render(); });
$("#zone").addEventListener("change", (event) => { state.zone = event.target.value; render(); });
$("#reset").addEventListener("click", () => {
  Object.assign(state, { query: "", type: "", zone: "", sort: "rank", desc: false });
  state.musts.clear();
  $("#search").value = "";
  $("#zone").value = "";
  render();
});
$("#method").addEventListener("click", showMethod);
$("#panel").addEventListener("click", (event) => {
  if (event.target === event.currentTarget) event.currentTarget.close();
});
document.addEventListener("keydown", (event) => {
  if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
    event.preventDefault();
    if (!$("#panel").open) $("#search").select();
  }
});

render();
