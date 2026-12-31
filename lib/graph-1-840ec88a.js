/* Runs inside the frame of a graph, before the program of the library. */
(function () {
  const $ = (q) => document.querySelector(q), $$ = (q) => [...document.querySelectorAll(q)];
  // the picture on the left, and what students read and move on the right
  const left = document.createElement("div"), right = document.createElement("div");
  left.id = "left"; right.id = "right";
  for (const id of ["legend", "chart"]) if ($("#" + id)) left.appendChild($("#" + id));
  for (const id of ["story", "tell", "scales", "sliders", "equations", "reset"]) if ($("#" + id)) right.appendChild($("#" + id));
  document.body.prepend(left, right);
  // in class, the words beside the graph are short: at most 200 letters, and no question, because the slide has its own
  if ((window.parent.DECK || {}).version === "class" && $("#story")) {
    const story = $("#story"), cut = (t) => {
      let out = "";
      for (const s of t.split(/(?<=[.?!])\s+(?=[A-Z0-9−])/)) { if (out && (/\?$/.test(s) || (out + s).length > 200)) break; out += (out ? " " : "") + s; }
      return out;
    };
    new MutationObserver(() => { const now = story.textContent, short = cut(now); if (short !== now) story.textContent = short; }).observe(story, { childList: true, characterData: true, subtree: true });
  }
  const row = (name) => $$("#sliders .row").find((r) => r.querySelector("label b") && r.querySelector("label b").textContent === name);
  const fire = (e, what) => e.dispatchEvent(new Event(what, { bubbles: true }));
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  async function one(c) {
    const [name, value] = c.split("=").map((x) => x.trim());
    if (c === "reset") { const b = $("#reset"); if (b && !b.disabled) b.click(); return wait(60); }
    if (c === "play") { const b = $(".row.clock button"); if (b && !/Stop/.test(b.textContent)) b.click(); return; }
    if (name === "press") { const b = $$("button").find((x) => x.offsetParent && x.textContent.trim().startsWith(value)); if (b) b.click(); else console.error("deck: no button " + value); return wait(60); }
    if (name === "year") { const r = $(".row.clock input[type=range]"); r.value = value; fire(r, "input"); return wait(60); }
    if (name === "tick") { const t = document.getElementById("s-" + value); if (t && !t.checked) t.click(); else if (!t) console.error("deck: no switch " + value); return wait(60); }
    if (name === "place") { const x = $(".row.place select"); x.value = [...x.options].find((o) => o.textContent.trim() === value).value; fire(x, "change"); return wait(60); }
    const box = row(name) && row(name).querySelector("input.box");
    if (!box) { console.error("deck: no slider " + name); return; }
    box.value = value; fire(box, "change"); return wait(60);
  }
  let line = Promise.resolve();
  window.deck = { act: (list) => (line = line.then(async () => { for (const c of list) await one(c); })) };
  // the keys of the clicker still turn the slides after a click into the graph
  document.addEventListener("keydown", (e) => {
    const typing = e.target.matches("input.box, select"), nav = window.parent.deckNav;
    if (!nav) return;
    if (e.key === "PageDown") { e.preventDefault(); nav.next(); }
    else if (e.key === "PageUp") { e.preventDefault(); nav.prev(); }
    else if (!typing && !e.target.matches("input[type=range], button, summary")) { nav.key(e); if (/^(Arrow| )/.test(e.key)) e.preventDefault(); }
  });
  document.addEventListener("pointerup", (e) => { if (e.target.matches("input[type=range], button")) setTimeout(() => e.target.blur(), 0); });
})();
