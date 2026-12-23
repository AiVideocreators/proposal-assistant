const $ = (id) => document.getElementById(id);
const h = (t, p = {}, ...k) => {
  const e = document.createElement(t);
  for (const [a, v] of Object.entries(p)) a === "class" ? (e.className = v) : a.startsWith("on") ? (e[a] = v) : e.setAttribute(a, v);
  e.append(...k.filter((x) => x != null && x !== false)); return e;
};
const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
let me = null, items = [], filter = "all", mode = "signup";

const SAMPLE = `Shopify store speed and conversion fix

We run a small skincare brand on Shopify (about 40 products). Our store is slow on mobile and customers drop off at checkout. We need an experienced Shopify developer to speed up the site and improve the product page layout.

What we need:
- Speed audit and fixes (images, apps, theme code)
- Redesign of the product page to be clearer and more trustworthy
- Set up abandoned cart emails in Klaviyo

Budget: $400 fixed price. Timeline: 2 weeks.

Please answer in your proposal:
1. Which Shopify stores have you improved before?
2. How would you approach the speed audit?`;

// ---------- helpers ----------
function toast(text, err) { const t = $("toast"); t.textContent = text; t.className = "show" + (err ? " err" : ""); clearTimeout(toast.id); toast.id = setTimeout(() => (t.className = ""), 2800); }
function msg(el, text, err) { el.textContent = text; el.className = "status" + (err ? " error" : ""); }
async function api(path, method = "GET", body) {
  try {
    const r = await fetch("/api/" + path, { method, headers: method === "GET" ? {} : { "Content-Type": "application/json" }, body: method === "GET" ? undefined : JSON.stringify(body || {}) });
    return { ok: r.ok, status: r.status, data: await r.json().catch(() => ({})) };
  } catch { return { ok: false, status: 0, data: { error: "No connection. Check your internet and try again." } }; }
}
async function copy(text, btn, label) {
  try { await navigator.clipboard.writeText(text); toast("Copied"); } catch { toast("Could not copy. Select the text and copy it.", true); }
}
const fitClass = (n) => (n >= 7 ? "good" : n >= 5 ? "mid" : "bad");
const verdictOf = (n) => (n >= 7 ? "Apply" : n >= 5 ? "Maybe" : "Skip");
const words = (s) => (s.trim() ? s.trim().split(/\s+/).length : 0);
function gauge(n) {
  n = Math.min(10, Math.max(0, Number(n) || 0)); const L = 157.08;
  return `<svg viewBox="0 0 120 70" class="gauge ${fitClass(n)}" role="img" aria-label="Fit score ${n} out of 10"><path class="g-bg" d="M10 60A50 50 0 0 1 110 60"/><path class="g-fg" d="M10 60A50 50 0 0 1 110 60" style="stroke-dasharray:${(L * n / 10).toFixed(1)} ${L}"/><text x="60" y="50" text-anchor="middle" class="g-n">${n}</text><text x="60" y="66" text-anchor="middle" class="g-s">out of 10</text></svg>`;
}
$("demoGauge").innerHTML = gauge(8);

// ---------- navigation ----------
function show(name) {
  document.querySelectorAll(".view").forEach((v) => (v.hidden = v.id !== name));
  document.querySelectorAll(".tab").forEach((t) => t.classList.toggle("active", t.dataset.view === name));
  if (name === "tracker") loadTracker();
  window.scrollTo({ top: 0, behavior: "auto" });
}
document.querySelectorAll("[data-view]").forEach((b) => (b.onclick = () => show(b.dataset.view)));
document.querySelectorAll("[data-go]").forEach((b) => (b.onclick = () => show(b.dataset.go)));

