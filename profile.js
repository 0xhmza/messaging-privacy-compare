/* Profile page and radar graph. Helpers (el, status, links...) come from app.js. */

const SVG_NS = "http://www.w3.org/2000/svg";
let stopBackdrop = () => {};

function svg(tag, attributes = {}, ...children) {
  const node = document.createElementNS(SVG_NS, tag);
  for (const [name, value] of Object.entries(attributes)) node.setAttribute(name, value);
  node.append(...children);
  return node;
}

/* Share of applicable weight earned inside one radar axis, or null if none applies. */
function axisScore(app, axis) {
  return percentage(app, SCORED.filter((f) => f.axis === axis));
}

function radar(app) {
  const axes = Object.entries(AXES)
    .map(([id, name]) => ({ name, value: axisScore(app, id) }))
    .filter((axis) => axis.value !== null);
  const size = { w: 520, h: 440, cx: 260, cy: 220, inner: 54, outer: 160 };
  const point = (index, radius) => {
    const angle = (Math.PI * 2 * index) / axes.length - Math.PI / 2;
    return [size.cx + radius * Math.cos(angle), size.cy + radius * Math.sin(angle)];
  };
  const polygon = (radiusFor) => axes.map((axis, i) => point(i, radiusFor(axis)).map((v) => v.toFixed(1)).join(",")).join(" ");
  /* A value of 0 sits on the inner ring so the score in the middle stays clear. */
  const radiusOf = (value) => size.inner + ((size.outer - size.inner) * value) / 100;

  const graphic = svg("svg", {
    viewBox: `0 0 ${size.w} ${size.h}`, role: "img",
    "aria-label": `${app.name} security profile. Score ${app.score} of 100. ${axes.map((a) => `${a.name} ${a.value}`).join(", ")}.`
  });
  for (const level of [0, 25, 50, 75, 100]) {
    graphic.append(svg("polygon", { class: "ring", points: polygon(() => radiusOf(level)) }));
  }
  axes.forEach((axis, i) => {
    const [x1, y1] = point(i, size.inner);
    const [x2, y2] = point(i, size.outer);
    graphic.append(svg("line", { class: "spoke", x1, y1, x2, y2 }));
    const [lx, ly] = point(i, size.outer + 22);
    const anchor = Math.abs(lx - size.cx) < 12 ? "middle" : lx > size.cx ? "start" : "end";
    const label = svg("text", { class: "axis", x: lx, y: ly - 2, "text-anchor": anchor }, axis.name);
    const value = svg("text", { class: "axis-value", x: lx, y: ly + 13, "text-anchor": anchor }, String(axis.value));
    graphic.append(label, value);
  });
  const shape = svg("g", { class: "shape" },
    svg("polygon", { class: "area", points: polygon((a) => radiusOf(a.value)) }),
    ...axes.map((axis, i) => {
      const [cx, cy] = point(i, radiusOf(axis.value));
      return svg("circle", { class: "dot", cx, cy, r: 3.5 });
    }));
  graphic.append(shape,
    svg("circle", { class: "core", cx: size.cx, cy: size.cy, r: size.inner - 8 }),
    svg("text", { class: "total", x: size.cx, y: size.cy + 8, "text-anchor": "middle" }, String(app.score)),
    svg("text", { class: "total-of", x: size.cx, y: size.cy + 28, "text-anchor": "middle" }, "/ 100"));

  const canvas = el("canvas", { ariaHidden: "true" });
  return el("figure", { className: "radar" }, canvas, graphic);
}

