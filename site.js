/* The website of Macro 101. The menu, the search, and the viewer work as on the Macro 102 Hub. The first screen is the desk of the cover. */
{
const $ = (q, e = document) => e.querySelector(q), $$ = (q, e = document) => [...e.querySelectorAll(q)];
const root = document.documentElement, calm = matchMedia("(prefers-reduced-motion: reduce)").matches;

/* ---- theme and menu: light for everybody, evening only after a press here. The name "macro101-theme" is this site's own, because the other sites at the same address (Macro 102, the library) save theirs as "theme" ---- */
const theme = $("#theme-toggle"), menu = $(".menu-button"), nav = $("#navigation"), header = $(".header"), row = $(".nav-shell");
const themeName = () => { const dark = root.classList.contains("dark"); theme.setAttribute("aria-label", dark ? "Switch to day" : "Switch to evening"); $('meta[name="theme-color"]').content = dark ? "#0d1f2d" : "#f1e7d6"; };
themeName();
theme.addEventListener("click", () => { const dark = root.classList.toggle("dark"); try { localStorage.setItem("macro101-theme", dark ? "dark" : "light"); } catch (e) {} themeName(); });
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

/* ---- which page is open: the part of the address after # names a place on one of the pages.
   Every step in the history remembers how far the reader was, so the back button returns to the same line ---- */
const views = $$("[data-view]"), quick = { behavior: "instant" };
let back = null, over = null;                            // back: the place to return to. over: what covers the page now (slides on the whole screen, or a picture)
const keep = () => { try { history.replaceState({ ...history.state, y: scrollY }, ""); } catch (e) {} };
if ("scrollRestoration" in history) history.scrollRestoration = "manual";
let still = 0; addEventListener("scroll", () => { clearTimeout(still); still = setTimeout(keep, 120); }, { passive: true });
function cover(name, close) { over = { name, close }; try { history.pushState({ over: name, y: scrollY }, ""); } catch (e) {} }        // the back button closes it, as readers expect on a phone
function uncover() { if (!over) return; over = null; if (history.state && history.state.over) history.back(); }
addEventListener("popstate", (e) => {
  if (over) { const o = over; over = null; o.close(); }
  back = e.state && typeof e.state.y === "number" ? e.state.y : null; setTimeout(() => { back = null; }, 300);
});
function open(move) {
  const id = decodeURIComponent(location.hash.slice(1)), place = (id && document.getElementById(id)) || $("#home");
  const view = place.closest("[data-view]") || $("#home"), y = back, other = view.hidden; back = null;
  if ($(".stage.big")) shut();
  if ($("#mindmap-viewer").open) $("#mindmap-viewer").close();
  const jump = { behavior: !move || other || calm ? "instant" : "auto" };      // a new page opens at its place; on the same page, the reader sees the way
  views.forEach((v) => { v.hidden = v !== view; v.classList.toggle("enter", v === view && other && Boolean(move)); });
  $('nav#navigation a[href="#home"]').toggleAttribute("aria-current", view.id === "home"); if (view.id === "home") $('nav#navigation a[href="#home"]').setAttribute("aria-current", "page");
  document.title = (view.dataset.title ? view.dataset.title + " | " : "") + "Introductory Macroeconomics";
  if (y !== null) scrollTo({ top: y, left: 0, ...quick });
  else if (place === view) scrollTo({ top: 0, left: 0, ...jump });
  else {
    place.scrollIntoView(jump);
    if (view.id === "read-chapter-4" && move) { place.classList.remove("flash"); void place.offsetWidth; place.classList.add("flash"); }
  }
  if (move && y === null) { const h = $("h1", view); if (h && place === view) { h.tabIndex = -1; h.focus({ preventScroll: true }); } }
  line();
}
addEventListener("hashchange", () => open(true));
document.addEventListener("click", (e) => {            // the same link twice: go there again
  const a = e.target.closest('a[href^="#"]');
  if (a && a.getAttribute("href") === location.hash) { e.preventDefault(); open(true); }
});

/* ---- a line that grows while somebody reads Chapter 4, and a quiet button back to the top ---- */
const bar = $("#progress"), up = $("#up"), book = $("#read-chapter-4");
function line() {
  bar.hidden = book.hidden;
  if (!book.hidden) { const a = $(".text", book), r = a.getBoundingClientRect(), end = $(".end", a).getBoundingClientRect().top - r.top - innerHeight * .8; bar.style.setProperty("--read", Math.min(1, Math.max(0, -r.top / end)).toFixed(4)); }
  const far = scrollY > innerHeight * 1.6; up.classList.toggle("on", far); up.tabIndex = far ? 0 : -1;
}
let drawn = 0; const soon = () => { if (!drawn) drawn = requestAnimationFrame(() => { drawn = 0; line(); }); };
addEventListener("scroll", soon, { passive: true }); addEventListener("resize", soon);
up.addEventListener("click", () => { scrollTo({ top: 0, behavior: calm ? "instant" : "smooth" }); $(".brand").focus({ preventScroll: true }); });
{ const from = history.state && history.state.y; if (typeof from === "number" && !history.state.over) back = from; }          // after a reload, the same line again
open(false);

/* ---- on the page of a chapter: the menu shows where the reader is, and the arrow keys turn to the next chapter ---- */
{
  const spy = new IntersectionObserver((list) => list.forEach((x) => { if (x.isIntersecting) $$(".places a", x.target.closest("main")).forEach((a) => { const on = a.getAttribute("href") === "#" + x.target.id; a.classList.toggle("on", on); if (on) a.setAttribute("aria-current", "true"); else a.removeAttribute("aria-current"); }); }), { rootMargin: "-30% 0px -65% 0px" });
  $$(".places a").forEach((a) => spy.observe($(a.getAttribute("href"))));
  addEventListener("keydown", (e) => {
    if (!["ArrowLeft", "ArrowRight"].includes(e.key) || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey || over || e.target.closest("input,select,textarea,button,.viewer-image,.code,.eq,[role=group]")) return;
    const page = views.find((v) => !v.hidden); if (!/^chapter-\d+$/.test(page.id) || $("iframe", page)) return;      // an open deck or graph keeps the arrow keys for itself
    const to = +page.id.slice(8) + (e.key === "ArrowRight" ? 1 : -1); if (to >= 1 && to <= 16) location.hash = `#chapter-${to}`;
  });
}

/* ---- copy the address of a page ---- */
const said = $("#said"), inClipboard = (words) => Promise.resolve().then(() => navigator.clipboard.writeText(words));
$$("[data-link]").forEach((b) => b.addEventListener("click", () => {
  const word = $("span", b), address = location.origin + location.pathname + b.dataset.link;
  inClipboard(address).then(() => { word.textContent = said.textContent = "Copied"; }, () => { prompt("The address of this page:", address); });
  setTimeout(() => { word.textContent = "Copy link"; said.textContent = ""; }, 2200);
}));

/* ---- the desk: the yellow slider moves saving, the blue one worn tools, and the green button sends the storm of Chapter 4 ---- */
{
  const A = 2, FAR = 21, TOP = 1.7, YEARS = 40, desk = $(".desk"), plot = $("#plot"), told = $("#told"), at = { s: .2, d: .1, k: 8, year: null };
  const NS = "http://www.w3.org/2000/svg", X = (k) => 48 + 446 * k / FAR, Y = (v) => 262 - 236 * v / TOP;
  const income = (k) => A * Math.cbrt(k), rest = () => Math.pow(at.s * A / at.d, 1.5), fix = (x, n = 1) => String(+x.toFixed(n));
  const el = (tag, more, text) => { const e = document.createElementNS(NS, tag); for (const n in more) e.setAttribute(n, more[n]); if (text !== undefined) e.textContent = text; return e; };
  let run = 0;
  const draw = () => {
    const star = rest(), v = at.s * income(at.k), low = at.d * at.k, end = Math.min(FAR, TOP / at.d), moving = at.year !== null;
    const last = Math.min(FAR, Math.pow(TOP / (at.s * A), 3)), curve = [...Array(61).keys()].map((i) => { const k = last * (i / 60) ** 2; return X(k).toFixed(1) + "," + Y(at.s * income(k)).toFixed(1); }).join(" ");
    const parts = [el("polyline", { points: curve, class: "new" }), el("path", { d: `M${X(0)} ${Y(0)}L${X(end).toFixed(1)} ${Y(at.d * end).toFixed(1)}`, class: "worn" }),
      el("path", { d: `M${X(star).toFixed(1)} ${Y(at.d * star).toFixed(1)}V262`, class: "down" }), el("path", { d: "M48 20V262H494", class: "axis" })];
    if (moving && v - low > .02) parts.push(el("path", { d: `M${X(at.k).toFixed(1)} ${Y(v).toFixed(1)}V${Y(low).toFixed(1)}`, class: "gain" }));
    parts.push(el("circle", { cx: X(at.k).toFixed(1), cy: Y(v).toFixed(1), r: 15, class: "dot" }));
    const side = star > 17 ? "end" : star < 3 ? "start" : "middle";
    parts.push(el("text", { x: side === "end" ? 494 : side === "start" ? 48 : X(star).toFixed(1), y: 293, "text-anchor": side, class: "num" }, `${fix(star)} tools`), el("text", { x: 58, y: 34, class: "num" }, moving ? `year ${at.year}: income ${fix(income(at.k))}` : `income ${fix(income(at.k))}`));
    plot.replaceChildren(...parts);
    plot.setAttribute("aria-label", `New tools and worn tools. The two lines meet at ${fix(star)} tools for each person, with an income of ${fix(income(star))}.`);
    $("#code").innerHTML = `<b>import</b> pymacro101 <b>as</b> pm\npm.saving(A=<i>2</i>, s=<i>${fix(at.s, 2)}</i>, d=<i>${fix(at.d, 2)}</i>).plot(<u>"diagram"</u>)\npm.facts.investment_and_income().plot()`;
    const y = income(at.k), good = Math.min(1, Math.max(0, (y - 2) / 2));      /* the island is pale after the storm, and its colors come back with its income */
    desk.style.setProperty("--sat", (.35 + .65 * good + Math.min(.15, Math.max(0, y - 4) * .1)).toFixed(2)); desk.style.setProperty("--lum", (.8 + .2 * good).toFixed(2));
  };
  const say = (words) => { told.textContent = words; };
  const settle = () => { clearInterval(run); at.year = null; at.k = rest(); draw(); };
  for (const n of ["s", "d"]) {
    const input = $("#" + n), dial = input.parentElement;
    const move = () => { at[n] = +input.value; dial.style.setProperty("--p", (at[n] - input.min) / (input.max - input.min)); const words = Math.round(at[n] * 100); $(`#${n}-out`).textContent = words + "%"; input.setAttribute("aria-valuetext", words + " percent"); settle(); };
    input.addEventListener("input", move); input.addEventListener("change", () => say(`The island rests at ${fix(rest())} tools for each person, with an income of ${fix(income(rest()))}.`)); move();
  }
  $("#storm").addEventListener("click", () => {
    clearInterval(run); at.k = rest() / 8; at.year = 0; draw(); say("The storm breaks seven of every eight tools.");
    const step = () => { at.k += at.s * income(at.k) - at.d * at.k; at.year += 1; };
    const done = () => { draw(); say(`${YEARS} years later, income is ${fix(income(at.k))} again, close to its resting point of ${fix(income(rest()))}.`); };
    if (calm) { while (at.year < YEARS) step(); done(); return; }
    setTimeout(() => { clearInterval(run); if (at.year !== 0) return; run = setInterval(() => { step(); if (at.year >= YEARS) { clearInterval(run); done(); } else draw(); }, 130); }, 900);
  });
  const world = $("#world"), name = $("#land"), dots = $$(".land", world), usual = name.textContent;
  const near = (e) => {                                  /* the name of the country next to the finger */
    const b = world.getBoundingClientRect(), x = (e.clientX - b.left) * 509 / b.width, y = (e.clientY - b.top) * 316 / b.height; let best = null, far = 900;
    for (const d of dots) { const q = (d.getAttribute("cx") - x) ** 2 + (d.getAttribute("cy") - y) ** 2; if (q < far) { far = q; best = d; } }
    dots.forEach((d) => d.classList.toggle("on", d === best)); name.textContent = best ? best.dataset.name : usual;
  };
  world.addEventListener("pointermove", near); world.addEventListener("pointerdown", near);
  world.addEventListener("pointerleave", (e) => { if (e.pointerType === "mouse") { dots.forEach((d) => d.classList.remove("on")); name.textContent = usual; } });
}

/* ---- search the chapters ---- */
{
  const find = $("#resource-search"), topic = $("#topic-filter"), cards = $$(".resource"), count = $("#result-count");
  const filter = () => {
    const q = find.value.toLowerCase().trim(), one = q.match(/\bchapter\s+(\d+)\b/), words = (one ? q.replace(one[0], "") : q).split(/\s+/).filter(Boolean); let n = 0;
    cards.forEach((c) => {
      const text = c.dataset.search.toLowerCase();
      c.hidden = !((!one || text.startsWith(`chapter ${one[1]} `)) && words.every((w) => text.includes(w)) && (!topic.value || c.dataset.topic === topic.value)); if (!c.hidden) n++;
    });
    $$(".group").forEach((g) => { g.hidden = $$(".resource", g).every((c) => c.hidden); });
    count.textContent = `${n} of ${cards.length} chapters`; $(".empty").hidden = n !== 0;
  };
  find.addEventListener("input", filter); topic.addEventListener("change", filter); filter();
  $("#show-all").addEventListener("click", () => { find.value = ""; topic.value = ""; filter(); find.focus(); });
}

/* ---- the viewer: mind maps, and pages of the book. A mind map opens large on a small screen, because its labels are small ---- */
{
  const viewer = $("#mindmap-viewer"), image = $("#mindmap-image"), box = $(".viewer-image"), zoom = $("#zoom-mindmap");
  const center = () => { box.scrollLeft = (box.scrollWidth - box.clientWidth) / 2; box.scrollTop = viewer.classList.contains("tall") ? 0 : (box.scrollHeight - box.clientHeight) / 2; };
  const size = (large) => { viewer.classList.toggle("large", large); zoom.textContent = large ? "Whole map" : "Larger"; center(); };
  const look = (src, title, words, tall) => {
    $("#mindmap-title").textContent = title; image.src = src; image.alt = words; zoom.hidden = tall;
    viewer.classList.toggle("tall", tall); viewer.showModal(); cover("picture", () => viewer.close()); size(!tall && innerWidth < 900);
  };
  image.addEventListener("load", center);
  zoom.addEventListener("click", () => size(!viewer.classList.contains("large")));
  image.addEventListener("click", () => { if (!zoom.hidden) size(!viewer.classList.contains("large")); });
  $$("[data-map-title]").forEach((a) => a.addEventListener("click", (e) => { if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || !viewer.showModal) return; e.preventDefault(); look(root.classList.contains("dark") ? a.dataset.night : a.getAttribute("href"), a.dataset.mapTitle, $("img", a).alt, false); }));
  $$("[data-page]").forEach((b) => b.addEventListener("click", () => look(b.dataset.page, b.dataset.pageTitle, b.dataset.pageTitle, true)));
  $("#close-mindmap").addEventListener("click", () => viewer.close());
  viewer.addEventListener("click", (e) => { if (e.target === viewer) viewer.close(); });
  viewer.addEventListener("close", uncover);
}