// ---------- account ----------
function strength(p) {
  const s = (p.name ? 10 : 0) + (p.services ? 30 : 0) + (p.work ? 30 : 0) + (p.tone ? 10 : 0) + (p.samples ? 20 : 0);
  $("strength").style.width = s + "%"; $("strengthTxt").textContent = s + "% complete";
}
async function loadMe() {
  const r = await api("me");
  if (!r.ok) { me = null; $("nav").hidden = $("plan").hidden = true; show("auth"); return false; }
  me = r.data; $("nav").hidden = $("plan").hidden = false;
  const pl = $("plan");
  pl.className = "pill" + (me.paid ? " pro" : me.free_left === 0 ? " out" : me.free_left === 1 ? " low" : "");
  pl.textContent = me.paid ? "Pro" : me.free_left === 0 ? "Upgrade to continue" : `${me.free_left} free ${me.free_left === 1 ? "proposal" : "proposals"} left`;
  const p = me.profile || {};
  $("pName").value = p.name ?? ""; $("pBiz").value = p.biz ?? ""; $("pSite").value = p.site ?? ""; $("pServices").value = p.services ?? "";
  $("pWork").value = p.work ?? ""; $("pTone").value = p.tone ?? ""; $("pSamples").value = p.samples ?? "";
  strength(p); $("nudge").hidden = !!p.services; $("acctLine").textContent = "Signed in as " + me.email;
  return true;
}
$("plan").onclick = () => openPaywall(me && !me.paid && me.free_left === 0);

function setMode(m) {
  mode = m; const up = m === "signup";
  $("authTitle").textContent = up ? "Create your free account" : "Welcome back";
  $("authSub").textContent = up ? "5 free proposals. No card needed." : "Log in to continue.";
  $("authBtn").textContent = up ? "Create free account" : "Log in";
  $("switchText").textContent = up ? "Already have an account?" : "New here?";
  $("switchBtn").textContent = up ? "Log in" : "Create free account";
  $("pw").autocomplete = up ? "new-password" : "current-password"; msg($("authMsg"), "");
}
$("switchBtn").onclick = () => setMode(mode === "signup" ? "login" : "signup");
$("showPw").onchange = (e) => ($("pw").type = e.target.checked ? "text" : "password");
$("authForm").onsubmit = async (e) => {
  e.preventDefault(); $("authBtn").disabled = true; msg($("authMsg"), "One moment...");
  const r = await api(mode, "POST", { email: $("email").value, password: $("pw").value });
  $("authBtn").disabled = false;
  if (!r.ok) return msg($("authMsg"), r.data.error || "Something went wrong.", true);
  msg($("authMsg"), ""); $("pw").value = "";
  if (await loadMe()) show(me.profile.services ? "workspace" : "profile");
};
$("logout").onclick = async () => { await api("logout", "POST"); items = []; $("result").hidden = true; $("empty").hidden = false; await loadMe(); };
$("saveProfile").onclick = async () => {
  const body = { name: $("pName").value, biz: $("pBiz").value, site: $("pSite").value, services: $("pServices").value, work: $("pWork").value, tone: $("pTone").value, samples: $("pSamples").value };
  const r = await api("profile", "PUT", body);
  if (!r.ok) return msg($("saved"), r.data.error || "Could not save.", true);
  msg($("saved"), ""); toast("Profile saved"); await loadMe(); show("workspace");
};

// ---------- write ----------
$("sample").onclick = () => { $("job").value = SAMPLE; $("job").focus(); };
$("job").addEventListener("keydown", (e) => { if ((e.ctrlKey || e.metaKey) && e.key === "Enter") $("go").click(); });
const STEPS = ["Reading the job post...", "Checking for warning signs...", "Matching it to your skills...", "Writing your proposal..."];

