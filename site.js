/* The website of Macro 101. The menu, the theme, the search, the questions, and the viewer work as on the Macro 102 Hub. */
{
const $ = (q, e = document) => e.querySelector(q), $$ = (q, e = document) => [...e.querySelectorAll(q)];
const root = document.documentElement, calm = matchMedia("(prefers-reduced-motion: reduce)").matches;

/* ---- theme and menu ---- */
const theme = $("#theme-toggle"), menu = $(".menu-button"), nav = $("#navigation"), header = $(".header"), row = $(".nav-shell");
const themeName = () => theme.setAttribute("aria-label", `Switch to ${root.classList.contains("light") ? "dark" : "light"} theme`);
themeName();
theme.addEventListener("click", () => { const light = root.classList.toggle("light"); try { localStorage.setItem("theme", light ? "light" : "dark"); } catch (e) {} themeName(); });
const closeMenu = () => { nav.classList.remove("is-open"); menu.setAttribute("aria-expanded", "false"); };
menu.addEventListener("click", () => menu.setAttribute("aria-expanded", String(nav.classList.toggle("is-open"))));
const groups = $$(".nav-group-button"), closeGroups = (but) => groups.forEach((b) => { if (b !== but) b.setAttribute("aria-expanded", "false"); });
groups.forEach((b) => {
  b.addEventListener("click", () => { closeGroups(b); b.setAttribute("aria-expanded", String(b.getAttribute("aria-expanded") !== "true")); });
  b.parentElement.addEventListener("focusout", (e) => { if (e.relatedTarget && !b.parentElement.contains(e.relatedTarget)) closeGroups(); });
});
document.addEventListener("click", (e) => { if (!e.target.closest(".nav-group")) closeGroups(); if (e.target.closest("nav#navigation a")) { closeMenu(); closeGroups(); } });
document.addEventListener("keydown", (e) => {
  if (e.key !== "Escape") return;
  const g = groups.find((b) => b.getAttribute("aria-expanded") === "true");
  if (g) { closeGroups(); g.focus(); } else if (nav.classList.contains("is-open")) { closeMenu(); menu.focus(); }
});
function fitMenu() {                                    // when the row is too narrow: first smaller gaps, then the phone menu
  header.classList.remove("nav-compact", "nav-tight");
  const over = () => { const edge = row.getBoundingClientRect().right + 1; return [...row.children].some((k) => k.getBoundingClientRect().right > edge); };
  let no = over();
  if (no && innerWidth > 850) { header.classList.add("nav-tight"); no = over(); if (no) header.classList.remove("nav-tight"); }
  header.classList.toggle("nav-compact", no);
}
addEventListener("resize", fitMenu); fitMenu(); if (document.fonts) document.fonts.ready.then(fitMenu);

/* ---- which page is open: the part of the address after # names a place on one of the pages ---- */
const views = $$("[data-view]");
function open(move) {
  const id = location.hash.slice(1), place = (id && document.getElementById(id)) || $("#home");
  const view = place.closest("[data-view]") || $("#home");
  if ($(".stage.big")) shut();
  if ($("#mindmap-viewer").open) $("#mindmap-viewer").close();
  const jump = { behavior: !move || view.hidden ? "instant" : "auto" };      // a new page opens at its place; on the same page, the reader sees the way
  views.forEach((v) => { v.hidden = v !== view; });
  $('nav#navigation a[href="#home"]').toggleAttribute("aria-current", view.id === "home"); if (view.id === "home") $('nav#navigation a[href="#home"]').setAttribute("aria-current", "page");
  document.title = (view.dataset.title ? view.dataset.title + " | " : "") + "Introductory Macroeconomics";
  if (place === view) scrollTo({ top: 0, left: 0, ...jump });
  else {
    place.scrollIntoView(jump);
    if (view.id === "read-chapter-4" && move) { place.classList.remove("flash"); void place.offsetWidth; place.classList.add("flash"); }
  }
  if (move) { const h = $("h1", view); if (h && place === view) { h.tabIndex = -1; h.focus({ preventScroll: true }); } }
}
addEventListener("hashchange", () => open(true));
document.addEventListener("click", (e) => {            // the same link twice: go there again
  const a = e.target.closest('a[href^="#"]');
  if (a && a.getAttribute("href") === location.hash) { e.preventDefault(); open(true); }
});
open(false);

/* ---- the model on the first screen: income and tools after a storm ---- */
const A = 2, YEARS = 60, box = { s: 0.2, d: 0.1, k0: 1, year: YEARS, guess: "", run: 0, tools: false };
const income = (k) => A * Math.cbrt(k), fix = (x, n = 2) => String(+x.toFixed(n));
const path = () => { const k = [box.k0]; for (let t = 0; t < YEARS; t++) k.push(k[t] + box.s * income(k[t]) - box.d * k[t]); return k; };
const rest = () => Math.pow(box.s * A / box.d, 1.5);
const NS = "http://www.w3.org/2000/svg";
function put(svg, parts) {
  svg.replaceChildren(...parts.map(([tag, more, text]) => { const e = document.createElementNS(NS, tag); for (const n in more) e.setAttribute(n, more[n]); if (text !== undefined) e.textContent = text; return e; }));
}
function draw() {
  const ks = path(), now = Math.min(box.year, YEARS), k = ks[now], star = rest(), end = income(star), svg = $("#plot");
  const w = Math.max(260, svg.clientWidth || 620), h = svg.clientHeight || 360, x0 = 34, x1 = w - 10, y1 = 26, y0 = h - 36;
  svg.setAttribute("viewBox", `0 0 ${w} ${h}`);
  const parts = [["path", { d: `M${x0} ${y1}V${y0}H${x1}`, class: "axis" }]];
  const line = (points, c) => parts.push(["polyline", { points, class: "glow " + c }], ["polyline", { points, class: "curve " + c }]);
  if (box.tools) {                                      // new tools and worn tools
    const far = Math.max(12, star * 1.35, k * 1.15), top = Math.max(box.s * income(far), box.d * far) * 1.1;
    const X = (v) => x0 + (x1 - x0) * v / far, Y = (v) => y0 - (y0 - y1) * v / top, up = box.s * income(k), low = box.d * k;
    line([...Array(81).keys()].map((i) => { const v = far * (i / 80) ** 2; return `${X(v).toFixed(1)},${Y(box.s * income(v)).toFixed(1)}`; }).join(" "), "c1");
    line(`${X(0)},${Y(0)} ${X(far)},${Y(box.d * far)}`, "c2");
    parts.push(["path", { d: `M${X(star)} ${Y(box.d * star)}V${y0}`, class: "rest" }], ["line", { x1: X(k), y1: Y(up), x2: X(k), y2: Y(low), class: "gain" }], ["circle", { cx: X(k), cy: Y(up), r: 9, class: "dot" }],
      ["text", { x: X(star), y: y0 + 18, "text-anchor": "middle", class: "big" }, `rest: ${fix(star, 1)}`], ["text", { x: x1, y: h - 2, "text-anchor": "end" }, star / far > .7 ? "" : "tools per person"], ["text", { x: x0 + 8, y: y1 - 8 }, "tools in one year"],
      ["text", { x: X(far * .98), y: Y(box.s * income(far)) + (box.s * income(far) < box.d * far ? 24 : -14), "text-anchor": "end", class: "big c1" }, "new tools"], ["text", { x: X(far * .84), y: Y(box.d * far * .84) - 16, "text-anchor": "end", class: "big c2" }, "worn tools"]);
  } else {                                              // income over the years
    const ys = ks.map(income), top = Math.max(4.8, end * 1.14, ...ys.map((y) => y * 1.14)), X = (t) => x0 + (x1 - x0) * (t + 6) / (YEARS + 6), Y = (v) => y0 - (y0 - y1) * v / top;
    parts.push(["path", { d: `M${x0} ${Y(end)}H${x1}`, class: "rest" }]);
    line([`${X(-6)},${Y(4)}`, `${X(0)},${Y(4)}`, ...ys.slice(0, now + 1).map((y, t) => `${X(t).toFixed(1)},${Y(y).toFixed(1)}`)].join(" "), "c1");
    parts.push(["circle", { cx: X(now), cy: Y(ys[now]), r: 9, class: "dot" }], ["text", { x: x0 - 8, y: Y(4) + 5, "text-anchor": "end" }, "4"], ["text", { x: x0 - 8, y: Y(2) + 5, "text-anchor": "end" }, "2"], ["text", { x: x0 + 8, y: y1 - 8 }, "income per person"],
      ["text", { x: x1, y: Y(end) + (ys[now] > end + .02 ? 24 : -14), "text-anchor": "end", class: "big" }, `rest: ${fix(end)}`], ["text", { x: X(0), y: y0 + 18, "text-anchor": "middle" }, box.k0 === 1 ? "storm" : "0"], ["text", { x: X(30), y: y0 + 18, "text-anchor": "middle" }, "30"], ["text", { x: X(60), y: y0 + 18, "text-anchor": "end" }, "year 60"]);
  }
  put(svg, parts);
  $("#s-out").textContent = Math.round(box.s * 100) + " percent"; $("#d-out").textContent = Math.round(box.d * 100) + " percent";
  $("#code").innerHTML = `pm.<u>saving</u>(A=<i>2</i>, s=<i>${fix(box.s)}</i>, d=<i>${fix(box.d)}</i>, k=<i>${box.k0}</i>).<u>plot</u>()`;
  return { y: income(k), end, k, star };
}
function tell() {
  const r = draw(), t = $("#told"), usual = Math.abs(box.s - .2) < .001 && Math.abs(box.d - .1) < .001;
  if (!box.begun) { t.textContent = "Each person had 8 tools and an income of 4. This morning, one tool is left. What happens next?"; return; }
  if (box.k0 !== 1) { t.textContent = usual ? "A calm year: 8 tools, an income of 4, and nothing changes." : `Without a storm, the island moves to ${fix(r.star, 1)} tools and an income near ${fix(r.end)}.`; return; }
  if (box.year < YEARS) { t.textContent = `Year ${box.year}: ${fix(r.k)} ${fix(r.k) === "1" ? "tool" : "tools"}, and an income of ${fix(r.y)}.`; return; }
  if (!usual) { t.textContent = `After 60 years, income is ${fix(r.y)}. The resting point is an income of ${fix(r.end)}.`; return; }
  t.textContent = { low: "You said that income stays low. It comes back, quickly at first and slowly later.", back: "You were right. It comes back quickly at first and slowly later, and it does not pass 4.", past: "You said that income passes 4. It comes back, but it does not pass 4. Chapter 4 explains why." }[box.guess] || "Income comes back, quickly at first and slowly later, and it does not pass 4.";
}
function play() {
  clearInterval(box.run); box.year = calm ? YEARS : 0; tell();
  if (!calm) box.run = setInterval(() => { box.year += 1; tell(); if (box.year >= YEARS) clearInterval(box.run); }, 80);
}
function storm() { box.k0 = 1; box.begun = true; play(); }
$$("[data-guess]").forEach((b) => b.addEventListener("click", () => { box.guess = b.dataset.guess; $$("[data-guess]").forEach((x) => x.setAttribute("aria-pressed", String(x === b))); storm(); }));
$("#storm").addEventListener("click", storm);
$("#calm").addEventListener("click", () => { clearInterval(box.run); Object.assign(box, { begun: true, s: .2, d: .1, k0: 8, year: YEARS, guess: "" }); $("#s").value = .2; $("#d").value = .1; $$("[data-guess]").forEach((x) => x.setAttribute("aria-pressed", "false")); tell(); });
for (const n of ["s", "d"]) $("#" + n).addEventListener("input", (e) => { clearInterval(box.run); box.begun = true; box[n] = +e.target.value; box.year = YEARS; tell(); });
$("#tools-switch").addEventListener("click", (e) => { box.tools = !box.tools; e.currentTarget.setAttribute("aria-checked", String(box.tools)); draw(); });
box.year = 0; tell();                                   // the island in the morning after the storm: the reader guesses first
new ResizeObserver(() => draw()).observe($("#plot"));

/* ---- search the chapters ---- */
{
  const find = $("#resource-search"), topic = $("#topic-filter"), cards = $$(".resource"), count = $("#result-count");
  const filter = () => {
    const q = find.value.toLowerCase().trim(), one = q.match(/\bchapter\s+(\d+)\b/), words = (one ? q.replace(one[0], "") : q).split(/\s+/).filter(Boolean); let n = 0;
    cards.forEach((c) => {
      const text = c.dataset.search.toLowerCase();
      c.hidden = !((!one || text.startsWith(`chapter ${one[1]} `)) && words.every((w) => text.includes(w)) && (!topic.value || c.dataset.topic === topic.value)); if (!c.hidden) n++;
    });
    $$(".curriculum-group").forEach((g) => { g.hidden = $$(".resource", g).every((c) => c.hidden); });
    count.textContent = `${n} of ${cards.length} chapters`; $(".empty").hidden = n !== 0;
  };
  find.addEventListener("input", filter); topic.addEventListener("change", filter); filter();
}

/* ---- six big questions ---- */
{
  const deck = $(".question-deck"), slides = $$("[data-slide]", deck), dots = $$("[data-go]", deck), pause = $("#pause-slides"); let i = 0, off = calm, over = false, inside = false, timer;
  const show = () => { slides.forEach((s, k) => { s.hidden = k !== i; }); dots.forEach((d, k) => d.setAttribute("aria-pressed", String(k === i))); $("#slide-count").textContent = `0${i + 1} / 0${slides.length}`; };
  const plan = () => { clearInterval(timer); if (!off && !over && !inside && !document.hidden) timer = setInterval(() => { i = (i + 1) % slides.length; show(); }, 10000); };
  const go = (k) => { i = (k + slides.length) % slides.length; show(); plan(); };
  const say = () => { pause.disabled = calm; pause.textContent = off ? "▶ Play" : "Ⅱ Pause"; pause.setAttribute("aria-label", off ? "Start automatic rotation" : "Pause automatic rotation"); $("#rotation-status").textContent = off ? "Automatic rotation paused" : "Changes every 10 seconds"; };
  dots.forEach((d, k) => d.addEventListener("click", () => go(k)));
  $("#previous-slide").addEventListener("click", () => go(i - 1)); $("#next-slide").addEventListener("click", () => go(i + 1));
  pause.addEventListener("click", () => { off = !off; say(); plan(); });
  deck.addEventListener("mouseenter", () => { over = true; plan(); }); deck.addEventListener("mouseleave", () => { over = false; plan(); });
  deck.addEventListener("focusin", () => { inside = true; plan(); }); deck.addEventListener("focusout", () => setTimeout(() => { inside = deck.contains(document.activeElement); plan(); }, 0));
  document.addEventListener("visibilitychange", plan); say(); plan();
}

/* ---- the viewer: mind maps, and pages of the book. A mind map opens large on a small screen, because its labels are small ---- */
{
  const viewer = $("#mindmap-viewer"), image = $("#mindmap-image"), box = $(".viewer-image"), zoom = $("#zoom-mindmap");
  const center = () => { box.scrollLeft = (box.scrollWidth - box.clientWidth) / 2; box.scrollTop = viewer.classList.contains("tall") ? 0 : (box.scrollHeight - box.clientHeight) / 2; };
  const size = (large) => { viewer.classList.toggle("large", large); zoom.textContent = large ? "Whole map" : "Larger"; center(); };
  const look = (src, title, words, tall) => {
    $("#mindmap-title").textContent = title; image.src = src; image.alt = words; zoom.hidden = tall;
    viewer.classList.toggle("tall", tall); viewer.showModal(); size(!tall && innerWidth < 900);
  };
  image.addEventListener("load", center);
  zoom.addEventListener("click", () => size(!viewer.classList.contains("large")));
  image.addEventListener("click", () => { if (!zoom.hidden) size(!viewer.classList.contains("large")); });
  $$("[data-map-title]").forEach((a) => a.addEventListener("click", (e) => { if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || !viewer.showModal) return; e.preventDefault(); look(a.getAttribute("href"), a.dataset.mapTitle, $("img", a).alt, false); }));
  $$("[data-page]").forEach((b) => b.addEventListener("click", () => look(b.dataset.page, b.dataset.pageTitle, b.dataset.pageTitle, true)));
  $("#close-mindmap").addEventListener("click", () => viewer.close());
  viewer.addEventListener("click", (e) => { if (e.target === viewer) viewer.close(); });
}

