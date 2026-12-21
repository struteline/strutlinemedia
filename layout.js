import { CONFIG } from "./config.js";
import { isConfigured } from "./supabase.js";
import { SERVICES, DEFAULT_SOCIALS } from "./data.js";
import { getSiteContent } from "./api.js";
import { safeUrl, esc } from "./utils.js";

const NAV = [
  ["index.html", "Home"], ["services.html", "Services"], ["portfolio.html", "Portfolio"],
  ["advertise.html", "Advertise"], ["reviews.html", "Reviews"], ["about.html", "About"], ["contact.html", "Contact"],
];

const LOGO = `<svg viewBox="0 0 32 32" aria-hidden="true"><defs><linearGradient id="lg" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#6aa8ff"/><stop offset="1" stop-color="#2f7bff"/></linearGradient></defs><path d="M4 6h20l-4 6H4z M10 14h20l-4 6H10z M4 22h20l-4 6H4z" fill="url(#lg)"/></svg>`;
const WA_ICON = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm5.2 14.2c-.2.6-1.3 1.2-1.8 1.2-.5.1-1 .2-3.3-.7-2.8-1.2-4.6-4-4.7-4.2-.1-.2-1.1-1.5-1.1-2.8s.7-2 1-2.3c.2-.3.5-.3.7-.3h.5c.2 0 .4 0 .6.5l.9 2.1c.1.2.1.4 0 .5l-.4.6-.4.4c-.1.2-.3.3-.1.6.2.3.8 1.300 1.700 2.100 1.200 1 2.200 1.400 2.500 1.500.3.2.5.1.6-.1l.8-1c.2-.3.4-.2.7-.1l2 1c.3.1.5.2.5.3.1.1.1.6-.1 1.200z"/></svg>`;

const ICONS = {
  facebook: '<path d="M14 8h3V4h-3a4 4 0 0 0-4 4v2H7v4h3v8h4v-8h3l1-4h-4V8.5c0-.3.2-.5.5-.5z"/>',
  instagram: '<rect x="3" y="3" width="18" height="18" rx="5" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="12" cy="12" r="4" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="17.5" cy="6.5" r="1.2"/>',
  linkedin: '<path d="M4 9h4v11H4zM6 4a2 2 0 1 1 0 4 2 2 0 0 1 0-4zM10 9h4v1.6c.6-1 1.9-1.9 3.6-1.9 3 0 3.4 2 3.4 4.6V20h-4v-5.6c0-1.3 0-2.4-1.5-2.4S14 13.1 14 14.3V20h-4z"/>',
  youtube: '<path d="M21.6 7.2a2.5 2.5 0 0 0-1.8-1.8C18.2 5 12 5 12 5s-6.2 0-7.8.4A2.5 2.5 0 0 0 2.4 7.2 26 26 0 0 0 2 12a26 26 0 0 0 .4 4.8 2.5 2.5 0 0 0 1.8 1.8C5.8 19 12 19 12 19s6.2 0 7.8-.4a2.5 2.5 0 0 0 1.8-1.8A26 26 0 0 0 22 12a26 26 0 0 0-.4-4.8zM10 15V9l5.2 3z"/>',
  x: '<path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/>',
  tiktok: '<path d="M16.6 5.82A4.28 4.28 0 0 1 15.54 3h-3.09v12.4a2.59 2.59 0 0 1-2.59 2.5c-1.42 0-2.6-1.16-2.6-2.6 0-1.72 1.66-3.01 3.37-2.48V9.66c-3.45-.46-6.47 2.22-6.47 5.64 0 3.33 2.76 5.7 5.69 5.7 3.15 0 5.7-2.55 5.7-5.7V9.01a7.35 7.35 0 0 0 4.3 1.38V7.3s-1.88.09-3.24-1.48z"/>',
  link: '<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>',
};

/** Renders social icons from [{label, value}] (label = network name, value = https URL). Invalid URLs are skipped. */
export function renderSocials(el, items) {
  if (!el) return;
  const html = (Array.isArray(items) ? items : []).map((it) => {
    const url = safeUrl(it && it.value);
    if (!url) return "";
    const name = String(it.label || "").trim();
    const host = new URL(url).hostname.replace(/^www\./, "");
    const probe = `${name} ${host}`.toLowerCase();
    let key = ["facebook", "instagram", "linkedin", "youtube", "tiktok"].find((k) => probe.includes(k));
    if (!key && (/twitter/.test(probe) || /^x\.com$/.test(host) || name.trim().toLowerCase() === "x")) key = "x";
    key = key || "link";
    return `<a href="${esc(url)}" target="_blank" rel="noopener noreferrer me" aria-label="${esc(name || key)}" title="${esc(name || key)}"><svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">${ICONS[key]}</svg></a>`;
  }).join("");
  el.innerHTML = html;
  el.hidden = !html;
}