function listOf(arr, empty) {
  return arr.length ? h("ul", { class: "plain" }, ...arr.map((t) => h("li", {}, t))) : h("p", { class: "muted" }, empty);
}
function renderResult(d) {
  const box = $("result"); box.replaceChildren();
  const lead = d.flags.find((f) => f.level === "high");
  const ta = h("textarea", { rows: "12", "aria-label": "Proposal" }); ta.value = d.proposal;
  const wc = h("span", {}, words(d.proposal) + " words");
  let saved = d.proposal;
  ta.oninput = () => (wc.textContent = words(ta.value) + " words");
  ta.onblur = async () => { if (ta.value !== saved) { const r = await api("proposals/" + d.id, "PATCH", { proposal: ta.value }); if (r.ok) { saved = ta.value; toast("Edits saved"); } } };
  const sent = h("button", { class: "btn", onclick: async () => { const r = await api("proposals/" + d.id, "PATCH", { status: "sent" }); if (r.ok) { sent.textContent = "Marked as sent"; sent.disabled = true; toast("We will remind you to follow up in 3 days"); } } }, "I sent this");
  const panels = {
    proposal: h("div", {}, ta, h("div", { class: "wc" }, wc, h("span", {}, "Edit freely. Changes save automatically.")),
      h("div", { class: "btns" }, h("button", { class: "btn btn-primary", onclick: () => copy(ta.value) }, "Copy proposal"), sent)),
    warnings: h("div", {}, ...(d.flags.length ? d.flags.map((f) => h("div", { class: "alert " + f.level }, f.text)) : [h("p", { class: "muted" }, "No warning signs found. That is a good sign.")])),
    answers: h("div", {}, ...(d.answers.length ? d.answers.map((a) => h("div", { class: "qa" }, h("p", { class: "q" }, a.question), h("p", {}, a.answer), h("button", { class: "link", onclick: () => copy(a.answer) }, "Copy answer"))) : [h("p", { class: "muted" }, "This post has no screening questions.")])),
    ask: h("div", {}, h("h3", {}, "Questions worth asking"), listOf(d.questions, "None suggested."), h("h3", {}, "What the client needs"), h("p", {}, d.need))
  };
  const tabs = [["proposal", "Proposal"], ["warnings", "Warnings", d.flags.length], ["answers", "Answers", d.answers.length], ["ask", "Ask the client"]];
  const seg = h("div", { class: "seg", role: "tablist" });
  const pick = (k) => { seg.querySelectorAll("button").forEach((b) => b.setAttribute("aria-selected", b.dataset.k === k)); Object.entries(panels).forEach(([n, el]) => (el.hidden = n !== k)); };
  tabs.forEach(([k, l, c]) => seg.append(h("button", { role: "tab", "data-k": k, onclick: () => pick(k) }, l, c ? h("small", {}, String(c)) : null)));
  const gw = h("div", { class: "gwrap" }); gw.innerHTML = gauge(d.fit);
  box.append(
    h("div", { class: "score-head" }, gw, h("div", { class: "verdict" }, h("span", { class: "tag " + fitClass(d.fit) }, verdictOf(d.fit)), h("p", {}, d.verdict))),
    lead ? h("div", { class: "alert high", style: "margin:14px 0 0" }, h("strong", {}, "Warning: "), lead.text) : null,
    seg, ...Object.values(panels));
  pick("proposal");
}
$("go").onclick = async () => {
  if ($("job").value.trim().length < 40) return msg($("status"), "Paste the full job post first.", true);
  $("go").disabled = true; msg($("status"), "");
  $("empty").hidden = $("result").hidden = true; $("loading").hidden = false;
  let i = 0; $("loadMsg").textContent = STEPS[0]; const tick = setInterval(() => ($("loadMsg").textContent = STEPS[++i % STEPS.length]), 2500);
  if (matchMedia("(max-width:860px)").matches) $("out").scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
  const r = await api("generate", "POST", { job: $("job").value, length: $("length").value, angle: $("angle").value });
  clearInterval(tick); $("loading").hidden = true; $("go").disabled = false;
  if (r.status === 401) return loadMe();
  if (r.status === 402) { $("empty").hidden = false; return openPaywall(true); }
  if (!r.ok) { $("empty").hidden = false; return msg($("status"), r.data.error || "Something went wrong. Try again.", true); }
  renderResult(r.data); $("result").hidden = false; loadMe();
};

