/* Staff & roles (main admin only) and Company logo (Settings).
   Loaded after home.js; it wraps render() for the two pages. The server checks every request against the person's areas. */
(function () {
const AREAS = [
  ["sales", "Sales & customers", "Customers & leads, Inbox, Quotations, Invoices, Payments received"],
  ["apps", "Applications", "Contact enquiries, internship and job applications"],
  ["certs", "Certificates", "Create and email certificates, certificate signature"],
  ["website", "Website content", "Team, vacancies, client logos, products, clients, impact, offices"],
  ["settings", "Settings", "WhatsApp & SMS, billing settings, payment gateway, company logo"],
];
const ROLES = [
  ["Sales & customers", ["sales"]],
  ["Applications & certificates", ["apps", "certs"]],
  ["Website editor", ["website"]],
  ["Manager", ["sales", "apps", "certs", "website"]],
];
const areaName = (a) => (AREAS.find((x) => x[0] == a) || [a, a])[1];
const fmtD = (d) => (d ? new Date(d).toLocaleString("en-IN", { day: "numeric", month: "short", year: "numeric", hour: "numeric", minute: "2-digit" }) : "Never");
let STAFF = null;

const _render = window.render;
window.render = function () {
  if (typeof canSee === "function" && !canSee(cur)) cur = "home";
  if (cur === "staff") { renderStaff(); side(); return; }
  if (cur === "brand") { renderBrand(); side(); return; }
  _render();
};

/* ---------- Staff & roles ---------- */
async function renderStaff() {
  const p = $("#pane");
  p.innerHTML = `<div class="ph"><div><h2>Staff &amp; roles</h2><p>Give each staff member their own login. They see only the sections you tick, and the server blocks everything else.</p></div>
    <div class="tools"><button class="btn b3 sm" type="button" id="stadd">${si("plus")} Add staff</button></div></div>
    <div class="roles">${AREAS.map(([k, l, d]) => `<div class="rl"><b>${esc(l)}</b><small>${esc(d)}</small></div>`).join("")}</div>
    <div id="stl"><div class="empty">Loading staff…</div></div>`;
  $("#stadd").onclick = () => staffDialog(null);
  try { STAFF = (await api("staff")).items || []; } catch (err) { $("#stl").innerHTML = `<div class="empty">${esc(err.message)}</div>`; return; }
  if (cur === "staff") drawStaff();
}
function drawStaff() {
  const L = $("#stl");
  if (!L) return;
  L.innerHTML = STAFF.length ? `<div class="ptw"><table class="ptbl stt"><thead><tr><th>Staff member</th><th>Role</th><th>Can open</th><th>Status</th><th>Last login</th><th></th></tr></thead><tbody>${STAFF.map((m) => `<tr>
      <td><div class="stn"><span class="av">${esc(m.name.trim().split(/\s+/).map((w) => w[0]).slice(0, 2).join("").toUpperCase())}</span><span><b>${esc(m.name)}</b><small class="mono">${esc(m.username)}</small></span></div></td>
      <td>${esc(m.role)}</td>
      <td><div class="stc">${m.areas.map((a) => `<span>${esc(areaName(a))}</span>`).join("")}</div></td>
      <td><span class="st ${m.active ? "st-Paid" : "st-Failed"}">${m.active ? "Active" : "Login off"}</span></td>
      <td><small>${esc(fmtD(m.lastLogin))}</small></td>
      <td class="r nowrap"><button type="button" class="ib2" data-sted="${esc(m.id)}" title="Edit" aria-label="Edit ${esc(m.name)}">${si("pen")}</button><button type="button" class="ib2 del" data-stdel="${esc(m.id)}" title="Delete" aria-label="Delete ${esc(m.name)}">${si("trash")}</button></td></tr>`).join("")}</tbody></table></div>`
    : `<div class="empty">No staff logins yet. Click “Add staff” to give someone from your sales team their own login.</div>`;
  L.querySelectorAll("[data-sted]").forEach((b) => (b.onclick = () => staffDialog(STAFF.find((x) => x.id == b.dataset.sted))));
  L.querySelectorAll("[data-stdel]").forEach((b) => (b.onclick = async () => {
    const m = STAFF.find((x) => x.id == b.dataset.stdel);
    if (!m || !confirm(`Delete the login for ${m.name} (${m.username})? They are signed out straight away.`)) return;
    try { await api("staff", { method: "DELETE", body: JSON.stringify({ id: m.id }) }); STAFF = STAFF.filter((x) => x.id != m.id); drawStaff(); toast(`${m.name}'s login was deleted.`); } catch (err) { toast(err.message, 1); }
  }));
}
function staffDialog(m) {
  const dl = document.createElement("dialog");
  dl.className = "cdlg";
  document.body.appendChild(dl);
  let areas = m ? m.areas.slice() : ["sales"];
  const preset = () => (ROLES.find(([, a]) => a.slice().sort().join() == areas.slice().sort().join()) || ["Custom"])[0];
  dl.innerHTML = `<form class="cdf" novalidate><h3>${m ? "Edit " + esc(m.name) : "Add staff"}</h3>
    <div class="dg">
      <label>Full name *<input id="sn" value="${esc(m ? m.name : "")}" placeholder="e.g. Priya Das" autocomplete="off"></label>
      <label>Username *<input id="su" value="${esc(m ? m.username : "")}" placeholder="e.g. priya" autocomplete="off"${m ? " disabled" : ""}></label>
      <label>Role<select id="sr">${ROLES.map(([r]) => `<option>${r}</option>`).join("")}<option>Custom</option></select></label>
      <label>Job title shown in the admin<input id="srt" value="${esc(m ? m.role : "Sales executive")}" placeholder="e.g. Sales executive"></label>
      <div class="f"><span class="sml">Sections this person can open</span><div class="sta">${AREAS.map(([k, l, d]) => `<label><input type="checkbox" value="${k}"><span><b>${esc(l)}</b><small>${esc(d)}</small></span></label>`).join("")}</div></div>
      <label class="f">${m ? "New password (leave blank to keep the current one)" : "Password *"}<span class="pwr"><input id="sp" type="text" autocomplete="new-password" placeholder="At least 8 characters"><button type="button" class="btn b4 sm2" id="sgen" data-noload>Generate</button></span></label>
      <label class="f chk"><input type="checkbox" id="sact"${!m || m.active ? " checked" : ""}> Login is active (untick to block this person without deleting them)</label>
    </div>
    <p class="pdh">Only you, the main administrator, can manage staff, staff passwords and these settings. Changing a password or the sections signs that person out.</p>
    <div class="msg" id="smsg"></div>
    <div class="acts"><button class="btn b3 sm" type="submit">${m ? "Save changes" : "Create login"}</button><button class="btn b4 sm" type="button" data-x>Cancel</button></div></form>`;
  const boxes = [...dl.querySelectorAll(".sta input")], sel = dl.querySelector("#sr");
  const sync = () => { boxes.forEach((b) => { b.checked = areas.includes(b.value); b.closest("label").classList.toggle("on", b.checked); }); sel.value = preset(); };
  sync();
  sel.onchange = () => { const r = ROLES.find(([n]) => n == sel.value); if (r) { areas = r[1].slice(); const t = dl.querySelector("#srt"); if (!m && (!t.value || ROLES.some(([n]) => n == t.value) || t.value == "Sales executive")) t.value = r[0] == "Sales & customers" ? "Sales executive" : r[0]; } sync(); };
  boxes.forEach((b) => (b.onchange = () => { areas = boxes.filter((x) => x.checked).map((x) => x.value); sync(); }));
  dl.querySelector("#sgen").onclick = () => {
    const c = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789", a = crypto.getRandomValues(new Uint32Array(12));
    dl.querySelector("#sp").value = [...a].map((n) => c[n % c.length]).join("");
  };
  dl.querySelector("[data-x]").onclick = () => dl.close();
  dl.onclose = () => dl.remove();
  const f = dl.querySelector("form"), msg = dl.querySelector("#smsg"), bad = (t) => { msg.className = "msg bad"; msg.textContent = t; };
  f.onsubmit = async (e) => {
    e.preventDefault();
    const body = { name: dl.querySelector("#sn").value.trim(), role: dl.querySelector("#srt").value.trim() || sel.value, areas, password: dl.querySelector("#sp").value, active: dl.querySelector("#sact").checked };
    if (!m) body.username = dl.querySelector("#su").value.trim().toLowerCase();
    else body.id = m.id;
    if (!body.name) return bad("Enter the staff member's name.");
    if (!m && !/^[a-z0-9._-]{3,30}$/.test(body.username)) return bad("Username: 3 to 30 letters, numbers, dots, dashes or underscores.");
    if (!areas.length) return bad("Tick at least one section.");
    if ((!m || body.password) && body.password.length < 8) return bad("The password must be at least 8 characters.");
    const b = f.querySelector("[type=submit]");
    b.disabled = true;
    try {
      const r = await api("staff", { method: m ? "PUT" : "POST", body: JSON.stringify(body) });
      if (m) STAFF = STAFF.map((x) => (x.id == m.id ? r.item : x)); else STAFF.push(r.item);
      dl.close(); drawStaff();
      toast(m ? `Saved ${r.item.name}.` : `Login created. Give ${r.item.name} the username “${r.item.username}” and the password you set.`);
    } catch (err) { bad(err.message); b.disabled = false; }
  };
  dl.showModal();
  dl.querySelector(m ? "#sn" : "#sn").focus();
}

/* ---------- Company logo ---------- */
let BRAND = null;
async function renderBrand() {
  const p = $("#pane");
  if (!BRAND) {
    p.innerHTML = `<div class="empty">Loading…</div>`;
    const c = await fetch("/api/content?v=2", { cache: "no-store" }).then((r) => r.json()).catch(() => ({}));
    BRAND = { logo: "", mark: "", ...(c.brand || {}) };
    if (cur !== "brand") return;
  }
  const card = (k, t, d, def) => `<section class="card2 bl"><h3>${t}</h3><p class="hm">${d}</p>
    <div class="bprev"><div class="lt"><img src="${esc(BRAND[k] || def)}" alt=""${BRAND[k] ? "" : " data-nobrand"}></div><div class="dk"><img src="${esc(BRAND[k] || def)}" alt=""${BRAND[k] ? "" : " data-nobrand"}></div></div>
    <div class="row2"><label class="btn b3 sm2" style="cursor:pointer">${si("image")} Upload ${k == "logo" ? "logo" : "icon"}<input type="file" accept="image/png,image/jpeg,image/webp" data-up="${k}" hidden></label>
    ${BRAND[k] ? `<button class="btn b4 sm2" type="button" data-rm="${k}">Use the original</button>` : `<small class="hm">Showing the original L R Technology ${k == "logo" ? "logo" : "icon"}.</small>`}</div></section>`;
  p.innerHTML = `<div class="ph"><div><h2>Company logo</h2><p>Upload your logo once. It replaces the logo everywhere: the website header and footer, quotations and invoices, certificates, the Pay Now window, the browser tab and this admin.</p></div></div>
    <div class="bgrid">${card("logo", "Full logo", "The wide logo with the company name. Used on the website, certificates and the 404 page. PNG with a transparent background works best.", "/assets/logo-dark.svg")}
    ${card("mark", "Logo icon (square)", "The small square mark. Used in the header, invoices, Pay Now, certificates seals and the browser tab. Square PNG, at least 256 × 256.", "/assets/logo-mark.svg")}</div>
    <p class="hm" style="margin-top:14px">Visitors see the new logo the next time a page opens. Leave either one empty to keep the original.</p>`;
  p.querySelectorAll("[data-up]").forEach((i) => (i.onchange = () => upload(i.dataset.up, i.files[0], i)));
  p.querySelectorAll("[data-rm]").forEach((b) => (b.onclick = () => { if (confirm("Go back to the original L R Technology logo here?")) saveBrand({ ...BRAND, [b.dataset.rm]: "" }, "The original logo is back."); }));
}
async function upload(k, f, input) {
  if (!f) return;
  if (!/^image\/(png|jpeg|webp)$/.test(f.type)) { toast("Please choose a PNG, JPG or WEBP image.", 1); return; }
  try {
    const img = await createImageBitmap(f), max = k == "logo" ? 1200 : 512, sc = Math.min(1, max / Math.max(img.width, img.height)), c = document.createElement("canvas");
    c.width = Math.round(img.width * sc); c.height = Math.round(img.height * sc);
    c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
    const blob = await new Promise((r) => c.toBlob(r, "image/png"));
    const b64 = await new Promise((res, rej) => { const r = new FileReader(); r.onload = () => res(String(r.result).split(",")[1]); r.onerror = rej; r.readAsDataURL(blob); });
    const d = await api("upload", { method: "POST", body: JSON.stringify({ name: "company-" + k, type: "image/png", data: b64 }) });
    await saveBrand({ ...BRAND, [k]: d.url }, k == "logo" ? "New logo saved. It now shows everywhere." : "New logo icon saved. It now shows everywhere.");
  } catch (err) { toast(err.message, 1); }
  finally { if (input) input.value = ""; }
}
async function saveBrand(next, msg) {
  try {
    await api("content", { method: "PUT", body: JSON.stringify({ key: "brand", items: next }) });
    BRAND = next;
    if (window.lrtBrand) lrtBrand.set(next);
    if (cur === "brand") renderBrand();
    toast(msg);
  } catch (err) { toast(err.message, 1); }
}

const css = document.createElement("style");
css.textContent = `
.roles{display:grid;grid-template-columns:repeat(auto-fill,minmax(200px,1fr));gap:10px;margin-bottom:16px}
.rl{padding:12px 14px;border-radius:14px;background:var(--card);border:1px solid var(--line)}.rl b{display:block;font-size:13.5px}.rl small{color:var(--muted);font-size:12px;line-height:1.45}
.stn{display:flex;align-items:center;gap:10px}.stn span:last-child{display:grid}
.stn .av,.top #who .av{display:grid;place-items:center;width:36px;height:36px;border-radius:50%;flex:none;font-weight:800;font-size:13px;color:#fff;background:linear-gradient(135deg,#2563eb,#7c3aed)}
.stc{display:flex;gap:5px;flex-wrap:wrap}.stc span{font-size:11.5px;font-weight:700;padding:3px 8px;border-radius:99px;background:var(--soft);color:var(--blue)}
.sml{display:block;font-size:13.5px;font-weight:700;margin-bottom:8px}
.sta{display:grid;grid-template-columns:repeat(auto-fill,minmax(230px,1fr));gap:8px}
.sta label{display:flex!important;gap:10px;align-items:flex-start;padding:10px 12px;border:1.5px solid var(--line);border-radius:12px;cursor:pointer;font-weight:500;transition:border-color .15s,background .15s}
.sta label.on{border-color:var(--blue);background:#2563eb10}
.sta input{margin-top:3px;width:auto!important}.sta span{display:grid}.sta b{font-size:13.5px}.sta small{color:var(--muted);font-size:12px;line-height:1.4}
.pwr{display:flex;gap:8px;margin-top:6px}.pwr input{flex:1;font-family:ui-monospace,Consolas,monospace}
.bgrid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:16px}
.bl{max-width:none}.bl h3{margin:0 0 4px}
.bprev{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin:14px 0}
.bprev div{display:grid;place-items:center;height:130px;border-radius:14px;border:1px solid var(--line);padding:14px}
.bprev .lt{background:#fff}.bprev .dk{background:#0a1a3b}
.bprev div{display:flex!important;align-items:center;justify-content:center;overflow:hidden;box-sizing:border-box}.bprev img{display:block;max-width:100%;max-height:100%;width:auto;height:auto;object-fit:contain}
.bl .row2{display:flex;gap:10px;align-items:center;flex-wrap:wrap}
@media(max-width:760px){.bgrid{grid-template-columns:1fr}}`;
document.head.appendChild(css);
})();
