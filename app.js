const MARKS = { y: "●", p: "◐", n: "○", u: "?", x: "–" };
const STATUS = { y: "Yes", p: "Partial", n: "No", u: "Unclear", x: "Not applicable" };
const POINTS = { y: 1, p: 0.5, u: 0, n: 0 };
const ORDER = { y: 4, p: 3, u: 2, x: 1, n: 0 };
const TYPES = { "": "All", private: "Private", mainstream: "Mainstream", social: "Social", work: "Work" };
const VIEWS = { core: "Core", extended: "Extended", all: "All" };
const PLATFORMS = { android: "Android", ios: "iOS", windows: "Windows", macos: "macOS", linux: "Linux", web: "Web" };
const OWNER_TYPES = { company: "Company", nonprofit: "Non-profit", community: "Community", consortium: "Consortium", state_linked: "State-linked" };
const RATINGS = { good: ["Good", 4], mixed: ["Mixed", 3], poor: ["Poor", 2], severe: ["Severe", 1], unknown: ["Unknown", 0] };
const EVENT_TYPES = { data_handover: "Data handover", transparency: "Transparency", court_case: "Court case", breach: "Breach", fine: "Fine", scandal: "Scandal", government_pressure: "Government pressure", resistance: "Resisted" };
const MUSTS = ["e2ee", "groups", "pq", "phone", "open", "location"];

const $ = (selector) => document.querySelector(selector);

function el(tag, props = {}, ...children) {
  const node = Object.assign(document.createElement(tag), props);
  node.append(...children);
  return node;
}

/* Research text and links are data from outside: only plain web links are used. */
const safeUrl = (url) => typeof url === "string" && /^https?:\/\//i.test(url);
const hostOf = (url) => new URL(url).hostname.replace(/^www\./, "");

function link(label, href) {
  return safeUrl(href)
    ? el("a", { href, target: "_blank", rel: "noopener noreferrer" }, label)
    : el("span", {}, label);
}

/* ---- Merge research into the app list ---------------------------------- */
const UNKNOWN_FACTS = {
  hq: { city: "", country: "Unknown", iso2: "XX", legal_entity: "", note: "", source_url: "" },
  owner: { name: "Unknown", owner_type: "company", detail: "", government_control: "", source_url: "" },
  platforms: [],
  track_record: { rating: "unknown", summary: "No research available.", transparency_report_url: "", events: [] }
};

/* Core features first, then researched ones, then phone, metadata and location. */
const extras = EXTRA.metrics
  .filter((metric) => EXTRA_WEIGHTS[metric.id])
  .map((metric) => ({ id: metric.id, name: metric.name, help: metric.definition, weight: EXTRA_WEIGHTS[metric.id], axis: metric.category, extended: true }));
const tailStart = FEATURES.findIndex((feature) => feature.id === "phone");
FEATURES.splice(tailStart, 0, ...extras);

for (const app of APPS) {
  app.facts = FACTS[app.id] || UNKNOWN_FACTS;
  app.crypto = CRYPTO[app.id];
  app.tier = tierOf(app.facts.hq.iso2);
  for (const metric of extras) {
    const value = (EXTRA.values[app.id] || {})[metric.id];
    app.cells[metric.id] = value
      ? [value.status, value.label || STATUS[value.status], value.note, value.source_url]
      : ["u", "Unclear", "", ""];
  }
}

const SCORED = FEATURES.filter((f) => f.weight);

/* ---- Scoring ----------------------------------------------------------- */
function percentage(app, features) {
  let earned = 0;
  let possible = 0;
  for (const feature of features) {
    const state = app.cells[feature.id][0];
    if (state === "x") continue; // not applicable: leave out of the total
    possible += feature.weight;
    earned += feature.weight * POINTS[state];
  }
  return possible ? Math.round((100 * earned) / possible) : null;
}