// ---------- tracker ----------
const LABELS = { draft: "Draft", sent: "Sent", replied: "Got a reply", won: "Won", lost: "Lost" };
const isDue = (p) => p.status === "sent" && p.follow_up_at && p.follow_up_at < Date.now();
async function loadTracker() {
  const r = await api("proposals"); if (!r.ok) return;
  items = r.data; drawTracker();
}
function drawTracker() {
  const sent = items.filter((p) => p.status !== "draft").length, replies = items.filter((p) => p.status === "replied" || p.status === "won").length;
  const due = items.filter(isDue).length;
  $("due").hidden = !due; $("due").textContent = due;
  $("stats").replaceChildren(...[["Sent", sent], ["Replies", replies], ["Reply rate", sent ? Math.round((replies / sent) * 100) + "%" : "-"], ["Won", items.filter((p) => p.status === "won").length]]
    .map(([l, v]) => h("div", { class: "stat" }, h("strong", {}, String(v)), h("span", {}, l))));
  const chips = [["all", "All " + items.length], ["due", "Follow up " + due], ...Object.entries(LABELS).map(([k, l]) => [k, l])];
  $("chips").replaceChildren(...chips.map(([k, l]) => h("button", { class: "chip", "aria-pressed": String(filter === k), onclick: () => { filter = k; drawTracker(); } }, l)));
  const shown = items.filter((p) => filter === "all" || (filter === "due" ? isDue(p) : p.status === filter));
  $("list").replaceChildren(...(shown.length ? shown.map(card) : [h("div", { class: "card emptyline" }, h("p", { class: "muted" }, items.length ? "Nothing here yet." : "Your proposals will appear here. Write your first one."), items.length ? null : h("button", { class: "btn btn-primary", onclick: () => show("workspace") }, "Write a proposal"))]));
}
function card(p) {
  const sel = h("select", { class: "st", "aria-label": "Status" }, ...Object.entries(LABELS).map(([v, l]) => h("option", { value: v }, l)));
  sel.value = p.status; sel.onclick = (e) => e.stopPropagation();
  sel.onchange = async () => { const r = await api("proposals/" + p.id, "PATCH", { status: sel.value }); if (r.ok) { toast("Status updated"); loadTracker(); } };
  const when = new Date(p.created_at).toLocaleDateString(undefined, { day: "numeric", month: "short" });
  const fu = isDue(p) ? h("span", { class: "badge warn" }, "Follow up now") : p.status === "sent" && p.follow_up_at ? h("span", { class: "badge" }, "Follow up " + new Date(p.follow_up_at).toLocaleDateString(undefined, { day: "numeric", month: "short" })) : null;
  const ta = h("textarea", { rows: "9", "aria-label": "Proposal" }); ta.value = p.proposal; let saved = p.proposal;
  ta.onblur = async () => { if (ta.value !== saved) { const r = await api("proposals/" + p.id, "PATCH", { proposal: ta.value }); if (r.ok) { saved = ta.value; toast("Edits saved"); } } };
  const note = `Hi! I wanted to follow up on my proposal for "${p.title}". I would be glad to answer any questions or jump on a quick call whenever suits you.${me?.profile?.name ? "\n\nThanks,\n" + me.profile.name : ""}`;
  return h("details", { class: "item" },
    h("summary", {}, h("span", { class: "t" }, p.title), h("span", { class: "fit " + fitClass(p.fit) }, p.fit + "/10"),
      h("span", { class: "sub" }, when, fu, sel)),
    h("div", { class: "body" }, p.verdict ? h("p", { class: "muted" }, p.verdict) : null, ta,
      h("div", { class: "btns" }, h("button", { class: "btn", onclick: () => copy(ta.value) }, "Copy proposal"),
        p.status === "sent" ? h("button", { class: "btn", onclick: () => copy(note) }, "Copy follow-up message") : null,
        h("button", { class: "btn", onclick: async () => { if (window.confirm('Delete "' + p.title + '"?')) { await api("proposals/" + p.id, "DELETE"); toast("Deleted"); loadTracker(); } } }, "Delete")),
      p.flags.length ? h("h3", {}, "Warning signs") : null, ...p.flags.map((f) => h("div", { class: "alert " + f.level }, f.text)),
      p.answers.length ? h("h3", {}, "Screening answers") : null, ...p.answers.map((a) => h("div", { class: "qa" }, h("p", { class: "q" }, a.question), h("p", {}, a.answer)))));
}

// ---------- billing ----------
function openPaywall(outOfFree) {
  $("pwTitle").textContent = outOfFree ? "You have used your 5 free proposals" : "Upgrade to Pro";
  $("pwPrice").textContent = me.price; msg($("payMsg"), ""); $("paywall").showModal();
}
$("closePay").onclick = () => $("paywall").close();
$("pay").onclick = async () => {
  $("pay").disabled = true; msg($("payMsg"), "Opening Paystack...");
  const r = await api("billing/checkout", "POST"); $("pay").disabled = false;
  if (r.ok && r.data.url) location.href = r.data.url; else msg($("payMsg"), r.data.error || "Could not start payment.", true);
};
async function checkReturn() {
  const q = new URLSearchParams(location.search), ref = q.get("reference") || q.get("trxref");
  if (!ref) return;
  history.replaceState({}, "", "/");
  await api("billing/verify?reference=" + encodeURIComponent(ref)); await loadMe(); show("workspace");
  me?.paid ? toast("Payment confirmed. Pro is active.") : toast("We could not confirm that payment yet. Refresh in a minute.", true);
}

setMode("signup");
(async () => { if (await loadMe()) { show("workspace"); checkReturn(); } else show("auth"); })();
