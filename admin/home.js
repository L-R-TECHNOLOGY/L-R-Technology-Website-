/* Admin layout: Dashboard home page, grouped menu with plain-language hints, and a "where am I" line.
   Loaded after index.html, crm.js and send.js; it replaces side() and wraps render(). */
(function () {
Object.assign(ICO, {
  pin: "M12 21s7-6 7-12a7 7 0 1 0-14 0c0 6 7 12 7 12zM12 11a2 2 0 1 0 0-4 2 2 0 0 0 0 4z",
  home: "M3 11l9-7 9 7M5 9.5V20h5v-6h4v6h5V9.5",
  money: "M3 6h18v12H3zM12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6zM6 9v.01M18 15v.01",
  bell: "M6 16V11a6 6 0 1 1 12 0v5l2 2H4zM10 20a2 2 0 0 0 4 0",
  menu: "M4 6h16M4 12h16M4 18h16",
  check: "M5 12l5 5 9-10",
  arrow: "M5 12h14M13 6l6 6-6 6",
  globe: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18",
  image: "M4 5h16v14H4zM4 16l5-5 4 4 3-3 4 4M15 9.5a1.5 1.5 0 1 0 0-.01",
  cal: "M4 6h16v14H4zM4 10h16M8 3v5M16 3v5",
  sun: "M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4",
  moon: "M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z",
});

/* Menu: [key, icon, label, hint] grouped by what the work is about. */
const sch = (k) => [k, SCH[k].icon, SCH[k].label, SCH[k].desc];
const app = (k) => [k, APPS[k].icon, APPS[k].label, APPS[k].desc];
const MENU = [
  { g: "", items: [["home", "home", "Dashboard", "Today's summary: new leads, money due and what needs your attention."]] },
  { g: "Sales & customers", d: "Leads, messages, quotations, invoices and money received.", items: [
    ["crm", "users", "Customers & leads", "Every lead and customer in one place: pipeline, follow-ups, notes and WhatsApp / SMS history. Website, Facebook, Instagram and WhatsApp leads arrive here."],
    ["crminbox", "inbox", "Inbox", "New WhatsApp messages and website enquiries waiting for a reply."],
    ["quotes", "clipboard", "Quotations", "Create quotations, preview them and email them to the customer with a QR code."],
    ["invoices", "card", "Invoices", "GST invoices with a UPI payment QR and an online copy the customer can open."],
    ["payments", "money", "Payments received", "Online payments (Razorpay) and payments recorded against invoices."],
  ] },
  { g: "Applications", d: "People who contacted you or applied through the website.", items: [app("contact"), app("internship"), app("job")] },
  { g: "Certificates", d: "Internship and work experience certificates.", items: [
    ["certs", "award", "Certificates", "Create Internship and Experience certificates, preview them and email them. Anyone can verify them on the website."],
    ["certset", "award", "Certificate signature", "The signature, name and title printed on every certificate."],
  ] },
  { g: "Website content", d: "What visitors see on the website. Changes go live when you click Save and publish.", items: ["team", "vac", "logos", "products", "clients", "elphotos", "impact", "offices"].map(sch) },
  { g: "Settings", d: "Connections and company details. Set these up once.", items: [
    ["msgset", "gear", "WhatsApp, SMS & ads", "Connect WhatsApp Business, your SMS provider and Facebook / Instagram lead ads."],
    ["billset", "building", "Billing settings", "Company details, GSTIN, bank and UPI, price list, and the email account used to send documents."],
    ["paygw", "lock", "Payment gateway", "Razorpay keys for taking online payments on the website."],
    ["brand", "image", "Company logo", "Upload your logo. It replaces the logo on the website, quotations, invoices, certificates, Pay Now and this admin."],
    ["staff", "users", "Staff & roles", "Give staff their own login and choose which sections each person can open."],
    ["settings", "lock", "Change password", "Change your own login password."],
  ] },
];
const FIND = {};
MENU.forEach((m) => m.items.forEach((it) => (FIND[it[0]] = { g: m.g, it })));

function count(k) {
  const nw = (n, cls) => (n ? ` <b class="nw"${cls || ""}>${n}</b>` : "");
  if (k === "crm") { const due = (CRM || []).filter(dueOf).length; return (CRM ? CRM.length : "") + (due ? ` <b class="nw" style="background:#f59e0b;color:#3a2600">${due} due</b>` : ""); }
  if (k === "crminbox") { const u = window.unreadAll ? unreadAll() : 0; return u ? `<b class="nw">${u} new</b>` : ""; }
  if (k === "msgset") return CMSG ? ((CMSG.wa.enabled ? "WA " : "") + (CMSG.sms.enabled ? "SMS " : "") + (CMSG.meta && CMSG.meta.enabled ? "Ads" : "")).trim() || "Off" : "";
  if (APPS[k]) { const n = AP[k] ? AP[k].filter((x) => x.status == "New").length : 0; return (AP[k] ? AP[k].length : "…") + nw(n ? n + " new" : 0); }
  if (SCH[k]) return DATA[k].length + (dirty(k) ? " •" : "");
  if (k === "quotes") return DOCS ? DOCS.filter((x) => x.type == "quotation").length : "";
  if (k === "invoices") { if (!DOCS) return ""; const inv = DOCS.filter((x) => x.type == "invoice"), un = inv.filter((x) => ["Unpaid", "Partially paid"].includes(x.status)).length; return inv.length + (un ? ` <b class="nw" style="background:#f59e0b;color:#3a2600">${un} unpaid</b>` : ""); }
  if (k === "payments") return PAYS ? PAYS.filter((x) => x.status == "Paid").length : "";
  return "";
}

/* Sidebar: each group is a dropdown. The group with the open page is always expanded; others remember their state. */
const SGK = "lrt-sg";
let SGO = (() => { try { return JSON.parse(localStorage.getItem(SGK)) || {}; } catch { return {}; } })();
window.side = function () {
  const see = typeof canSee === "function" ? canSee : () => true;
  const btn = ([k, ic, l, h]) => `<button type="button" data-k="${k}" class="${cur == k ? "on" : ""}" title="${esc(h || "")}">${si(ic)}<span class="lb">${esc(l)}</span><span class="ct">${count(k)}</span></button>`;
  $("#side").innerHTML = `<div class="sdw"><button type="button" class="sdt" id="sdt" title="Shrink or expand the menu">${si("chev")}<span class="lb sdm">Shrink menu</span><span class="lb sdp">Close menu</span></button></div>` + MENU.map((m) => ({ ...m, items: m.items.filter((it) => see(it[0])) })).filter((m) => m.items.length).map((m) => {
    if (!m.g) return m.items.map(btn).join("");
    const here = m.items.some((it) => it[0] == cur), open = here || !!SGO[m.g];
    const nw = m.items.reduce((n, it) => n + (parseInt(String(count(it[0])).replace(/<[^>]*>/g, " ").match(/(\d+)\s*(new|due)/i)?.[1]) || 0), 0);
    const GI = { "Sales & customers": "money", "Applications": "mail", "Certificates": "award", "Website content": "globe", "Settings": "gear" };
    return `<div class="sgw${open ? " op" : ""}${here ? " here" : ""}"><button type="button" class="sg" data-tg="${esc(m.g)}" aria-expanded="${open}" title="${esc(m.d || "")}">${si(GI[m.g] || "layers")}<span>${esc(m.g)}</span>${nw && !open ? `<b class="sgn">${nw}</b>` : `<small class="sgq">${m.items.length}</small>`}<i class="sgc"></i></button><div class="sgi"><div>${m.items.map(btn).join("")}</div></div></div>`;
  }).join("");
  $("#bar").classList.toggle("on", !!SCH[cur] && dirty(cur));
  crumb();
};
$("#side").addEventListener("click", (e) => {
  if (e.target.closest("#sdt")) { const m = $("#mtog"); if (m) m.click(); return; }
  const t = e.target.closest("[data-tg]");
  if (!t) return;
  const w = t.parentElement, g = t.dataset.tg, open = !w.classList.contains("op");
  if (!open && w.classList.contains("here")) return; // keep the group with the open page expanded
  w.classList.toggle("op", open); t.setAttribute("aria-expanded", open);
  const n = t.querySelector(".sgn"); if (n) n.hidden = open;
  SGO[g] = open; try { localStorage.setItem(SGK, JSON.stringify(SGO)); } catch {}
});

/* "Where am I" line above every page, with the menu button on phones. */
const lay = $(".lay"), pane = $("#pane"), wrap = document.createElement("div");
wrap.className = "mainc";
wrap.innerHTML = `<div class="crumb" id="crumb"></div>`;
lay.insertBefore(wrap, pane);
wrap.appendChild(pane);
function crumb() {
  const f = FIND[cur], el = $("#crumb");
  if (!el) return;
  const l = f ? f.it[2] : "", h = f ? f.it[3] : "";
  el.innerHTML = `<button type="button" class="mbtn" id="mbtn">${si("menu")} Menu</button>` +
    (cur == "home" ? `<span class="cb"><b>Dashboard</b></span>` : `<span class="cb"><a href="#" data-go="home">Dashboard</a>${f && f.g ? ` <i>›</i> ${esc(f.g)}` : ""} <i>›</i> <b>${esc(l)}</b></span>`) +
    (h && cur != "home" ? `<span class="ch">${esc(h)}</span>` : "");
  $("#mbtn").onclick = () => document.body.classList.toggle("mopen");
}
function go(k) { const b = $(`#side [data-k="${k}"]`); if (b) b.click(); }
document.addEventListener("click", (e) => {
  const a = e.target.closest("[data-go]");
  if (a) { e.preventDefault(); go(a.dataset.go); return; }
  if (e.target.closest("#side [data-k]")) document.body.classList.remove("mopen");
});

const _render = window.render;
window.render = function () {
  if (cur === "home") { renderHome(); side(); return; }
  _render();
};
if (typeof cur !== "undefined" && cur === "crm") cur = "home";

/* ---------- Dashboard ---------- */
const rs = (n) => "₹" + (Math.round(n || 0)).toLocaleString("en-IN");
function hello() { const h = new Date().getHours(); return h < 12 ? "Good morning" : h < 17 ? "Good afternoon" : "Good evening"; }
let MAILCFG = null;

async function renderHome() {
  const p = $("#pane");
  draw();
  const sales = can("sales"), any = sales || can("certs") || can("settings");
  const jobs = [
    sales ? loadDocs().catch(() => {}) : null,
    PAYS || !sales ? null : api("payments").then((r) => (PAYS = r.items || [])).catch(() => {}),
    window.crmLoad && sales ? crmLoad() : null,
    typeof loadBill === "function" && any ? loadBill().catch(() => {}) : null,
    MAILCFG || !any ? null : api("mail").then((r) => (MAILCFG = r)).catch(() => {}),
  ];
  await Promise.all(jobs);
  if (cur === "home") { draw(); side(); }

  function draw() {
    const crm = CRM || [], docs = DOCS || [], pays = PAYS || [];
    const leads = crm.filter((c) => c.stage == "Lead").length, due = crm.filter(dueOf).length, unread = window.unreadAll ? unreadAll() : 0;
    const openQ = docs.filter((d) => d.type == "quotation" && ["Draft", "Sent"].includes(d.status));
    const unpaid = docs.filter((d) => d.type == "invoice" && ["Unpaid", "Partially paid"].includes(d.status));
    const ym = new Date().toISOString().slice(0, 7);
    const month = pays.filter((x) => x.status == "Paid" && x.mode != "test" && String(x.paidAt || x.created || "").slice(0, 7) == ym);
    const newApps = Object.keys(APPS).reduce((s, k) => s + (AP[k] ? AP[k].filter((x) => x.status == "New").length : 0), 0);
    const sum = (a) => a.reduce((s, d) => s + (Number(d.total) || 0), 0);
    const ready = !!(CRM && DOCS) || !can("sales");
    const tile = (k, ic, n, l, sub, tone) => `<button type="button" class="dt ${tone || ""}" data-go="${k}"><span class="di">${si(ic)}</span><b>${ready || n ? n : "…"}</b><span>${l}</span>${sub ? `<small>${sub}</small>` : ""}</button>`;
    const b = BILL || {}, cm = CMSG || { wa: {}, sms: {}, meta: {} };
    const steps = [
      [!!(b.gstin || b.bankAcc || b.upi), "Add company, bank and UPI details", "billset"],
      [!!(MAILCFG && MAILCFG.enabled), "Connect your email to send quotations, invoices and certificates", "billset"],
      [!!cm.wa.enabled, "Connect WhatsApp Business", "msgset"],
      [!!(cm.meta && cm.meta.enabled), "Connect Facebook & Instagram lead ads", "msgset"],
      [!!(CERT_SETTINGS && CERT_SETTINGS.sigName), "Set the certificate signature", "certset"],
    ];
    const done = steps.filter((s) => s[0]).length;
    const recent = crm.slice(0, 6), rdocs = docs.slice().sort((a, b) => String(b.created).localeCompare(String(a.created))).slice(0, 6);
    const hr = new Date().getHours(), night = hr < 6 || hr >= 18;
    const nm = String((typeof ME !== "undefined" && ME && ME.name) || "").trim(), first = nm && nm != "Administrator" ? nm.split(/\s+/)[0] : "";
    const pill = (k, n, l, tone) => n ? `<button type="button" class="hp ${tone || ""}" data-go="${k}"><b>${n}</b> ${l}</button>` : "";
    const pills = ready ? pill("crm", leads, leads == 1 ? "new lead" : "new leads") + pill("crm", due, due == 1 ? "follow-up due" : "follow-ups due", "warn") + pill("crminbox", unread, unread == 1 ? "unread message" : "unread messages") + pill("invoices", unpaid.length, unpaid.length == 1 ? "unpaid invoice" : "unpaid invoices", "warn") : "";
    const qb = (k, c, ic, l, h) => `<button class="qb ${c}" type="button" data-qa="${k}"><span class="qi">${si(ic)}</span><span class="qt"><b>${l}</b><small>${h}</small></span><i>${si("plus")}</i></button>`;
    /* ----- Detailed sections ----- */
    const ago = (iso) => { if (!iso) return ""; const d = Math.round((Date.now() - new Date(iso)) / 864e5); return d <= 0 ? "today" : d == 1 ? "yesterday" : d < 30 ? d + " days ago" : new Date(iso).toLocaleDateString("en-IN", { day: "numeric", month: "short" }); };
    const sdate = (iso) => iso ? new Date(iso).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "2-digit" }) : "–";
    const sec = (need, cls, title, link, body) => `<section class="card2 hc ${cls}" data-need="${need}"><div class="hct"><h3>${title}</h3>${link || ""}</div>${body}</section>`;
    const lnk = (k, t) => `<a href="#" data-go="${k}">${t} ${si("arrow")}</a>`;
    const empty = (t) => `<p class="hm">${t}</p>`;
    const kv = (items) => `<div class="kv">${items.map(([l, v, c]) => `<div><small>${c ? `<i class="lg ${c}"></i>` : ""}${l}</small><b>${v}</b></div>`).join("")}</div>`;
    const short = (n) => { n = Math.round(n || 0); return n >= 1e7 ? "₹" + (n / 1e7).toFixed(n >= 1e8 ? 0 : 1).replace(/\.0$/, "") + "Cr" : n >= 1e5 ? "₹" + (n / 1e5).toFixed(n >= 1e6 ? 0 : 1).replace(/\.0$/, "") + "L" : n >= 1e3 ? "₹" + (n / 1e3).toFixed(n >= 1e4 ? 0 : 1).replace(/\.0$/, "") + "k" : "₹" + n; };
    function dash() {
      const paidP = pays.filter((x) => x.status == "Paid" && x.mode != "test"), amt = (x) => (x.amount || 0) / 100;
      const mk = (d) => d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0"), now = new Date(), months = [];
      for (let i = 5; i >= 0; i--) { const d = new Date(now.getFullYear(), now.getMonth() - i, 1); months.push({ k: mk(d), l: d.toLocaleDateString("en-IN", { month: "short" }), y: d.getFullYear(), pay: 0, pn: 0, q: 0, qn: 0, iv: 0, ivn: 0, ip: 0, idue: 0 }); }
      const mOf = (iso) => { if (!iso) return null; const d = new Date(iso); return isNaN(d) ? null : months.find((m) => m.k == mk(d)); };
      paidP.forEach((x) => { const m = mOf(x.paidAt || x.created); if (m) { m.pay += amt(x); m.pn++; } });
      const quotes = docs.filter((d) => d.type == "quotation" && d.status != "Cancelled"), inv = docs.filter((d) => d.type == "invoice" && d.status != "Cancelled");
      quotes.forEach((d) => { const m = mOf(d.date || d.created); if (m) { m.q += +d.total || 0; m.qn++; } });
      inv.forEach((d) => { const m = mOf(d.date || d.created); if (m) { const t = +d.total || 0, o = owed(d); m.iv += t; m.ivn++; m.ip += t - o; m.idue += o; } });
      const axis = (mx) => `<div class="cax"><span>${short(mx)}</span><span>${short(mx / 2)}</span><span>₹0</span></div>`;
      const nice = (v) => { if (v <= 0) return 1; const p = Math.pow(10, Math.floor(Math.log10(v))), n = v / p; return (n <= 1 ? 1 : n <= 2 ? 2 : n <= 5 ? 5 : 10) * p; };
      const h = (v, mx) => (v ? Math.max(2, (v / mx) * 100) : 0) + "%";
      // 1. Money received
      const pmx = nice(Math.max(...months.map((m) => m.pay))), six = months.reduce((s2, m) => s2 + m.pay, 0), thisM = months[5].pay, lastM = months[4].pay;
      const delta = lastM ? Math.round(((thisM - lastM) / lastM) * 100) : null;
      const money = kv([["Last 6 months", rs(six)], ["This month", rs(thisM) + (delta == null ? "" : ` <em class="${delta >= 0 ? "up" : "down"}">${delta >= 0 ? "▲" : "▼"}${Math.abs(delta)}%</em>`)]]) +
        `<div class="cht">${axis(pmx)}<div class="cpl">${months.map((m, i) => `<div class="cg${i == 5 ? " now" : ""}" tabindex="0" data-tip="${m.l} ${m.y}: ${rs(m.pay)} · ${m.pn} payment${m.pn == 1 ? "" : "s"}"><div class="cbs"><i class="s1" style="height:${h(m.pay, pmx)}"></i></div><span>${m.l}</span></div>`).join("")}</div></div>`;
      // 2. Quotations vs invoices
      const qT = quotes.reduce((s2, d) => s2 + (+d.total || 0), 0), iT = inv.reduce((s2, d) => s2 + (+d.total || 0), 0), conv = quotes.length ? Math.round((inv.length / quotes.length) * 100) : null;
      const qmx = nice(Math.max(...months.map((m) => Math.max(m.q, m.iv))));
      const qvi = (quotes.length || inv.length) ? kv([["Quotations · " + quotes.length, rs(qT), "qt"], ["Invoices · " + inv.length, rs(iT), "iv"], ["Invoices per quotation", conv == null ? "–" : conv + "%"]]) +
        `<div class="cht">${axis(qmx)}<div class="cpl">${months.map((m) => `<div class="cg" tabindex="0" data-tip="${m.l} ${m.y} · Quotations ${rs(m.q)} (${m.qn}) · Invoices ${rs(m.iv)} (${m.ivn})"><div class="cbs two"><i class="qt" style="height:${h(m.q, qmx)}"></i><i class="iv" style="height:${h(m.iv, qmx)}"></i></div><span>${m.l}</span></div>`).join("")}</div></div><div class="clg"><span><i class="lg qt"></i>Quotations</span><span><i class="lg iv"></i>Invoices</span></div>` : empty("No quotations or invoices yet.");
      // 3. Invoices: paid vs due
      const outst = inv.reduce((s2, d) => s2 + owed(d), 0), coll = Math.max(0, iT - outst), pc = iT ? Math.round((coll / iT) * 100) : 0;
      const today = typeof todayISO == "function" ? todayISO() : mk(now) + "-" + String(now.getDate()).padStart(2, "0");
      const unpaidL = inv.filter((d) => owed(d) > 0).sort((x, y) => String(x.due || x.date || "").localeCompare(String(y.due || y.date || "")));
      const overdue = unpaidL.filter((d) => d.due && d.due < today), odAmt = overdue.reduce((s2, d) => s2 + owed(d), 0);
      const imx = nice(Math.max(...months.map((m) => m.iv)));
      const pvd = inv.length ? kv([["Invoiced", rs(iT)], ["Paid", rs(coll), "pd"], ["Due", rs(outst), "du"], ["Overdue", rs(odAmt), "od"]]) +
        `<div class="ivbar" role="img" aria-label="${pc}% of invoiced amount paid"><i class="pd" style="width:${pc}%"></i><i class="du" style="width:${100 - pc}%"></i></div><p class="hm ivp">${pc}% paid · ${unpaidL.length} invoice${unpaidL.length == 1 ? "" : "s"} with money due</p>` +
        `<div class="cht">${axis(imx)}<div class="cpl">${months.map((m) => `<div class="cg" tabindex="0" data-tip="${m.l} ${m.y} · Invoiced ${rs(m.iv)} · Paid ${rs(m.ip)} · Due ${rs(m.idue)}"><div class="cbs"><div class="stk" style="height:${h(m.iv, imx)}"><i class="du" style="flex:${m.idue}"></i><i class="pd" style="flex:${m.ip}"></i></div></div><span>${m.l}</span></div>`).join("")}</div></div><div class="clg"><span><i class="lg pd"></i>Paid</span><span><i class="lg du"></i>Due</span></div>` : empty("No invoices yet. Create one with <b>New invoice</b> above.");
      // 4. Unpaid invoices with reminders
      const mailOn = !!(MAILCFG && MAILCFG.enabled);
      const rows = unpaidL.slice(0, 10).map((d) => {
        const od = d.due && d.due < today, days = od ? Math.round((new Date(today) - new Date(d.due)) / 864e5) : 0, em = d.client && d.client.email, ph = d.client && d.client.phone;
        return `<tr><td data-l="Invoice"><a href="#" data-doc="${esc(d.id)}"><b>${esc(d.no)}</b></a><small>${esc((d.client && (d.client.company || d.client.name)) || "")}</small></td><td data-l="Date">${sdate(d.date)}</td><td data-l="Due date">${d.due ? `<span class="${od ? "odue" : ""}">${sdate(d.due)}${od ? ` · ${days}d late` : ""}</span>` : "–"}</td><td class="num" data-l="Total">${rs(d.total)}</td><td class="num" data-l="Paid">${rs((+d.total || 0) - owed(d))}</td><td class="num" data-l="Balance"><b>${rs(owed(d))}</b></td><td class="rmd">${d.remindedAt ? `<small>Reminded ${ago(d.remindedAt)}${d.reminders > 1 ? " · " + d.reminders + "×" : ""}</small>` : ""}<div><button type="button" class="btn b3 sm2" data-rem="${esc(d.id)}" data-via="email"${em && mailOn ? "" : ` disabled title="${em ? "Connect your email in Billing settings first" : "No client email on this invoice"}"`}>${si("mail")} Email</button><button type="button" class="btn b4 sm2 wab" data-rem="${esc(d.id)}" data-via="whatsapp"${ph ? "" : ` disabled title="No client phone on this invoice"`}>${si("chat")} WhatsApp</button></div></td></tr>`;
      }).join("");
      const remind = unpaidL.length ? `<div class="tbw"><table class="dtb"><thead><tr><th>Invoice</th><th>Date</th><th>Due date</th><th class="num">Total</th><th class="num">Paid</th><th class="num">Balance</th><th>Send reminder</th></tr></thead><tbody>${rows}</tbody></table></div>${unpaidL.length > 10 ? `<p class="hm" style="margin-top:8px">Showing the 10 oldest of ${unpaidL.length}. ${lnk("invoices", "See all invoices")}</p>` : ""}` : empty("Every invoice is fully paid. Nothing to remind.");
      // 5. Sales pipeline
      const open = crm.filter((c) => !["Won", "Lost"].includes(c.stage)), wonC = crm.filter((c) => c.stage == "Won"), lostC = crm.filter((c) => c.stage == "Lost");
      const cval = (x) => x.reduce((s2, c) => s2 + (+c.value || 0), 0), win = wonC.length + lostC.length ? Math.round((wonC.length / (wonC.length + lostC.length)) * 100) : null;
      const stg = (typeof CSTAGES != "undefined" ? CSTAGES : ["Lead", "Contacted", "Proposal", "Negotiation", "Won", "Lost"]).map((st) => { const x = crm.filter((c) => c.stage == st); return { st, n: x.length, v: cval(x) }; }), smax = Math.max(1, ...stg.map((x) => x.n));
      const pipe = crm.length ? kv([["Open deals", open.length], ["Pipeline value", rs(cval(open))], ["Win rate", win == null ? "–" : win + "%"]]) +
        `<ul class="hbar">${stg.map((x) => `<li data-tip="${x.st}: ${x.n} contact${x.n == 1 ? "" : "s"}${x.v ? " · " + rs(x.v) : ""}" tabindex="0"><span>${x.st}</span><div><i class="${x.st == "Lost" ? "mut" : ""}" style="width:${x.n ? Math.max(2, (x.n / smax) * 100) : 0}%"></i></div><b>${x.n}</b></li>`).join("")}</ul>` : empty("No contacts yet. Leads from the website, WhatsApp and lead ads appear here.");
      // 6. Activity lists
      const dueL = crm.filter(dueOf).sort((x, y) => String(x.next).localeCompare(String(y.next))).slice(0, 6);
      const fu = dueL.length ? `<ul class="hl">${dueL.map((c) => `<li><a href="#" data-crm="${esc(c.id)}"><b>${esc(c.name || c.phone)}</b><span>${esc([c.phone, c.stage].filter(Boolean).join(" · "))}</span></a><em class="stg ${c.next < today ? "late" : ""}">${c.next < today ? "Overdue · " + sdate(c.next) : "Today"}</em></li>`).join("")}</ul>` : empty("No follow-ups due.");
      const rp = paidP.slice().sort((x, y) => String(y.paidAt || y.created).localeCompare(String(x.paidAt || x.created))).slice(0, 6);
      const pay = rp.length ? `<ul class="hl">${rp.map((x) => `<li><span class="pi ${x.mode == "manual" ? "man" : ""}">${si(x.mode == "manual" ? "card" : "money")}</span><a href="#" data-go="payments"><b>${esc(x.name || "Payment")}</b><span>${esc([x.mode == "manual" ? "Manual" : "Online", x.method, ago(x.paidAt || x.created)].filter(Boolean).join(" · "))}</span></a><strong>${rs(amt(x))}</strong></li>`).join("")}</ul>` : empty("No payments yet.");
      const leadsL = recent.length ? `<ul class="hl">${recent.map((c) => `<li><a href="#" data-crm="${esc(c.id)}"><b>${esc(c.name || c.phone)}</b><span>${esc([c.company, c.source].filter(Boolean).join(" · "))}</span></a><em class="stg">${esc(c.stage)}</em></li>`).join("")}</ul>` : empty("No leads yet.");
      const docsL = rdocs.length ? `<ul class="hl">${rdocs.map((d) => `<li><a href="#" data-doc="${esc(d.id)}"><b>${esc(d.no)}</b><span>${esc((d.client && (d.client.company || d.client.name)) || "")} · ${d.type == "invoice" ? "Invoice" : "Quotation"}</span></a><em class="stg">${esc(d.status)}</em><strong>${rs(d.total)}</strong></li>`).join("")}</ul>` : empty("No documents yet.");
      const srcM = {}; crm.forEach((c) => { const k = c.source || "Other"; srcM[k] = (srcM[k] || 0) + 1; });
      const src = Object.entries(srcM).sort((x, y) => y[1] - x[1]).slice(0, 6), srmax = Math.max(1, ...src.map((x) => x[1]));
      const srcB = src.length ? `<ul class="hbar">${src.map(([k, n]) => `<li data-tip="${esc(k)}: ${n} (${Math.round((n / crm.length) * 100)}%)" tabindex="0"><span>${esc(k)}</span><div><i style="width:${(n / srmax) * 100}%"></i></div><b>${n}</b></li>`).join("")}</ul>` : empty("No leads yet.");
      const appL = Object.keys(APPS).map((k) => { const x = AP[k] || []; return { k, l: APPS[k].label, ic: APPS[k].icon, n: x.filter((y) => y.status == "New").length, t: x.length }; });
      const apps = `<ul class="apl">${appL.map((x) => `<li><a href="#" data-go="${x.k}"><span class="ai">${si(x.ic)}</span><span><b>${esc(x.l)}</b><small>${x.t} total</small></span>${x.n ? `<em>${x.n} new</em>` : `<i>0 new</i>`}</a></li>`).join("")}</ul>`;
      const checklist = `<div class="pbar"><i style="width:${(done / steps.length) * 100}%"></i></div><ul class="chk2">${steps.map(([ok, t, k]) => `<li class="${ok ? "ok" : ""}"><a href="#" data-go="${k}">${si(ok ? "check" : "arrow")}<span>${t}</span></a></li>`).join("")}<li><a href="#" data-go="settings">${si("lock")}<span>Change the default admin password before going live</span></a></li></ul>`;
      return `<div class="dg2">
        ${sec("sales", "w6", "Money received", lnk("payments", "Payments"), money)}
        ${sec("sales", "w6", "Quotations vs Invoices", lnk("quotes", "Quotations"), qvi)}
        ${sec("sales", "w6", "Invoices: Paid vs Due", lnk("invoices", "Invoices"), pvd)}
        ${sec("sales", "w6", "Sales pipeline", lnk("crm", "Open CRM"), pipe)}
        ${sec("sales", "w12", "Unpaid invoices · send a reminder" + (unpaidL.length ? ` <b class="nw">${unpaidL.length}</b>` : ""), lnk("invoices", "All invoices"), remind)}
        ${sec("sales", "w4", "Follow-ups due" + (dueL.length ? ` <b class="nw">${crm.filter(dueOf).length}</b>` : ""), lnk("crm", "Contacts"), fu)}
        ${sec("sales", "w4", "Recent payments", lnk("payments", "All"), pay)}
        ${sec("sales", "w4", "Latest leads", lnk("crm", "All"), leadsL)}
        ${sec("sales", "w4", "Latest quotations & invoices", lnk("quotes", "All"), docsL)}
        ${sec("sales", "w4", "Leads by source", "", srcB)}
        ${sec("apps", "w4", "Applications", "", apps)}
        ${sec("owner", "w12", "Setup checklist", `<span class="hm">${done} of ${steps.length} done</span>`, checklist)}
      </div>`;
    }
    p.innerHTML = `<section class="hero"><div class="hart" aria-hidden="true">${si(night ? "moon" : "sun")}</div><div class="hx">
      <h2>${hello()}${first ? ", " + esc(first) : ""}!</h2>
      <p class="hsub"><span class="hdate">${new Date().toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long", year: "numeric" })}</span> · <span class="hmsg">${!ready ? "Loading today's summary…" : pills ? "Here is what needs your attention." : "You're all caught up."}</span></p></div>
      ${pills ? `<div class="hps">${pills}</div>` : ""}</section>
    <div class="qa">${qb("quote", "q1", "clipboard", "New quotation", "Price a job for a client")}${qb("invoice", "q2", "card", "New invoice", "Bill a client and get paid")}${qb("cert", "q3", "award", "New certificate", "Issue an intern certificate")}${qb("lead", "q4", "users", "Add lead", "Save a new enquiry")}</div>
    <div class="dts">
      ${tile("crm", "users", leads, "New leads", due ? `<em>${due} follow-up${due > 1 ? "s" : ""} due today</em>` : "Waiting for first contact", "bl")}
      ${tile("crminbox", "inbox", unread, "Unread messages", "WhatsApp and website", unread ? "or" : "")}
      ${tile("quotes", "clipboard", openQ.length, "Open quotations", openQ.length ? rs(sum(openQ)) + " in progress" : "Draft or sent", "pu")}
      ${tile("invoices", "card", unpaid.length, "Unpaid invoices", unpaid.length ? rs(unpaid.reduce((s, d) => s + owed(d), 0)) + " to collect" : "All paid", unpaid.length ? "or" : "gr")}
      ${tile("payments", "money", rs(month.reduce((s, x) => s + (x.amount || 0) / 100, 0)), "Received this month", month.length + " payment" + (month.length == 1 ? "" : "s"), "gr")}
      ${tile("contact", "mail", newApps, "New applications", "Enquiries, interns and job applicants", "bl")}
    </div>
    ${dash()}
    <h3 class="hsec">Where to find things</h3>
    <div class="guide">${MENU.filter((m) => m.g).map((m) => `<section class="card2 gd"><h4>${esc(m.g)}</h4><p>${esc(m.d)}</p><ul>${m.items.map(([k, ic, l, h]) => `<li><a href="#" data-go="${k}">${si(ic)}<span><b>${esc(l)}</b><small>${esc(h || "")}</small></span></a></li>`).join("")}</ul></section>`).join("")}</div>`;
    // Staff see only the tiles, shortcuts and lists for the sections their role can open.
    const QA = { quote: "quotes", invoice: "invoices", cert: "certs", lead: "crm" };
    p.querySelectorAll(".dt[data-go]").forEach((x) => { if (!canSee(x.dataset.go)) x.remove(); });
    p.querySelectorAll("[data-qa]").forEach((x) => { if (!canSee(QA[x.dataset.qa])) x.remove(); });
    p.querySelectorAll(".hp[data-go]").forEach((x) => { if (!canSee(x.dataset.go)) x.remove(); });
    const hps = p.querySelector(".hps"); if (hps && !hps.children.length) { hps.remove(); p.querySelector(".hmsg").textContent = "You're all caught up."; }
    const qa = p.querySelector(".qa"); if (qa) { if (!qa.children.length) qa.remove(); else qa.style.setProperty("--n", qa.children.length); }
    p.querySelectorAll(".dg2>[data-need]").forEach((s) => { const n = s.dataset.need; if (n == "owner" ? !ME.owner : !can(n)) s.remove(); });
    p.querySelectorAll(".mbars [data-go], .hl [data-go]").forEach((x) => { if (!canSee(x.dataset.go)) x.removeAttribute("data-go"); });
    p.querySelectorAll(".guide li a[data-go]").forEach((a) => { if (!canSee(a.dataset.go)) a.closest("li").remove(); });
    p.querySelectorAll(".guide .gd, .dg2, .dts").forEach((s) => { if (!s.querySelector("li,section,.dt")) s.remove(); });
    p.querySelectorAll("[data-qa]").forEach((x) => (x.onclick = () => quick(x.dataset.qa)));
    p.querySelectorAll("[data-crm]").forEach((x) => (x.onclick = (e) => { e.preventDefault(); openContact(x.dataset.crm); }));
    p.querySelectorAll("[data-rem]").forEach((x) => (x.onclick = () => remindDoc(x.dataset.rem, x.dataset.via, x)));
    p.querySelectorAll("[data-doc]").forEach((x) => (x.onclick = (e) => { e.preventDefault(); const d = DOCS.find((y) => y.id == x.dataset.doc); if (!d) return; cur = d.type == "invoice" ? "invoices" : "quotes"; DED = JSON.parse(JSON.stringify(d)); side(); renderDocEditor(); scrollTo(0, 0); }));
  }
}