/* ---- the three steps: they are always there, and they move a little while they are in view ---- */
if (!calm && "IntersectionObserver" in window) {
  const view = new IntersectionObserver((list) => list.forEach((e) => {
    if (e.isIntersecting === e.target.classList.contains("run")) return;
    e.target.classList.toggle("run", e.isIntersecting);
    if (!e.isIntersecting || !e.target.classList.contains("at-guess")) return;
    const way = $(".way", e.target), dot = $(".walker", e.target), start = performance.now(); if (!way.getPointAtLength) return;
    const end = dot.dataset, all = way.getTotalLength();
    const go = (now) => {
      const p = Math.min(1, (now - start) / 3200), at = way.getPointAtLength(all * p * p), on = p < 1 && e.target.classList.contains("run");
      dot.setAttribute("cx", on ? at.x : end.x); dot.setAttribute("cy", on ? at.y : end.y);
      way.style.strokeDasharray = on ? `${p * p} 2` : ""; if (on) requestAnimationFrame(go);
    };
    requestAnimationFrame(go);
  }), { threshold: .3 });
  $$(".steps .step").forEach((s) => view.observe(s));
}

/* ---- slides: they load only after a press ---- */
let last = null;
function into(el) { if (el.getBoundingClientRect().top < header.offsetHeight + 54) (el.closest(".bit") || el).scrollIntoView({ behavior: calm ? "auto" : "smooth" }); }   // its top must not stay behind the menu
function start(stage, big) {
  if (!$("iframe", stage)) {
    const f = document.createElement("iframe"); f.src = stage.dataset.deck; f.title = stage.dataset.name; f.allow = "fullscreen"; f.allowFullscreen = true;
    stage.classList.add("wait");
    f.addEventListener("load", () => {
      stage.classList.remove("wait"); f.focus({ preventScroll: true });
      try { f.contentWindow.addEventListener("keydown", (e) => { if (e.key === "Escape" && stage.classList.contains("big")) { e.preventDefault(); e.stopImmediatePropagation(); shut(); } }, true); } catch (e) {}      // Escape works also while the slides hold the keyboard
    }); stage.append(f); $(".face", stage).hidden = true;
  }
  if (big) { last = document.activeElement; stage.classList.add("big"); root.classList.add("full"); document.body.style.overflow = "hidden"; if ($(".wait", stage.parentElement)) $(".bar button", stage).focus(); else $("iframe", stage).focus(); cover("slides", shut); } else into(stage);
}
function shut() { const s = $(".stage.big"); if (!s) return; s.classList.remove("big"); root.classList.remove("full"); document.body.style.overflow = ""; if (last) last.focus({ preventScroll: true }); uncover(); }
$$(".stage").forEach((stage) => {
  $(".face .button", stage).addEventListener("click", () => start(stage, innerWidth < 760));
  $(".bar button", stage).addEventListener("click", shut);
  $(`[data-big="${stage.id}"]`).addEventListener("click", () => start(stage, true));
});
addEventListener("keydown", (e) => { if (e.key === "Escape") { shut(); hide(); } });