/* Slow drifting stars, soft glows and a sweep behind the graph. */
function animateBackdrop(figure) {
  const canvas = figure.querySelector("canvas");
  const context = canvas.getContext("2d");
  if (!context) return () => {};
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const random = (limit) => Math.random() * limit;
  const stars = Array.from({ length: 70 }, () => ({ x: random(1), y: random(1), r: 0.4 + random(1.2), speed: 0.004 + random(0.012), phase: random(6.28) }));
  const glows = [
    { hue: "86, 130, 200", x: 0.28, y: 0.32, phase: 0 },
    { hue: "92, 96, 168", x: 0.74, y: 0.66, phase: 2.1 },
    { hue: "60, 132, 140", x: 0.55, y: 0.2, phase: 4.2 }
  ];
  let frame = 0;

  function draw(time) {
    const t = time / 1000;
    const ratio = Math.min(devicePixelRatio || 1, 2);
    const { clientWidth: w, clientHeight: h } = canvas;
    if (canvas.width !== Math.round(w * ratio) || canvas.height !== Math.round(h * ratio)) {
      canvas.width = Math.round(w * ratio);
      canvas.height = Math.round(h * ratio);
    }
    context.setTransform(ratio, 0, 0, ratio, 0, 0);
    context.clearRect(0, 0, w, h);

    for (const glow of glows) {
      const x = w * (glow.x + 0.1 * Math.sin(t * 0.17 + glow.phase));
      const y = h * (glow.y + 0.1 * Math.cos(t * 0.13 + glow.phase));
      const gradient = context.createRadialGradient(x, y, 0, x, y, Math.max(w, h) * 0.5);
      gradient.addColorStop(0, `rgba(${glow.hue}, 0.22)`);
      gradient.addColorStop(1, `rgba(${glow.hue}, 0)`);
      context.fillStyle = gradient;
      context.fillRect(0, 0, w, h);
    }

    if (context.createConicGradient) {
      const sweep = context.createConicGradient(t * 0.35, w / 2, h / 2);
      sweep.addColorStop(0, "rgba(157, 184, 220, 0.10)");
      sweep.addColorStop(0.14, "rgba(157, 184, 220, 0)");
      sweep.addColorStop(1, "rgba(157, 184, 220, 0)");
      context.fillStyle = sweep;
      context.beginPath();
      context.arc(w / 2, h / 2, Math.min(w, h) * 0.47, 0, Math.PI * 2);
      context.fill();
    }

    for (const star of stars) {
      const y = (((star.y - t * star.speed) % 1) + 1) % 1;
      context.fillStyle = `rgba(214, 228, 248, ${0.22 + 0.2 * Math.sin(t + star.phase)})`;
      context.beginPath();
      context.arc(star.x * w, y * h, star.r, 0, Math.PI * 2);
      context.fill();
    }
    if (!still) frame = requestAnimationFrame(draw);
  }

  frame = requestAnimationFrame(draw);
  return () => cancelAnimationFrame(frame);
}

function section(title, ...content) {
  return el("section", {}, el("h3", {}, title), ...content);
}

function fact(term, ...description) {
  return [el("dt", {}, term), el("dd", {}, ...description)];
}

function featureRows(app) {
  return Object.entries(AXES).flatMap(([axis, name]) => {
    const features = FEATURES.filter((f) => f.axis === axis);
    if (!features.length) return [];
    return [
      el("tr", { className: "group" }, el("th", { colSpan: 4, scope: "colgroup" }, name)),
      ...features.map((feature) => {
        const cell = app.cells[feature.id];
        const points = cell[0] === "x" ? "n/a" : `${feature.weight * POINTS[cell[0]]} / ${feature.weight}`;
        const source = feature.id === "location" ? app.locationSources[0]?.[1] : cell[3];
        return el("tr", {},
          el("th", { scope: "row", title: feature.help }, feature.name),
          el("td", {}, status(cell)),
          el("td", { className: "note" }, cell[2] || "", ...(safeUrl(source) ? [" ", link("source", source)] : [])),
          el("td", { className: "points" }, points));
      })
    ];
  });
}