for (const app of APPS) app.score = percentage(app, SCORED);
const ranked = [...APPS].sort((a, b) => b.score - a.score || a.name.localeCompare(b.name));
// Equal scores share a rank.
for (const app of ranked) app.rank = 1 + ranked.findIndex((other) => other.score === app.score);

/* ---- Shared pieces ----------------------------------------------------- */
function status(cell) {
  return el("span", { className: `status ${cell[0]}` },
    el("span", { className: "mark", ariaHidden: "true" }, MARKS[cell[0]]),
    el("span", {}, cell[1]));
}

function rating(value) {
  const key = RATINGS[value] ? value : "unknown";
  return el("span", { className: `rating ${key}` }, RATINGS[key][0]);
}

const badge = (tier) => el("span", { className: `badge ${tier}`, title: TIERS[tier].detail }, TIERS[tier].label);
const placeOf = (hq) => [hq.city, hq.country].filter(Boolean).join(", ") || "Unknown";
const platformList = (platforms) => platforms.map((id) => PLATFORMS[id]).filter(Boolean).join(", ") || "Unknown";

function links(sources) {
  const seen = new Set();
  return el("ul", { className: "sources" }, ...sources
    .filter(([, href]) => !seen.has(href) && seen.add(href))
    .map(([label, href]) => el("li", {}, link(label, href))));
}

/* ---- Columns ----------------------------------------------------------- */
const LEADING = [
  { id: "rank", name: "#", sort: (a, b) => a.rank - b.rank },
  { id: "name", name: "App", sort: (a, b) => a.name.localeCompare(b.name) },
  { id: "score", name: "Score", sort: (a, b) => b.score - a.score },
  { id: "crypto", name: "Encryption algorithm", help: "Protocol and main algorithms. Not scored.", sort: (a, b) => a.crypto.protocol.localeCompare(b.crypto.protocol) },
  { id: "record", name: "Track record", help: "Law-enforcement cooperation, transparency, data handovers and incidents. Not scored.", sort: (a, b) => RATINGS[b.facts.track_record.rating][1] - RATINGS[a.facts.track_record.rating][1] },
  { id: "hq", name: "Headquarters", help: "Where the controlling organisation is based, and intelligence alliance membership. Not scored.", sort: (a, b) => TIERS[b.tier].rank - TIERS[a.tier].rank || placeOf(a.facts.hq).localeCompare(placeOf(b.facts.hq)) },
  { id: "owner", name: "Owner", sort: (a, b) => a.facts.owner.owner_type.localeCompare(b.facts.owner.owner_type) || a.facts.owner.name.localeCompare(b.facts.owner.name) },
  { id: "platforms", name: "Platforms", sort: (a, b) => b.facts.platforms.length - a.facts.platforms.length },
  { id: "server", name: "Servers", help: "Jurisdiction where the servers are", sort: (a, b) => a.server.label.localeCompare(b.server.label) }
];

const state = { query: "", type: "", zone: "", tier: "", view: "core", platforms: new Set(), musts: new Set(), sort: "rank", desc: false };

function columns() {
  const features = FEATURES.filter((f) =>
    f.id === "location" || state.view === "all" || (state.view === "extended") === Boolean(f.extended));
  return [...LEADING, ...features.map((feature) => ({
    id: feature.id, feature, name: feature.name, help: feature.help,
    sort: (a, b) => ORDER[b.cells[feature.id][0]] - ORDER[a.cells[feature.id][0]]
  }))];
}

function inTier(app, tier) {
  const rank = TIERS[app.tier].rank;
  if (tier === "five") return rank >= 5;
  if (tier === "nine") return rank >= 4;
  if (tier === "fourteen") return rank >= 3;
  if (tier === "beyond") return app.tier === "outside" || app.tier === "partner";
  return true;
}