/* ---- the interactive book: graphs that wake up, words that explain themselves ---- */
$$("figure[data-live]").forEach((fig) => $(".wake button", fig).addEventListener("click", () => {
  const f = document.createElement("iframe"); f.src = `live/${fig.dataset.live}.html`; f.title = $("figcaption", fig).textContent.slice(0, 90); f.dataset.graph = fig.dataset.live;
  fig.classList.add("wait"); f.addEventListener("load", () => fig.classList.remove("wait"));
  if (fig.classList.contains("live")) $(".wake", fig).replaceWith(f); else { $("img", fig).replaceWith(f); $(".wake button", fig).remove(); }
  f.focus({ preventScroll: true }); into(fig);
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
$("#print").addEventListener("click", () => print());
let size = 1; const text = $(".text");
$$("[data-size]").forEach((b) => b.addEventListener("click", () => { size = Math.min(1.3, Math.max(.85, size + +b.dataset.size)); text.style.setProperty("--size", size); }));
$$(".copy").forEach((b) => b.addEventListener("click", () => {
  const words = $("code", b.parentElement).textContent;
  inClipboard(words).then(() => { b.textContent = "Copied"; }, () => { b.textContent = "Select and copy"; const r = document.createRange(); r.selectNodeContents($("code", b.parentElement)); getSelection().removeAllRanges(); getSelection().addRange(r); });
  setTimeout(() => { b.textContent = "Copy"; }, 2500);
}));
$$(".contents a").forEach((a) => a.addEventListener("click", () => { a.closest("details").open = false; }));
const heads = $$(".text h2"), marks = $$(".toc a");
const watch = new IntersectionObserver((list) => list.forEach((x) => { if (x.isIntersecting) marks.forEach((a) => a.classList.toggle("on", a.getAttribute("href") === "#" + x.target.id)); }), { rootMargin: "-15% 0px -70% 0px" });
heads.forEach((h) => watch.observe(h));
}