/* Payment reminder for an unpaid invoice: email is sent by the server; WhatsApp opens a ready message on this device. */
async function remindDoc(id, via, btn) {
  const d = (DOCS || []).find((x) => x.id == id); if (!d) return;
  const due = owed(d), who = (d.client && (d.client.name || d.client.company)) || "Sir/Madam", co = (BILL && BILL.name) || "L R Technology";
  if (via == "email") {
    if (!confirm("Email a payment reminder for " + d.no + " (" + rs(due) + " due) to " + d.client.email + "?")) return;
  } else {
    let ph = String(d.client.phone || "").replace(/\D/g, ""); if (ph.length == 10) ph = "91" + ph; if (ph.length == 11 && ph[0] == "0") ph = "91" + ph.slice(1);
    const msg = "Dear " + who + ",\n\nThis is a friendly reminder that " + rs(due) + " is due on invoice " + d.no + (d.due ? " (due on " + new Date(d.due).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" }) + ")" : "") + ".\n\nView and pay: " + docLink(d) + "\n\nIf you have already paid, please ignore this message. Thank you!\n" + co;
    window.open("https://wa.me/" + ph + "?text=" + encodeURIComponent(msg), "_blank", "noopener");
  }
  const t = btn.innerHTML; btn.disabled = true; btn.textContent = via == "email" ? "Sending…" : "Saving…";
  try {
    const r = await api("docs", { method: "POST", body: JSON.stringify({ id, action: "remind", via }) });
    const i = DOCS.findIndex((x) => x.id == id); if (i >= 0) DOCS[i] = r.doc;
    toast(via == "email" ? "Reminder emailed to " + d.client.email + "." : "WhatsApp opened with the reminder. Press send in WhatsApp.");
    if (cur === "home") renderHome();
  } catch (err) { toast(err.message, 1); btn.disabled = false; btn.innerHTML = t; }
}