function visibleApps() {
  const query = state.query.trim().toLowerCase();
  const column = columns().find((c) => c.id === state.sort) || LEADING[0];
  const direction = state.desc ? -1 : 1;
  return ranked
    .filter((app) =>
      (!state.type || app.type === state.type) &&
      (!state.zone || app.server.zones.includes(state.zone)) &&
      (!state.tier || inTier(app, state.tier)) &&
      (!query || `${app.name} ${app.facts.owner.name} ${placeOf(app.facts.hq)} ${app.server.label} ${app.crypto.protocol} ${app.crypto.short}`.toLowerCase().includes(query)) &&
      [...state.platforms].every((id) => app.facts.platforms.includes(id)) &&
      [...state.musts].every((id) => app.cells[id][0] === "y"))
    .sort((a, b) => direction * column.sort(a, b) || a.rank - b.rank);
}

/* ---- Side panel -------------------------------------------------------- */
function openPanel(kicker, title, ...content) {
  $("#panel-kicker").textContent = kicker;
  $("#panel-title").textContent = title;
  $("#panel-body").replaceChildren(...content);
  $("#panel").showModal();
  $("#panel-body").scrollTop = 0;
}

function table(rows, head) {
  return el("table", { className: "mini" },
    el("thead", {}, el("tr", {}, ...head.map((text) => el("th", { scope: "col" }, text)))),
    el("tbody", {}, ...rows.map((row) => el("tr", {}, ...row.map((value) => el("td", {}, value))))));
}

const profileLink = (app) => el("p", {}, el("a", { href: `#/app/${app.id}` }, `Open the ${app.name} profile →`));

function showServer(app) {
  openPanel(app.name, "Server jurisdiction",
    el("p", { className: "big" }, app.server.label),
    el("p", {}, app.server.detail),
    el("p", { className: "muted" }, app.server.source
      ? "Backed by the source below."
      : "Not confirmed by a source in this comparison. Treat it as an assumption."),
    ...(app.server.source ? [links([app.server.source])] : []),
    profileLink(app));
}

/* Used by both the side panel and the profile page. */
function algorithmDetails(app) {
  const { rows, basis, sources } = app.crypto;
  return [
    el("dl", { className: "algorithms" }, ...Object.entries(rows).flatMap(([term, text]) =>
      [el("dt", {}, term), el("dd", {}, text)])),
    el("p", { className: "muted" }, `Confidence: ${BASIS[basis]}. Not part of the score.`),
    ...(sources.length ? [links(sources)] : [])
  ];
}

function showAlgorithms(app) {
  openPanel(app.name, "Encryption algorithm",
    el("p", { className: "big" }, app.crypto.protocol),
    ...algorithmDetails(app),
    profileLink(app));
}

function showHeadquarters(app) {
  const hq = app.facts.hq;
  const laws = lawsFor(hq.iso2);
  openPanel(app.name, "Headquarters",
    el("p", { className: "big" }, placeOf(hq)),
    el("p", {}, badge(app.tier), ` ${TIERS[app.tier].detail}`),
    ...(hq.note ? [el("p", {}, hq.note)] : []),
    ...(laws.length ? [el("ul", {}, ...laws.map((law) => el("li", {}, law)))] : []),
    el("p", { className: "muted" }, "Context only. It does not change the score."),
    ...(safeUrl(hq.source_url) ? [links([[hostOf(hq.source_url), hq.source_url]])] : []),
    profileLink(app));
}

function showCell(app, feature) {
  const cell = app.cells[feature.id];
  const sources = feature.id === "location"
    ? app.locationSources
    : safeUrl(cell[3]) ? [[hostOf(cell[3]), cell[3]]] : feature.extended ? [] : app.sources;
  openPanel(app.name, feature.name,
    el("p", { className: "big" }, status(cell)),
    ...(cell[2] ? [el("p", {}, cell[2])] : []),
    el("p", { className: "muted" }, feature.help),
    el("p", { className: "muted" }, feature.weight
      ? `Weight ${feature.weight}. Yes counts fully, partial counts half.`
      : "Not part of the score."),
    ...(sources.length ? [el("h3", {}, "Sources"), links(sources)] : []),
    profileLink(app));
}