/* ---- cards fade in as they come into view ---- */
if (!calm && "IntersectionObserver" in window) {
  const show = (c) => { c.classList.replace("fade-wait", "fade-in"); setTimeout(() => c.classList.remove("fade-in"), 700); };
  const seen = new IntersectionObserver((list) => list.forEach((e) => { if (e.isIntersecting || (e.boundingClientRect.top < 0 && e.boundingClientRect.height)) { seen.unobserve(e.target); show(e.target); } }), { rootMargin: "0px 0px -6% 0px" });
  $$("#home .pillars li, .part-banner, .chapter-card, .leaves li, .offer").forEach((c) => { c.classList.add("fade-wait"); seen.observe(c); });
  document.addEventListener("focusin", (e) => { const c = e.target.closest(".fade-wait"); if (c) { seen.unobserve(c); show(c); } });
}

/* ---- slides: they load only after a press ---- */
let last = null;
function start(stage, big) {
  if (!$("iframe", stage)) {
    const f = document.createElement("iframe"); f.src = stage.dataset.deck; f.title = stage.dataset.name; f.allow = "fullscreen"; f.allowFullscreen = true;
    f.addEventListener("load", () => f.focus()); stage.append(f); $(".face", stage).hidden = true;
  }
  if (big) { last = document.activeElement; stage.classList.add("big"); document.body.style.overflow = "hidden"; $(".bar button", stage).focus(); }
}
function shut() { const s = $(".stage.big"); if (!s) return; s.classList.remove("big"); document.body.style.overflow = ""; if (last) last.focus(); }
$$(".stage").forEach((stage) => {
  $(".face .button", stage).addEventListener("click", () => start(stage, innerWidth < 760));
  $(".bar button", stage).addEventListener("click", shut);
  $(`[data-big="${stage.id}"]`).addEventListener("click", () => start(stage, true));
});
addEventListener("keydown", (e) => { if (e.key === "Escape") { shut(); hide(); } });

