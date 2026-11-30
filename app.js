const MARKS = { y: "✓", p: "◐", n: "✕", u: "?", x: "–" };
const STATUS = { y: "Yes", p: "Partial", n: "No", u: "Unclear", x: "Not applicable" };
const RANK = { y: 4, p: 3, u: 2, x: 1, n: 0 };
const TYPES = { private: "Privacy-focused", mainstream: "Mainstream", social: "Social DMs", work: "Workplace" };
const MUSTS = ["e2ee", "groups", "pq", "phone", "meta", "open"];

const $ = (selector) => document.querySelector(selector);

function el(tag, props = {}, ...children) {
  const node = Object.assign(document.createElement(tag), props);
  node.append(...children);
  return node;
}

const state = { query: "", type: "", musts: new Set(), sort: null, desc: false };

function visibleApps() {
  const query = state.query.trim().toLowerCase();
  const apps = APPS.filter((app) =>
    (!state.type || app.type === state.type) &&
    (!query || `${app.name} ${app.owner}`.toLowerCase().includes(query)) &&
    [...state.musts].every((id) => app.cells[id][0] === "y"));

  if (state.sort) {
    const direction = state.desc ? -1 : 1;
    apps.sort((a, b) => direction * (state.sort === "name"
      ? a.name.localeCompare(b.name)
      : RANK[b.cells[state.sort][0]] - RANK[a.cells[state.sort][0]]));
  }
  return apps;
}

function openDetail(title, ...content) {
  $("#detail-title").textContent = title;
  $("#detail-body").replaceChildren(...content);
  $("#detail").showModal();
}

function sourceList(app) {
  return el("ul", {}, ...app.sources.map(([label, href]) =>
    el("li", {}, el("a", { href, target: "_blank", rel: "noopener noreferrer" }, label))));
}

function showApp(app) {
  openDetail(app.name,
    el("p", {}, app.summary),
    el("p", { className: "facts" }, `Owner: ${app.owner}. Based in: ${app.base}. Funding: ${app.funding}. Category: ${TYPES[app.type]}.`),
    el("h3", {}, "Sources"),
    sourceList(app));
}

function showCell(app, feature) {
  const [status, label, note] = app.cells[feature.id];
  openDetail(`${app.name}: ${feature.name}`,
    el("p", {}, el("span", { className: `mark ${status}`, ariaHidden: "true" }, MARKS[status]), ` ${STATUS[status]}${label === STATUS[status] ? "" : ` (${label})`}`),
    ...(note ? [el("p", {}, note)] : []),
    el("p", { className: "facts" }, feature.help),
    el("h3", {}, "Sources for this app"),
    sourceList(app));
}

function headerCell(id, name, help) {
  const button = el("button", { type: "button", title: help || "" }, name);
  const th = el("th", { scope: "col" }, button);
  if (state.sort === id) {
    th.ariaSort = state.desc ? "descending" : "ascending";
    button.append(state.desc ? " ▲" : " ▼");
  }
  button.addEventListener("click", () => {
    state.desc = state.sort === id ? !state.desc : false;
    state.sort = id;
    render();
    // The header is redrawn, so put keyboard focus back on the same column.
    const index = ["name", ...FEATURES.map((f) => f.id)].indexOf(id);
    $("#table thead tr").children[index].querySelector("button").focus();
  });
  return th;
}

function render() {
  const apps = visibleApps();

  $("#table thead").replaceChildren(el("tr", {},
    headerCell("name", "App", "Sort by name"),
    ...FEATURES.map((f) => headerCell(f.id, f.name, f.help))));

  $("#table tbody").replaceChildren(...apps.map((app) => {
    const name = el("button", { type: "button", className: "app" }, app.name, el("small", {}, app.owner));
    name.addEventListener("click", () => showApp(app));

    const cells = FEATURES.map((feature) => {
      const [status, label, note] = app.cells[feature.id];
      const button = el("button", { type: "button", className: `cell ${status}`, title: note || "" },
        el("span", { className: `mark ${status}`, ariaHidden: "true" }, MARKS[status]),
        el("span", {}, label),
        el("span", { className: "sr" }, ` (${STATUS[status]}, ${app.name}, ${feature.name})`));
      if (note) button.classList.add("noted");
      button.addEventListener("click", () => showCell(app, feature));
      return el("td", {}, button);
    });

    return el("tr", {}, el("th", { scope: "row" }, name), ...cells);
  }));

  if (!apps.length) {
    $("#table tbody").append(el("tr", {}, el("td", { className: "empty", colSpan: FEATURES.length + 1 }, "No apps match these filters.")));
  }
  $("#count").textContent = `Showing ${apps.length} of ${APPS.length} apps`;
}

$("#updated").textContent = UPDATED;
$("#updated").dateTime = UPDATED;

$("#musts").append(...MUSTS.map((id) => {
  const feature = FEATURES.find((f) => f.id === id);
  const box = el("input", { type: "checkbox", value: id });
  box.addEventListener("change", () => {
    box.checked ? state.musts.add(id) : state.musts.delete(id);
    render();
  });
  return el("label", { title: feature.help }, box, feature.name);
}));

$("#glossary").append(...FEATURES.flatMap((f) => [el("dt", {}, f.name), el("dd", {}, f.help)]));

$("#search").addEventListener("input", (event) => { state.query = event.target.value; render(); });
$("#type").addEventListener("change", (event) => { state.type = event.target.value; render(); });
$("#reset").addEventListener("click", () => {
  Object.assign(state, { query: "", type: "", sort: null, desc: false });
  state.musts.clear();
  $("#search").value = "";
  $("#type").value = "";
  document.querySelectorAll("#musts input").forEach((box) => { box.checked = false; });
  render();
});
$("#detail").addEventListener("click", (event) => {
  if (event.target === event.currentTarget) event.currentTarget.close();
});

render();