function showMethod() {
  const total = SCORED.reduce((sum, f) => sum + f.weight, 0);
  openPanel("Method", "How scoring works",
    el("p", {}, `The score is the share of applicable security weight an app earns, out of 100. Yes earns the full weight, partial half, unclear and no nothing. Features that do not apply are left out of that app's total. All weights together add up to ${total}.`),
    table(SCORED.map((f) => [f.name, String(f.weight)]), ["Feature", "Weight"]),
    el("p", { className: "muted" }, "Headquarters, owner, platforms, servers and track record are shown but not scored. Weights are an editorial choice."),
    el("h3", {}, "Intelligence alliances"),
    ...Object.entries(TIERS).map(([id, tier]) => el("p", {}, badge(id), ` ${tier.detail}`)),
    el("p", { className: "muted" }, "Five Eyes: US, UK, Canada, Australia, New Zealand. Nine adds Denmark, France, Netherlands, Norway. Fourteen adds Germany, Belgium, Italy, Spain, Sweden. Partners shown: Japan, South Korea, Israel, Singapore."),
    el("h3", {}, "Limits"),
    el("p", {}, "Research was compiled with AI assistance and many sources are press or secondary reports. Not every claim was checked by hand. Open the sources before relying on a rating. Track record ratings are judgements. A score cannot account for a compromised phone or a contact who forwards your message."));
}

