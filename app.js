const STATUS_LABELS = { todo: "To do", in_progress: "In progress", client_review: "Client review", blocked: "Blocked", done: "Done" };
const MONTHS = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
const PRIORITY_RANK = { urgent: 0, high: 1, normal: 2, low: 3 };
const GROUP_LIMIT = 15;

const CARDS = [
  { key: "late",    label: "Late",          test: f => f.late },
  { key: "blocked", label: "Blocked",       test: f => f.blocked },
  { key: "today",   label: "Due today",     test: f => f.dueToday },
  { key: "review",  label: "Client review", test: f => f.review },
];
// Each item lands in the FIRST matching group.
const GROUPS = [
  { key: "blocked",  label: "Blocked",           test: f => f.blocked },
  { key: "late",     label: "Late",              test: f => f.late },
  { key: "today",    label: "Due today",         test: f => f.dueToday },
  { key: "review",   label: "Waiting on client", test: f => f.review },
  { key: "upcoming", label: "Coming up",         test: f => !f.done },
  { key: "done",     label: "Done",              test: f => f.done },
];

let ITEMS = [], TODAY = "";
let activeCard = null, activeClient = null, activeOwner = "", query = "";
let PEOPLE = {};
const expanded = new Set();

const esc = t => String(t).replace(/[&<>"']/g, c => ({ "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;" })[c]);
const dayNum = iso => Date.parse(iso + "T00:00:00Z") / 864e5;
const fmt = iso => { const [, m, d] = iso.split("-").map(Number); return `${MONTHS[m - 1]} ${d}`; };

function flagsFor(i) {
  const done = i.status === "done";
  const diff = dayNum(i.due) - dayNum(TODAY);
  return { done, diff, late: !done && diff < 0, dueToday: !done && diff === 0,
           blocked: i.status === "blocked", review: i.status === "client_review" };
}

function dueLabel(i) {
  const f = i.f;
  if (f.late) return `${-f.diff}d late`;
  if (f.dueToday) return "Today";
  if (f.diff === 1 && !f.done) return "Tomorrow";
  return fmt(i.due);
}

function rowHtml(i) {
  const f = i.f;
  const cls = ["row", f.late && "is-late", f.blocked && "is-blocked", f.done && "is-done"].filter(Boolean).join(" ");
  const owners = i.owners.map(o => `<abbr title="${esc(PEOPLE[o] || o)}">${esc(o)}</abbr>`).join(" · ");
  return `
  <details class="${cls}">
    <summary>
      <div class="row-main">
        <span class="row-title">${esc(i.title)}</span>
        <span class="row-sub">${esc(i.client)} · ${esc(i.brand)}</span>
      </div>
      <span class="status s-${i.status}">${STATUS_LABELS[i.status]}</span>
      <span class="owners">${owners}</span>
      <span class="due ${f.late ? "is-late" : f.dueToday ? "is-today" : ""}">${dueLabel(i)}</span>
    </summary>
    <dl class="details">
      <div><dt>ID</dt><dd>${esc(i.id)}</dd></div>
      <div><dt>Type</dt><dd>${esc(i.type)}</dd></div>
      <div><dt>Priority</dt><dd>${esc(i.priority)}</dd></div>
      <div><dt>Due</dt><dd>${fmt(i.due)}</dd></div>
    </dl>
  </details>`;
}

function render() {
  const base = ITEMS.filter(i =>
    (!activeClient || i.client === activeClient) &&
    (!activeOwner || i.owners.includes(activeOwner)) &&
    (!query || `${i.title} ${i.id} ${i.brand} ${i.owners.join(" ")}`.toLowerCase().includes(query)));

  // summary cards
  document.getElementById("summary").innerHTML = CARDS.map(c => {
    const n = base.filter(i => c.test(i.f)).length;
    return `<button class="card c-${c.key} ${activeCard === c.key ? "is-active" : ""}" data-card="${c.key}">
      <span class="card-n">${n}</span><span class="card-l">${c.label}</span></button>`;
  }).join("");

  // client chips
  const clients = [...new Set(ITEMS.map(i => i.client))];
  document.getElementById("chips").innerHTML = clients.length
    ? ["All", ...clients].map(c => {
        const on = c === "All" ? !activeClient : activeClient === c;
        return `<button class="chip ${on ? "is-active" : ""}" data-client="${c === "All" ? "" : esc(c)}">${esc(c)}</button>`;
      }).join("")
    : "";

  // list
  const card = CARDS.find(c => c.key === activeCard);
  const shown = card ? base.filter(i => card.test(i.f)) : base;
  const sorted = [...shown].sort((a, b) =>
    a.due.localeCompare(b.due) || PRIORITY_RANK[a.priority] - PRIORITY_RANK[b.priority]);

  const buckets = Object.fromEntries(GROUPS.map(g => [g.key, []]));
  sorted.forEach(i => buckets[GROUPS.find(g => g.test(i.f)).key].push(i));

  let html = GROUPS.filter(g => buckets[g.key].length).map(g => {
    const all = buckets[g.key];
    const open = expanded.has(g.key);
    const rows = (open ? all : all.slice(0, GROUP_LIMIT)).map(rowHtml).join("");
    const more = !open && all.length > GROUP_LIMIT
      ? `<button class="more" data-more="${g.key}">Show ${all.length - GROUP_LIMIT} more</button>` : "";
    return g.key === "done"
      ? `<details class="group g-done"><summary class="group-head">${g.label} <span>${all.length}</span></summary>${rows}${more}</details>`
      : `<section class="group g-${g.key}"><h2 class="group-head">${g.label} <span>${all.length}</span></h2>${rows}${more}</section>`;
  }).join("");

  if (!html) {
    html = ITEMS.length === 0
      ? `<div class="empty"><strong>No work yet</strong><p>New jobs will appear here, grouped by what needs attention first.</p></div>`
      : `<div class="empty"><strong>Nothing matches</strong><p>Try a different search or filter.</p><button class="chip" data-clear>Clear filters</button></div>`;
  }
  document.getElementById("list").innerHTML = html;

  document.getElementById("subtitle").textContent = ITEMS.length
    ? `${ITEMS.length} items across ${clients.length} clients · today is ${fmt(TODAY)}`
    : "0 items";
}

// ---------- events ----------
document.addEventListener("click", e => {
  let el;
  if ((el = e.target.closest("[data-card]")))   { activeCard = activeCard === el.dataset.card ? null : el.dataset.card; return render(); }
  if ((el = e.target.closest("[data-client]"))) { activeClient = el.dataset.client || null; return render(); }
  if ((el = e.target.closest("[data-more]")))   { expanded.add(el.dataset.more); return render(); }
  if (e.target.closest("[data-clear]")) {
    activeCard = activeClient = null; activeOwner = ""; query = "";
    document.getElementById("search").value = "";
    document.getElementById("owner").value = "";
    return render();
  }
});

document.getElementById("search").addEventListener("input", e => {
  query = e.target.value.trim().toLowerCase();
  render();
});

document.getElementById("owner").addEventListener("change", e => {
  activeOwner = e.target.value;
  render();
});

const themeBtn = document.getElementById("theme");
const syncTheme = () =>
  themeBtn.setAttribute("aria-checked", document.documentElement.dataset.theme === "dark");
themeBtn.addEventListener("click", () => {
  const next = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
  document.documentElement.dataset.theme = next;
  localStorage.setItem("theme", next);
  syncTheme();
});
syncTheme();

// ---------- boot ----------
(async function main() {
  const { today, items } = await (await fetch("data/work-items.json")).json();
  TODAY = today;

  const ppl = await (await fetch("data/people-and-clients.json")).json();
  PEOPLE = Object.fromEntries(ppl.people.map(p => [p.initials, p.name]));
  document.getElementById("owner").innerHTML =
    `<option value="">Everyone</option>` +
    ppl.people.map(p => `<option value="${esc(p.initials)}">${esc(p.name)} · ${esc(p.role)}</option>`).join("");

  const state = new URLSearchParams(location.search).get("state");
  let data = items;
  if (state === "empty") data = [];
  if (state === "overload")
    data = Array.from({ length: 5 }, (_, n) => items.map(i => ({ ...i, id: n ? `${i.id}-${n + 1}` : i.id }))).flat();
  ITEMS = data.map(i => ({ ...i, f: flagsFor(i) }));

  const names = [...new Set(items.map(i => i.client))];
  document.getElementById("client-links").innerHTML =
    names.map(c => `<a class="nav-link" href="#">${esc(c)}</a>`).join("");
  render();
})();