/* ---- the interactive book: graphs that wake up, words that explain themselves ---- */
$$("figure[data-live]").forEach((fig) => $(".wake button", fig).addEventListener("click", () => {
  const f = document.createElement("iframe"); f.src = `live/${fig.dataset.live}.html`; f.title = $("figcaption", fig).textContent.slice(0, 90); f.dataset.graph = fig.dataset.live;
  if (fig.classList.contains("live")) $(".wake", fig).replaceWith(f); else { $("img", fig).replaceWith(f); $(".wake button", fig).remove(); }
  f.focus();
}));
addEventListener("message", (e) => {
  const m = e.data; if (!m || typeof m.graph !== "string" || !(m.high > 100 && m.high < 4000)) return;
  const f = $$("iframe[data-graph]").find((x) => x.contentWindow === e.source); if (f) f.style.height = m.high + 4 + "px";
});
const means = $("#means"); let shown = null;
function hide() { means.hidden = true; if (shown) shown.setAttribute("aria-expanded", "false"); shown = null; }
$$(".term").forEach((b) => b.addEventListener("click", (e) => {
  e.stopPropagation(); if (shown === b) return hide(); hide();
  means.textContent = b.textContent + ": " + b.dataset.means + "."; means.hidden = false; shown = b; b.setAttribute("aria-expanded", "true");
  const r = b.getBoundingClientRect(), w = means.offsetWidth;
  means.style.left = Math.max(12, Math.min(r.left, document.documentElement.clientWidth - w - 12)) + scrollX + "px"; means.style.top = r.bottom + 8 + scrollY + "px";
}));
document.addEventListener("click", hide);
let size = 1; const text = $(".text");
$$("[data-size]").forEach((b) => b.addEventListener("click", () => { size = Math.min(1.3, Math.max(.85, size + +b.dataset.size)); text.style.setProperty("--size", size); }));
$$(".copy").forEach((b) => b.addEventListener("click", () => {
  const words = $("code", b.parentElement).textContent;
  Promise.resolve().then(() => navigator.clipboard.writeText(words)).then(() => { b.textContent = "Copied"; }, () => { b.textContent = "Select and copy"; const r = document.createRange(); r.selectNodeContents($("code", b.parentElement)); getSelection().removeAllRanges(); getSelection().addRange(r); });
  setTimeout(() => { b.textContent = "Copy"; }, 2500);
}));
const heads = $$(".text h2"), marks = $$(".toc a");
const watch = new IntersectionObserver((list) => list.forEach((x) => { if (x.isIntersecting) marks.forEach((a) => a.classList.toggle("on", a.getAttribute("href") === "#" + x.target.id)); }), { rootMargin: "-15% 0px -70% 0px" });
heads.forEach((h) => watch.observe(h));
}