async function quick(k) {
  if (k === "quote" || k === "invoice") { await loadBill().catch(() => {}); cur = k === "invoice" ? "invoices" : "quotes"; DED = blankDoc(k === "invoice" ? "invoice" : "quotation"); side(); renderDocEditor(); scrollTo(0, 0); return; }
  if (k === "cert") { go("certs"); setTimeout(() => { const a = $("#add"); if (a) a.click(); }, 50); return; }
  if (k === "lead") { go("crm"); setTimeout(() => contactDialog(), 50); }
}

/* ---------- Styles ---------- */
const css = document.createElement("style");
css.textContent = `
.lay{grid-template-columns:260px minmax(0,1fr)}
.mainc{min-width:0}
.side{gap:2px;padding:12px;max-height:calc(100vh - 100px);overflow-y:auto;overflow-x:hidden}
.side .sgw{display:grid}
.side button.sg{display:flex;align-items:center;gap:11px;width:100%;margin:2px 0 0;padding:7px 10px;border:0;border-radius:12px;background:none;box-shadow:none;font:600 14px/1.2 inherit;font-family:inherit;letter-spacing:0;text-transform:none;color:var(--text);cursor:pointer;text-align:left}
.side button.sg>.si{display:grid;place-items:center;width:32px;height:32px;border-radius:10px;background:var(--soft);color:var(--muted);flex:none}
.side button.sg>.si svg{width:17px;height:17px}
.side button.sg:hover{background:var(--soft)}
.side button.sg>span{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.side .sgw.op>button.sg{font-weight:700}
.side .sgw.here>button.sg{color:var(--blue)}.side .sgw.here>button.sg>.si{background:color-mix(in srgb,var(--blue) 13%,transparent);color:var(--blue)}
.side .sgq{min-width:20px;height:20px;padding:0 6px;border-radius:99px;background:var(--soft);color:var(--muted);font-size:11px;font-weight:700;display:grid;place-items:center}
.side .sgw.op .sgq{display:none}
.side .sgn{min-width:18px;height:18px;padding:0 5px;border-radius:99px;background:#ef4444;color:#fff;font-size:10.5px;letter-spacing:0;display:grid;place-items:center}
.side .sgc{width:7px;height:7px;margin-right:3px;border-right:2px solid currentColor;border-bottom:2px solid currentColor;transform:rotate(-45deg);transition:transform .25s;opacity:.7}
.side .sgw.op .sgc{transform:rotate(45deg)}
.side .sgi{display:grid;grid-template-rows:0fr;transition:grid-template-rows .28s ease}
.side .sgw.op .sgi{grid-template-rows:1fr}
.side .sgi>div{min-height:0;overflow:hidden;display:grid;gap:2px;padding-left:8px;border-left:2px solid transparent;margin:2px 0 4px 25px}
.side .sgw.op .sgi>div{border-left-color:var(--line)}
.mt#mtog{display:none!important}
.side .sdw{margin-bottom:8px;padding-bottom:8px;border-bottom:1px solid var(--line)}
.side button.sdt{display:flex;align-items:center;gap:11px;width:100%;padding:7px 10px;border:0;border-radius:12px;background:none;color:var(--muted);font:600 13.5px/1.2 inherit;font-family:inherit;cursor:pointer;text-align:left}
.side button.sdt:hover{background:var(--soft);color:var(--text)}
.side button.sdt>.si{display:grid;place-items:center;width:32px;height:32px;border-radius:10px;background:var(--soft);flex:none;transform:rotate(180deg);transition:transform .25s}
.side button.sdt>.si svg{width:16px;height:16px}
.side .sdp{display:none}
.lay.nosd .side button.sdt>.si{transform:none}
.lay.nosd .side .sgi{grid-template-rows:1fr}.lay.nosd .side .sgi>div{padding:0;margin:0;border:0}.lay.nosd .side .sgc,.lay.nosd .side .sgn{display:none}.lay.nosd .side button.sg{pointer-events:none}.lay.nosd .side .sgq{display:none}
.lay.nosd .side button.sg{display:block;width:28px;height:1px;min-height:0;margin:8px auto;padding:0;border-radius:0;background:var(--line);overflow:hidden}.lay.nosd .side button.sg>*{display:none!important}
.lay.nosd .side .sgi>div{justify-items:center}.lay.nosd .side .sdw{display:grid;justify-items:center}
.side button{padding:9px 11px;font-size:14px}
.side button .lb{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.side button[data-k=home]{font-weight:800;color:var(--text);background:var(--soft)}
.side button[data-k=home].on{background:var(--blue);color:#fff}
.crumb{display:flex;align-items:center;gap:10px;flex-wrap:wrap;margin:-4px 0 14px;font-size:13px;color:var(--muted)}
.crumb .cb a{color:var(--blue);font-weight:700;text-decoration:none}.crumb .cb i{font-style:normal;opacity:.6;margin:0 3px}.crumb .cb b{color:var(--text)}
.crumb .ch{flex-basis:100%;display:none}
.crumb .mbtn{display:none;align-items:center;gap:6px;padding:8px 12px;border-radius:10px;border:1px solid var(--line);background:var(--card);color:var(--text);font:700 14px inherit;font-family:inherit;cursor:pointer}
.hero{position:relative;overflow:hidden;isolation:isolate;display:flex;align-items:center;gap:12px;padding:10px 16px;margin-bottom:12px;border-radius:14px;color:#fff;background:linear-gradient(120deg,#1e40af 0%,#2563eb 48%,#6d28d9 100%);box-shadow:0 14px 28px -22px #1d4ed8cc}
.hero::before{content:"";position:absolute;z-index:-1;width:180px;height:180px;right:-50px;top:-110px;border-radius:50%;pointer-events:none;background:radial-gradient(circle,#ffffff2e,#ffffff00 70%)}
.hx{min-width:0;flex:1}
.hero h2{margin:0;font-size:17px;line-height:1.25;letter-spacing:-.015em;color:#fff}
.hsub{margin:1px 0 0;color:#dbeafe;font-size:12.5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.hdate{font-weight:700;color:#fff}
.hps{display:flex;flex-wrap:wrap;justify-content:flex-end;gap:6px}
.hp{display:inline-flex;align-items:center;gap:4px;padding:4px 9px;border:0;border-radius:8px;background:#fff;color:#1e293b;font:600 12px/1.2 inherit;font-family:inherit;cursor:pointer;box-shadow:0 4px 12px -6px #0f172a66;transition:transform .15s}
.hp:hover{transform:translateY(-1px)}.hp b{color:#2563eb;font-weight:800}.hp.warn b{color:#d97706}
.hart{flex:none;display:grid;place-items:center;width:36px;height:36px;border-radius:11px;background:#ffffff1f;border:1px solid #ffffff2e;color:#fde68a}
.hart .si{font-size:19px}
.qa{--n:4;display:grid;grid-template-columns:repeat(var(--n),minmax(0,1fr));gap:12px;margin-bottom:20px}
.qb{--qc:#2563eb;display:flex;align-items:center;gap:12px;min-width:0;padding:14px 14px 14px 16px;border-radius:16px;border:1px solid var(--line);background:var(--card);color:var(--text);box-shadow:var(--sh);font-family:inherit;text-align:left;cursor:pointer;transition:transform .15s,border-color .15s}
.qb:hover{transform:translateY(-2px);border-color:var(--qc)}
.qb.q2{--qc:#16a34a}.qb.q3{--qc:#7c3aed}.qb.q4{--qc:#ea580c}
.qi{flex:none;display:grid;place-items:center;width:44px;height:44px;border-radius:13px;background:color-mix(in srgb,var(--qc) 13%,transparent);color:var(--qc)}
.qi .si{font-size:22px}
.qt{display:grid;min-width:0}.qt b{font-size:14.5px}.qt small{color:var(--muted);font-size:12.5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.qb>i{flex:none;margin-left:auto;display:grid;place-items:center;width:28px;height:28px;border-radius:50%;background:var(--soft);color:var(--muted);transition:background .15s,color .15s}
.qb>i .si{font-size:15px}.qb:hover>i{background:var(--qc);color:#fff}
.dts{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:14px;margin-bottom:18px}
.dt{display:grid;grid-template-columns:auto 1fr;grid-template-areas:"i n" "i l" "i s";column-gap:14px;align-items:center;text-align:left;padding:18px;border-radius:18px;border:1px solid var(--line);background:var(--card);box-shadow:var(--sh);color:var(--text);font-family:inherit;cursor:pointer;transition:transform .15s,border-color .15s}
.dt:hover{transform:translateY(-2px);border-color:var(--blue)}
.dt .di{grid-area:i;display:grid;place-items:center;width:48px;height:48px;border-radius:14px;background:#2563eb1f;color:#2563eb}
.dt .di .si,.dt .di svg{width:24px;height:24px}
.dt b{grid-area:n;font-size:26px;line-height:1.1}.dt>span:not(.di){grid-area:l;font-weight:700;font-size:14px}.dt small{grid-area:s;color:var(--muted);font-size:12.5px;margin-top:2px}.dt small em{font-style:normal;color:#d97706;font-weight:700}
.dt.gr .di{background:#16a34a1f;color:#16a34a}.dt.or .di{background:#f59e0b24;color:#d97706}.dt.pu .di{background:#7c3aed1f;color:#7c3aed}
.hg{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:14px;align-items:start}
.hc{max-width:none;padding:18px}
.hct{display:flex;align-items:center;justify-content:space-between;gap:10px;margin-bottom:10px}.hct h3{margin:0;font-size:16px}
.hct a{display:inline-flex;align-items:center;gap:4px;color:var(--blue);font-weight:700;font-size:13px;text-decoration:none}.hct a .si svg{width:14px;height:14px}
.hm{color:var(--muted);font-size:13.5px;margin:0}
.hl{list-style:none;margin:0;padding:0;display:grid}
.hl li{display:flex;align-items:center;gap:8px;padding:9px 0;border-top:1px solid var(--line)}.hl li:first-child{border-top:0}
.hl li a{flex:1;min-width:0;display:grid;color:var(--text);text-decoration:none}.hl li a b{font-size:14px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.hl li a span{font-size:12.5px;color:var(--muted);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.hl li a:hover b{color:var(--blue)}
.hl .stg{font-style:normal;font-size:11.5px;font-weight:700;padding:3px 8px;border-radius:99px;background:var(--soft);color:var(--muted);white-space:nowrap}
.hl strong{flex:none;font-size:13.5px;white-space:nowrap}
.pbar{height:8px;border-radius:99px;background:var(--soft);overflow:hidden;margin-bottom:10px}.pbar i{display:block;height:100%;background:linear-gradient(90deg,#2563eb,#16a34a)}
.chk2{list-style:none;margin:0;padding:0;display:grid;gap:4px}
.chk2 a{display:flex;align-items:center;gap:10px;padding:8px 10px;border-radius:10px;color:var(--text);text-decoration:none;font-size:13.5px}
.chk2 a:hover{background:var(--soft)}
.chk2 .si{display:grid;place-items:center;width:24px;height:24px;border-radius:50%;background:var(--soft);color:var(--muted);flex:none}.chk2 .si svg{width:14px;height:14px}
.chk2 li.ok a{color:var(--muted);text-decoration:line-through}.chk2 li.ok .si{background:#16a34a;color:#fff}
.hsec{margin:26px 0 12px;font-size:18px}
.guide{display:grid;grid-template-columns:repeat(auto-fill,minmax(300px,1fr));gap:14px}
.gd{max-width:none;padding:18px}.gd h4{margin:0 0 2px;font-size:15px}.gd>p{margin:0 0 8px;color:var(--muted);font-size:13px}
.gd ul{list-style:none;margin:0;padding:0;display:grid;gap:2px}
.gd li a{display:flex;gap:10px;align-items:flex-start;padding:8px;border-radius:10px;color:var(--text);text-decoration:none}
.gd li a:hover{background:var(--soft)}
.gd li a .si{color:var(--blue);margin-top:2px;flex:none}
.gd li a span{display:grid}.gd li a b{font-size:13.5px}.gd li a small{color:var(--muted);font-size:12.5px;line-height:1.45}
.sr-only{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}
.dg2{display:grid;grid-template-columns:repeat(12,minmax(0,1fr));gap:14px;align-items:stretch;margin-bottom:22px}
.dg2>.w4{grid-column:span 4}.dg2>.w6{grid-column:span 6}.dg2>.w8{grid-column:span 8}.dg2>.w12{grid-column:span 12}
.dg2 .hc{display:flex;flex-direction:column;min-width:0}
.hct h3{display:flex;align-items:center;gap:8px}
/* key figures */
.mnyk,.ivk{display:flex;flex-wrap:wrap;gap:10px 26px;margin-bottom:14px}
.mnyk b,.ivk b{display:block;font-size:22px;line-height:1.15;letter-spacing:-.02em;font-variant-numeric:tabular-nums}
.ivk b{font-size:18px}
.mnyk small,.ivk small{display:flex;align-items:center;gap:6px;color:var(--muted);font-size:12.5px}
.mnyk em{font-style:normal;font-weight:700}.mnyk em.up{color:#16a34a}.mnyk em.down{color:#dc2626}
.dot{width:8px;height:8px;border-radius:50%;display:inline-block}.dot.ok,.ivbar .ok{background:#16a34a}.dot.wn,.ivbar .wn{background:#f59e0b}
/* monthly bars: one series, thin rounded tops on a baseline */
.mbars{height:200px;margin-top:auto;display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:12px;align-items:end;padding-top:8px;border-bottom:1px solid var(--line)}
.mbar{position:relative;height:100%;display:flex;flex-direction:column;justify-content:flex-end;align-items:center;outline:none;cursor:default}
.mbar i{display:block;width:min(46px,70%);border-radius:4px 4px 0 0;background:color-mix(in srgb,var(--blue) 45%,transparent);transition:background .15s}
.mbar.now i{background:var(--blue)}
.mbar:hover i,.mbar:focus i{background:var(--blue)}
.mbar .mbv{font-size:11.5px;font-weight:700;color:var(--text);margin-bottom:4px;white-space:nowrap;font-variant-numeric:tabular-nums}
.mbar .mbl{position:absolute;bottom:-22px;font-size:12px;color:var(--muted)}
.mny{display:flex;flex-direction:column;flex:1;padding-bottom:22px}
/* hover tooltips */
[data-tip]{position:relative}
[data-tip]:hover::after,[data-tip]:focus::after{content:attr(data-tip);position:absolute;left:50%;bottom:calc(100% + 6px);transform:translateX(-50%);z-index:5;padding:6px 10px;border-radius:8px;background:#0f172a;color:#fff;font-size:12px;font-weight:600;white-space:nowrap;pointer-events:none;box-shadow:0 8px 20px -8px #0008}
.mbar[data-tip]:hover::after,.mbar[data-tip]:focus::after{bottom:auto;top:-6px;transform:translate(-50%,-100%)}
/* invoice progress */
.ivbar{display:flex;gap:2px;height:10px;border-radius:99px;overflow:hidden;background:var(--soft)}
.ivbar i{display:block;height:100%}
/* horizontal bars (pipeline, sources) */
.hbar{list-style:none;margin:0;padding:0;display:grid;gap:9px}
.hbar li{display:grid;grid-template-columns:96px 1fr 34px;align-items:center;gap:10px;font-size:13px;outline:none}
.hbar li>span{color:var(--muted);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.hbar li>div{height:10px;border-radius:99px;background:var(--soft)}
.hbar li>div i{display:block;height:100%;border-radius:99px;background:var(--blue)}
.hbar li>div i.mut{background:color-mix(in srgb,var(--muted) 55%,transparent)}
.hbar li>b{text-align:right;font-variant-numeric:tabular-nums}
.hbar li[data-tip]:hover::after,.hbar li[data-tip]:focus::after{left:auto;right:0;transform:none}
/* lists */
.hl .stg.late{background:#fee2e2;color:#b91c1c}
[data-theme=dark] .hl .stg.late{background:#7f1d1d55;color:#fca5a5}
.hl .pi{flex:none;display:grid;place-items:center;width:30px;height:30px;border-radius:9px;background:#16a34a1f;color:#16a34a}.hl .pi.man{background:#7c3aed1f;color:#7c3aed}
.hl .pi .si{font-size:15px}
.apl{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:repeat(auto-fill,minmax(200px,1fr));gap:10px}
.apl a{display:flex;align-items:center;gap:10px;padding:10px 12px;border:1px solid var(--line);border-radius:14px;color:var(--text);text-decoration:none;transition:border-color .15s}
.apl a:hover{border-color:var(--blue)}
.apl .ai{flex:none;display:grid;place-items:center;width:34px;height:34px;border-radius:10px;background:color-mix(in srgb,var(--blue) 12%,transparent);color:var(--blue)}
.apl a>span:nth-child(2){flex:1;min-width:0;display:grid}.apl b{font-size:13.5px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.apl small{color:var(--muted);font-size:12px}
.apl em{font-style:normal;font-size:12px;font-weight:700;padding:3px 9px;border-radius:99px;background:#f59e0b24;color:#b45309}.apl i{font-style:normal;font-size:12px;color:var(--muted)}
/* ===== Dashboard v3 ===== */
/* quick actions: compact */
.qa{gap:10px;margin-bottom:14px}
.qb{padding:10px 12px;gap:10px;border-radius:14px}
.qb .qi{width:36px;height:36px;border-radius:11px}.qb .qi .si{font-size:18px}
.qb .qt b{font-size:14px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.qb .qt small{font-size:12px}
.qb>i{display:none}
/* summary tiles: compact, one row on wide screens */
.dts{grid-template-columns:repeat(auto-fit,minmax(185px,1fr));gap:12px;margin-bottom:16px}
.dt{padding:13px 14px;border-radius:16px;column-gap:12px}
.dt .di{width:40px;height:40px;border-radius:12px}.dt .di .si,.dt .di svg{width:20px;height:20px}
.dt b{font-size:21px}.dt>span:not(.di){font-size:13px}.dt small{font-size:12px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
/* key figures */
.kv{display:flex;flex-wrap:wrap;gap:8px 22px;margin-bottom:12px}
.kv>div{min-width:0}
.kv small{display:flex;align-items:center;gap:6px;color:var(--muted);font-size:12px;white-space:nowrap}
.kv b{display:block;font-size:17px;line-height:1.25;letter-spacing:-.01em;white-space:nowrap;font-variant-numeric:tabular-nums}
.kv em{font-style:normal;font-size:12px;font-weight:700}.kv em.up{color:#16a34a}.kv em.down{color:#dc2626}
.lg{display:inline-block;width:9px;height:9px;border-radius:3px;flex:none}
.lg.pd,.ivbar .pd,.stk .pd{background:#16a34a}.lg.du,.ivbar .du,.stk .du{background:#f59e0b}.lg.od{background:#dc2626}
.lg.qt,.cbs .qt{background:#f47230}.lg.iv,.cbs .iv{background:#257de0}
[data-theme=dark] .lg.qt,[data-theme=dark] .cbs .qt{background:#e76624}[data-theme=dark] .lg.iv,[data-theme=dark] .cbs .iv{background:#338ced}
/* column charts: y-axis, baseline, thin rounded tops */
.cht{display:grid;grid-template-columns:auto 1fr;gap:8px;margin-top:auto;padding-top:6px}
.cax{display:flex;flex-direction:column;justify-content:space-between;height:150px;font-size:11px;color:var(--muted);text-align:right;font-variant-numeric:tabular-nums}
.cax span{line-height:1;transform:translateY(-50%)}.cax span:last-child{transform:translateY(0)}
.cpl{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:8px;background:linear-gradient(var(--line),var(--line)) 0 0/100% 1px no-repeat,linear-gradient(var(--line),var(--line)) 0 50%/100% 1px no-repeat}
.cg{display:flex;flex-direction:column;align-items:center;outline:none}
.cbs{width:100%;height:150px;display:flex;align-items:flex-end;justify-content:center;gap:2px;border-bottom:1px solid color-mix(in srgb,var(--muted) 45%,transparent)}
.cbs>i,.cbs .stk{display:block;width:min(30px,60%);border-radius:4px 4px 0 0}
.cbs.two>i{width:min(16px,36%)}
.cbs .s1{background:color-mix(in srgb,var(--blue) 45%,transparent)}.cg.now .cbs .s1,.cg:hover .cbs .s1,.cg:focus .cbs .s1{background:var(--blue)}
.stk{display:flex!important;flex-direction:column;gap:2px;overflow:hidden}.stk i{display:block;min-height:0}
.cg>span{margin-top:6px;font-size:11.5px;color:var(--muted)}
.cg:hover .cbs,.cg:focus .cbs{background:color-mix(in srgb,var(--blue) 6%,transparent);border-radius:6px 6px 0 0}
.cg[data-tip]:hover::after,.cg[data-tip]:focus::after{bottom:auto;top:0;transform:translate(-50%,-105%)}
.clg{display:flex;gap:16px;margin-top:10px;font-size:12px;color:var(--muted)}.clg span{display:inline-flex;align-items:center;gap:6px}
.ivp{margin:6px 0 4px!important;font-size:12.5px}
/* unpaid invoices table */
.tbw{overflow-x:auto;margin:0 -4px}
.dtb{width:100%;border-collapse:collapse;font-size:13.5px;min-width:760px}
.dtb th{text-align:left;font-size:11.5px;font-weight:700;letter-spacing:.04em;text-transform:uppercase;color:var(--muted);padding:8px 10px;border-bottom:1px solid var(--line);white-space:nowrap}
.dtb td{padding:10px;border-bottom:1px solid var(--line);vertical-align:middle;white-space:nowrap}
.dtb tr:last-child td{border-bottom:0}
.dtb tbody tr:hover{background:var(--soft)}
.dtb td:first-child a{color:var(--text);text-decoration:none}.dtb td:first-child a:hover b{color:var(--blue)}
.dtb td:first-child small{display:block;color:var(--muted);font-size:12px;max-width:220px;overflow:hidden;text-overflow:ellipsis}
.dtb .num{text-align:right;font-variant-numeric:tabular-nums}
.dtb .odue{color:#dc2626;font-weight:700}
.dtb .rmd small{display:block;color:var(--muted);font-size:11.5px;margin-bottom:4px}
.dtb .rmd div{display:flex;gap:6px}
.dtb .rmd .btn{display:inline-flex;align-items:center;gap:6px;padding:6px 11px;font-size:12.5px}
.dtb .rmd .btn .si{font-size:14px}
.dtb .rmd .btn:disabled{opacity:.45;cursor:not-allowed}
.dtb .wab{color:#15803d;border-color:#16a34a66}[data-theme=dark] .dtb .wab{color:#4ade80;border-color:#22c55e80}.dtb .wab:hover:not(:disabled){background:#16a34a;color:#fff;border-color:#16a34a}
.hct{flex-wrap:wrap;row-gap:4px}.hct a{white-space:nowrap}
@media(max-width:1100px){.dts{grid-template-columns:repeat(3,minmax(0,1fr))}}
@media(max-width:900px){
 .dtb{min-width:0}.dtb thead{display:none}.dtb,.dtb tbody,.dtb tr,.dtb td{display:block}
 .dtb tr{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px 12px;padding:12px;margin-bottom:10px;border:1px solid var(--line);border-radius:14px}
 .dtb tbody tr:hover{background:none}
 .dtb td{padding:0;border:0;white-space:normal;text-align:left!important}
 .dtb td[data-l]::before{content:attr(data-l);display:block;font-size:11px;font-weight:700;letter-spacing:.04em;text-transform:uppercase;color:var(--muted);margin-bottom:2px}
 .dtb td:first-child,.dtb td.rmd{grid-column:1/-1}
 .dtb td:first-child small{max-width:none}
 .dtb .rmd div{flex-wrap:wrap}.dtb .rmd .btn{flex:1;justify-content:center;padding:9px 12px}
}
@media(max-width:640px){
 .qa{grid-template-columns:1fr 1fr!important;gap:8px}
 .qb{padding:10px;gap:8px}.qb .qi{width:32px;height:32px}.qb .qt small{display:none}.qb .qt b{font-size:13px;white-space:normal;line-height:1.25}
 .dts{grid-template-columns:1fr 1fr;gap:8px}
 .dt{padding:11px 12px;grid-template-columns:1fr;grid-template-areas:"i" "n" "l" "s";row-gap:2px}
 .dt .di{width:32px;height:32px;margin-bottom:4px}.dt .di .si,.dt .di svg{width:17px;height:17px}
 .dt b{font-size:19px}.dt>span:not(.di){font-size:12.5px;line-height:1.25}
 .dtb tr{grid-template-columns:1fr 1fr}
 .dtb td[data-l="Total"]{display:none}
 .kv{gap:8px 16px}.kv b{font-size:16px}
 .cax,.cbs{height:120px}
 .hero .hps{width:100%}
}
@media(max-width:1150px){.dg2>.w4,.dg2>.w6{grid-column:span 6}.dg2>.w8{grid-column:span 12}}
@media(max-width:760px){.dg2>.w4,.dg2>.w6,.dg2>.w8{grid-column:span 12}.hbar li{grid-template-columns:80px 1fr 30px}}
@media(max-width:1150px){.hg,.qa{grid-template-columns:repeat(2,minmax(0,1fr))}}
@media(max-width:600px){.hero{flex-wrap:wrap}.hps{justify-content:flex-start;width:100%}.hart{display:none}.qa{grid-template-columns:1fr}}
@media(max-width:860px){
 .lay{grid-template-columns:1fr}
 .side{display:none;position:static;grid-template-columns:1fr;max-height:none}
 body.mopen .side{display:grid}
 .side .sg{grid-column:auto}
 .crumb .mbtn{display:inline-flex;align-items:center;gap:8px;padding:8px 14px 8px 10px;border-radius:12px;border:1px solid var(--line);background:var(--card);box-shadow:var(--sh);font-weight:700}
 .crumb .mbtn .si{display:grid;place-items:center;width:26px;height:26px;border-radius:8px;background:var(--blue);color:#fff}
 .side .sdm{display:none}.side .sdp{display:inline}.side button.sdt>.si{transform:rotate(180deg)}
 .hg{grid-template-columns:1fr}
}`;
document.head.appendChild(css);
})();
