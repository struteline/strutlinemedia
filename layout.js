import { CONFIG } from "./config.js";
import { isConfigured } from "./supabase.js";
import { SERVICES } from "./data.js";

const NAV = [
  ["index.html", "Home"], ["services.html", "Services"], ["portfolio.html", "Portfolio"],
  ["advertise.html", "Advertise"], ["reviews.html", "Reviews"], ["about.html", "About"], ["contact.html", "Contact"],
];

const LOGO = `<svg viewBox="0 0 32 32" aria-hidden="true"><defs><linearGradient id="lg" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#6aa8ff"/><stop offset="1" stop-color="#2f7bff"/></linearGradient></defs><path d="M4 6h20l-4 6H4z M10 14h20l-4 6H10z M4 22h20l-4 6H4z" fill="url(#lg)"/></svg>`;
const WA_ICON = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm5.2 14.2c-.2.6-1.3 1.2-1.8 1.2-.5.1-1 .2-3.3-.7-2.8-1.2-4.6-4-4.7-4.2-.1-.2-1.1-1.5-1.1-2.8s.7-2 1-2.3c.2-.3.5-.3.7-.3h.5c.2 0 .4 0 .6.5l.9 2.1c.1.2.1.4 0 .5l-.4.6-.4.4c-.1.2-.3.3-.1.6.2.3.8 1.300 1.700 2.100 1.200 1 2.200 1.400 2.500 1.500.3.2.5.1.6-.1l.8-1c.2-.3.4-.2.7-.1l2 1c.3.1.5.2.5.3.1.1.1.6-.1 1.200z"/></svg>`;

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
        <li><a href="mailto:${CONFIG.EMAIL}">${CONFIG.EMAIL}</a></li></ul></div>
    </div><div class="footer-bottom"><span>© ${new Date().getFullYear()} Strutline Media. All rights reserved.</span><span>Serving businesses across the USA</span></div></div>`;
  }

  const wa = document.createElement("a");
  wa.className = "wa-float";
  wa.href = CONFIG.WHATSAPP_URL;
  wa.target = "_blank";
  wa.rel = "noopener noreferrer";
  wa.setAttribute("aria-label", "Chat with Strutline Media on WhatsApp");
  wa.innerHTML = WA_ICON;
  document.body.append(wa);
}
