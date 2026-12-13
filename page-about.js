import { getSiteContent } from "./api.js";
import { $, esc, safeUrl, initials } from "./utils.js";
import { emptyState } from "./ui.js";
import { reveal } from "./motion.js";

const grid = $("#team-grid");
const c = await getSiteContent();
const team = Array.isArray(c.team) ? c.team : [];
grid.innerHTML = team.length
  ? team.map((m) => {
      const p = safeUrl(m.photo);
      return `<article class="card" data-reveal>${p ? `<img class="avatar" style="width:72px;height:72px;margin-bottom:1rem" src="${esc(p)}" alt="${esc(m.name)}" loading="lazy" decoding="async">` : `<span class="avatar" style="width:72px;height:72px;margin-bottom:1rem" aria-hidden="true">${esc(initials(m.name))}</span>`}<h3>${esc(m.name)}</h3><span class="chip">${esc(m.role)}</span><p class="muted" style="margin-top:.8rem">${esc(m.bio || "")}</p></article>`;
    }).join("")
  : emptyState("Team profiles coming soon", "Meet the people behind Strutline Media — profiles are being added.", { href: "contact.html", label: "Say hello" });
reveal(grid);