function timeline(record) {
  if (!record.events.length) return el("p", { className: "muted" }, "No events were recorded for this app.");
  const events = [...record.events].sort((a, b) => b.date.localeCompare(a.date));
  return el("ol", { className: "timeline" }, ...events.map((event) =>
    el("li", {},
      el("time", { dateTime: event.date }, event.date),
      el("div", {},
        el("span", { className: `tag ${event.type}` }, EVENT_TYPES[event.type] || "Event"),
        el("h4", {}, event.title),
        el("p", {}, event.detail),
        ...(safeUrl(event.source_url) ? [link(hostOf(event.source_url), event.source_url)] : [])))));
}

function renderProfile(app, anchor) {
  stopBackdrop();
  const facts = app.facts;
  const record = facts.track_record;
  const tier = TIERS[app.tier];
  const laws = lawsFor(facts.hq.iso2);
  const index = ranked.indexOf(app);
  const neighbour = (other, text) => other
    ? el("a", { href: `#/app/${other.id}` }, text.replace("%", other.name))
    : el("span");
  const graph = radar(app);
  const sources = [
    ...app.sources, ...app.locationSources, ...(app.server.source ? [app.server.source] : []),
    ...[["Headquarters", facts.hq.source_url], ["Ownership", facts.owner.source_url]]
      .filter(([, url]) => safeUrl(url)).map(([label, url]) => [`${label}: ${hostOf(url)}`, url])
  ];

  $("#profile").replaceChildren(
    el("nav", { className: "crumbs", ariaLabel: "Profile navigation" },
      el("a", { href: "#/" }, "← Ranking"),
      el("span", {}, neighbour(ranked[index - 1], "‹ %"), neighbour(ranked[index + 1], "% ›"))),
    el("div", { className: "hero" },
      graph,
      el("div", { className: "intro" },
        el("p", { className: "kicker" }, `Rank ${app.rank} of ${APPS.length} · ${TYPES[app.type]}`),
        el("h2", { tabIndex: -1 }, app.name),
        el("p", { className: "lead" }, app.summary),
        el("dl", {},
          ...fact("Headquarters", `${placeOf(facts.hq)} `, badge(app.tier)),
          ...fact("Legal entity", facts.hq.legal_entity || "Unknown"),
          ...fact("Owner", `${facts.owner.name} (${OWNER_TYPES[facts.owner.owner_type] || "Unknown"})`),
          ...fact("Encryption", `${app.crypto.protocol}: ${app.crypto.short}`),
          ...fact("Platforms", platformList(facts.platforms)),
          ...fact("Servers", app.server.label, ...(app.server.source ? [] : [el("span", { className: "muted" }, " (unconfirmed)")])),
          ...fact("Track record", rating(record.rating)),
          ...fact("Funding", app.funding)))),
    section("Encryption algorithm", ...algorithmDetails(app)),
    section("Security features",
      el("div", { className: "scroll" }, el("table", { className: "features" }, el("tbody", {}, ...featureRows(app))))),
    section("Jurisdiction",
      el("p", {}, badge(app.tier), ` ${tier.detail}`),
      ...(facts.hq.note ? [el("p", {}, facts.hq.note)] : []),
      ...(laws.length ? [el("ul", {}, ...laws.map((law) => el("li", {}, law)))] : []),
      el("p", {}, `Owner: ${facts.owner.detail || facts.owner.name}`),
      ...(facts.owner.government_control ? [el("p", {}, `Government involvement: ${facts.owner.government_control}`)] : []),
      el("p", {}, `Servers: ${app.server.detail}`),
      el("p", { className: "muted" }, "Headquarters and alliances are context only and do not change the score.")),
    el("section", { id: "record" },
      el("h3", {}, "Track record"),
      el("p", {}, rating(record.rating), ` ${record.summary}`),
      ...(safeUrl(record.transparency_report_url) ? [el("p", {}, link("Transparency report", record.transparency_report_url))] : []),
      timeline(record)),
    section("Sources", links(sources)));

  $("#profile").scrollTop = 0;
  stopBackdrop = animateBackdrop(graph);
  if (anchor === "record") $("#record").scrollIntoView();
  else $("#profile h2").focus({ preventScroll: true });
}
