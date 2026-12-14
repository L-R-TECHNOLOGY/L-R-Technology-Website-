/* Company logo uploaded in the admin (Settings › Company logo).
   Every page keeps the built-in files (/assets/logo-dark.svg, /assets/logo-mark.svg, /assets/favicon.svg) in its HTML;
   this swaps them for the uploaded images, including logos drawn later (certificates, invoices, Pay Now).
   The last known logo is kept in localStorage so it shows at once on the next visit. */
(function () {
  var KEY = "lrt-brand", B = null;
  try { B = JSON.parse(localStorage.getItem(KEY) || "null"); } catch (e) {}
  var FULL = /\/assets\/logo-dark\.svg(?:[?#].*)?$/, ICON = /\/assets\/(?:logo-mark|favicon)\.svg(?:[?#].*)?$/;

  function pick(src) {
    if (!B || !src) return null;
    if (FULL.test(src)) return B.logo || B.mark || null;
    if (ICON.test(src)) return B.mark || B.logo || null;
    return null;
  }
  function fix(el) {
    if (el.nodeType !== 1 || el.hasAttribute("data-nobrand")) return;
    var tag = el.tagName.toLowerCase(), attr = tag === "img" ? "src" : tag === "image" ? "href" : tag === "link" && /icon/.test(el.rel) ? "href" : null;
    if (!attr) return;
    var orig = el.getAttribute("data-lrt-orig") || el.getAttribute(attr) || "";
    var to = pick(orig);
    if (to) {
      if (!el.hasAttribute("data-lrt-orig")) el.setAttribute("data-lrt-orig", orig);
      if (el.getAttribute(attr) !== to) el.setAttribute(attr, to);
      if (tag === "link") el.removeAttribute("type");
      if (tag === "img") el.classList.add("lrt-logo");
      if (tag === "image") el.setAttribute("preserveAspectRatio", "xMidYMid meet");
    } else if (el.hasAttribute("data-lrt-orig")) {
      el.setAttribute(attr, el.getAttribute("data-lrt-orig"));
      el.removeAttribute("data-lrt-orig");
      el.classList.remove("lrt-logo");
    }
  }
  function scan(root) {
    if (!root || !root.querySelectorAll) return;
    if (root.matches && root.matches("img,image,link")) fix(root);
    root.querySelectorAll("img,image,link[rel~=icon]").forEach(fix);
  }
  function apply() { scan(document.documentElement); }

  var css = document.createElement("style");
  css.textContent = "img.lrt-logo{object-fit:contain}";
  document.head.appendChild(css);

  new MutationObserver(function (list) {
    if (!B) return;
    list.forEach(function (m) {
      if (m.type === "attributes") fix(m.target);
      else m.addedNodes.forEach(scan);
    });
  }).observe(document.documentElement, { childList: true, subtree: true, attributes: true, attributeFilter: ["src", "href"] });
  apply();

  window.lrtBrand = {
    icon: function () { return (B && (B.mark || B.logo)) || "/assets/logo-mark.svg"; },
    full: function () { return (B && (B.logo || B.mark)) || "/assets/logo-dark.svg"; },
    set: function (b) {
      B = b && (b.logo || b.mark) ? { logo: b.logo || "", mark: b.mark || "" } : null;
      try { B ? localStorage.setItem(KEY, JSON.stringify(B)) : localStorage.removeItem(KEY); } catch (e) {}
      apply();
    },
  };
  fetch("/api/content?v=2", { cache: "no-store" })
    .then(function (r) { return r.ok ? r.json() : null; })
    .then(function (c) { if (c) window.lrtBrand.set(c.brand); })
    .catch(function () {});
})();