export function mountLayout() {
  const here = location.pathname.split("/").pop() || "index.html";

  if (!isConfigured) {
    const b = document.createElement("div");
    b.className = "demo-banner";
    b.setAttribute("role", "status");
    b.textContent = "Demo mode: Supabase isn't configured yet, so forms and database content are disabled. See README.md → Setup.";
    document.body.prepend(b);
  }

  const header = document.getElementById("site-header");
  if (header) {
    header.className = "site-header";
    header.innerHTML = `<div class="container nav-wrap">
      <a class="brand" href="index.html" aria-label="Strutline Media — home">${LOGO}<span>STRUTLINE<small>MEDIA</small></span></a>
      <nav class="nav" id="primary-nav" aria-label="Primary">
        ${NAV.map(([h, l]) => `<a href="${h}"${h === here ? ' aria-current="page"' : ""}>${l}</a>`).join("")}
        <a class="btn btn-primary btn-sm" href="contact.html?intent=audit">Get a Free Audit</a>
      </nav>
      <button class="menu-btn" aria-label="Toggle menu" aria-expanded="false" aria-controls="primary-nav"><span></span></button></div>`;
    const btn = header.querySelector(".menu-btn");
    const setOpen = (o) => { header.classList.toggle("open", o); btn.setAttribute("aria-expanded", String(o)); };
    btn.addEventListener("click", () => setOpen(!header.classList.contains("open")));
    document.addEventListener("keydown", (e) => { if (e.key === "Escape") { setOpen(false); btn.focus(); } });
    header.querySelectorAll(".nav a").forEach((a) => a.addEventListener("click", () => setOpen(false)));
    const onScroll = () => header.classList.toggle("scrolled", scrollY > 24);
    onScroll(); addEventListener("scroll", onScroll, { passive: true });
  }

  const footer = document.getElementById("site-footer");
  if (footer) {
    footer.className = "site-footer";
    footer.innerHTML = `<div class="container"><div class="footer-grid">
      <div><a class="brand" href="index.html">${LOGO}<span>STRUTLINE<small>MEDIA</small></span></a>
        <p class="muted" style="margin-top:1rem;max-width:300px">Structured Media. Measurable Growth.<br>Premium digital marketing for ambitious brands.</p></div>
      <div><h4>Company</h4><ul>${NAV.map(([h, l]) => `<li><a href="${h}">${l}</a></li>`).join("")}</ul></div>
      <div><h4>Services</h4><ul>${SERVICES.slice(0, 6).map((s) => `<li><a href="services.html#${s.slug}">${s.title}</a></li>`).join("")}<li><a href="services.html">All services →</a></li></ul></div>
      <div><h4>Contact</h4><ul>
        <li><a href="tel:${CONFIG.PHONE}">${CONFIG.PHONE}</a></li>
        <li><a href="${CONFIG.WHATSAPP_URL}" target="_blank" rel="noopener noreferrer">WhatsApp</a></li>
        <li><a href="mailto:${CONFIG.EMAIL}">${CONFIG.EMAIL}</a></li></ul>
        <div class="social" id="social-links" hidden aria-label="Social media"></div></div>
    </div><div class="footer-bottom"><span>© ${new Date().getFullYear()} Strutline Media. All rights reserved.</span><span>Serving businesses across the USA</span></div></div>`;
  }

  getSiteContent().then((c) => renderSocials(document.getElementById("social-links"), Array.isArray(c.socials) ? c.socials : DEFAULT_SOCIALS)).catch(() => {});
  renderSocials(document.getElementById("social-links"), DEFAULT_SOCIALS);

  const wa = document.createElement("a");
  wa.className = "wa-float";
  wa.href = CONFIG.WHATSAPP_URL;
  wa.target = "_blank";
  wa.rel = "noopener noreferrer";
  wa.setAttribute("aria-label", "Chat with Strutline Media on WhatsApp");
  wa.innerHTML = WA_ICON;
  document.body.append(wa);
}