/* ---- Table ------------------------------------------------------------- */
function headerCell(column) {
  const button = el("button", { type: "button", title: column.help || `Sort by ${column.name}` },
    el("span", {}, column.name));
  if (column.feature) button.append(el("small", {}, column.feature.weight ? `weight ${column.feature.weight}` : "not scored"));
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

function action(onClick, ...children) {
  const button = el("button", { type: "button" }, ...children);
  button.addEventListener("click", onClick);
  return button;
}

const stack = (main, sub) => [el("span", { className: "main" }, main), el("span", { className: "sub" }, sub)];

function row(app) {
  const open = () => { location.hash = `#/app/${app.id}`; };
  const bar = el("span", { className: "bar", ariaHidden: "true" }, el("i"));
  bar.firstChild.style.width = `${app.score}%`;
  const total = action(open, el("span", { className: "num" }, String(app.score)), bar);
  total.ariaLabel = `${app.name} score ${app.score} of 100, open profile`;
  total.dataset.band = app.score >= 70 ? "high" : app.score >= 45 ? "mid" : "low";

  const record = app.facts.track_record;
  const latest = record.events.map((e) => e.date.slice(0, 4)).sort().pop();
  const content = {
    name: () => el("a", { href: `#/app/${app.id}` }, el("span", { className: "name" }, app.name), el("span", { className: "sub" }, "View profile →")),
    score: () => total,
    crypto: () => action(() => showAlgorithms(app), ...stack(app.crypto.protocol, app.crypto.short)),
    record:() => action(() => { location.hash = `#/app/${app.id}/record`; }, rating(record.rating),
      el("span", { className: "sub" }, record.events.length ? `${record.events.length} events · latest ${latest}` : "No events")),
    hq: () => action(() => showHeadquarters(app), el("span", { className: "main" }, placeOf(app.facts.hq)), badge(app.tier)),
    owner: () => action(open, ...stack(OWNER_TYPES[app.facts.owner.owner_type] || "Unknown", app.facts.owner.name)),
    platforms: () => action(open, el("span", { className: "platforms", title: platformList(app.facts.platforms) },
      ...Object.entries(PLATFORMS).map(([id, label]) => {
        const has = app.facts.platforms.includes(id);
        return el("span", { className: has ? "on" : "off" }, label, el("span", { className: "sr" }, has ? " supported" : " not supported"));
      }))),
    server: () => action(() => showServer(app), ...stack(app.server.label, app.server.source ? "sourced" : "unconfirmed"))
  };

  return el("tr", {}, ...columns().map((column) => {
    if (column.id === "rank") return el("td", { className: "col-rank" }, String(app.rank).padStart(2, "0"));
    if (column.feature) {
      const cell = app.cells[column.id];
      const button = action(() => showCell(app, column.feature), status(cell),
        el("span", { className: "sr" }, ` (${STATUS[cell[0]]}, ${app.name}, ${column.name})`));
      button.title = cell[2] || "";
      return el("td", { className: `col-${column.id}` }, button);
    }
    const tag = column.id === "name" ? "th" : "td";
    return el(tag, { className: `col-${column.id}`, ...(tag === "th" ? { scope: "row" } : {}) }, content[column.id]());
  }));
}

function render() {
  const shown = columns();
  const apps = visibleApps();
  $("#table thead").replaceChildren(el("tr", {}, ...shown.map(headerCell)));
  $("#table tbody").replaceChildren(...apps.map(row));
  if (!apps.length) {
    $("#table tbody").append(el("tr", {}, el("td", { className: "empty", colSpan: shown.length }, "No apps match these filters.")));
  }
  $("#count").textContent = `${apps.length} of ${APPS.length} apps`;
  for (const [group, active] of [["#types", [state.type]], ["#views", [state.view]], ["#musts", [...state.musts]], ["#platforms", [...state.platforms]]]) {
    document.querySelectorAll(`${group} button`).forEach((b) => { b.ariaPressed = String(active.includes(b.value)); });
  }
}

/* ---- Routing ----------------------------------------------------------- */
let listScroll = [0, 0];

function route() {
  const [, id, anchor] = location.hash.match(/^#\/app\/([a-z]+)(?:\/(record))?$/) || [];
  const app = APPS.find((a) => a.id === id);
  if ($("#panel").open) $("#panel").close();
  const list = $(".table-wrap");
  if (app && !list.hidden) listScroll = [list.scrollLeft, list.scrollTop];
  const wasProfile = list.hidden;
  document.querySelectorAll(".list-only").forEach((node) => { node.hidden = Boolean(app); });
  $("#profile").hidden = !app;
  document.title = app ? `${app.name} · Messenger Security` : "Messenger Security Ranking";
  if (app) {
    renderProfile(app, anchor);
  } else {
    stopBackdrop();
    if (wasProfile) list.scrollTo(...listScroll);
  }
}

/* ---- Controls ---------------------------------------------------------- */
function toggles(selector, options, onClick) {
  $(selector).append(...Object.entries(options).map(([value, label]) => {
    const button = action(() => { onClick(value); render(); }, label);
    button.value = value;
    return button;
  }));
}

const flip = (set, value) => (set.has(value) ? set.delete(value) : set.add(value));

$("#updated").textContent = UPDATED;
$("#updated").dateTime = UPDATED;

toggles("#types", TYPES, (value) => { state.type = value; });
toggles("#views", VIEWS, (value) => { state.view = value; state.sort = "rank"; state.desc = false; });
toggles("#platforms", PLATFORMS, (value) => flip(state.platforms, value));
toggles("#musts", Object.fromEntries(MUSTS.map((id) => [id, FEATURES.find((f) => f.id === id).name])), (value) => flip(state.musts, value));
$("#zone").append(...Object.entries(ZONES).map(([value, label]) => el("option", { value }, `Servers: ${label}`)));

$("#search").addEventListener("input", (event) => {
  state.query = event.target.value;
  if (location.hash.startsWith("#/app/")) location.hash = "#/";
  render();
});
for (const id of ["zone", "tier"]) {
  $(`#${id}`).addEventListener("change", (event) => { state[id] = event.target.value; render(); });
}
$("#reset").addEventListener("click", () => {
  Object.assign(state, { query: "", type: "", zone: "", tier: "", view: "core", sort: "rank", desc: false });
  state.musts.clear();
  state.platforms.clear();
  for (const id of ["search", "zone", "tier"]) $(`#${id}`).value = "";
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
addEventListener("hashchange", route);

render();
route();
