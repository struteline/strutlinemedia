import { getProject } from "./api.js";
import { $, esc, safeUrl, paragraphs, setMeta } from "./utils.js";
import { errorState } from "./ui.js";

const box = $("#case");
const slug = new URLSearchParams(location.search).get("slug") || "";
const notFound = (msg) => {
  box.innerHTML = `<a class="more" href="portfolio.html">← Back to portfolio</a><div style="margin-top:1.5rem">${errorState(msg)}</div>`;
};

try {
  const p = slug ? await getProject(slug) : null;
  if (!p) {
    notFound("We couldn't find that project. It may have been unpublished.");
  } else {
    setMeta({ title: `${p.title} — Strutline Media`, description: String(p.description || "").slice(0, 155) });
    const results = Array.isArray(p.results) ? p.results : [];
    const gallery = (Array.isArray(p.gallery) ? p.gallery : []).map(safeUrl).filter(Boolean);
    const thumb = safeUrl(p.thumbnail_url);
    box.innerHTML = `
      <a class="more" href="portfolio.html">← Back to portfolio</a>
      <span class="eyebrow" style="margin-top:1.5rem">${esc(p.category || "Case study")}${p.is_sample ? " · SAMPLE" : ""}</span>
      <h1>${esc(p.title)}</h1>
      <div class="cs-meta">
        <div><span>Client</span>${esc(p.client_name || "—")}</div>
        <div><span>Industry</span>${esc(p.industry || "—")}</div>
      </div>
      ${(p.services_provided || []).length ? `<div>${p.services_provided.map((s) => `<span class="chip">${esc(s)}</span>`).join(" ")}</div>` : ""}
      ${thumb ? `<img src="${esc(thumb)}" alt="${esc(p.title)}" style="margin-top:2rem;border-radius:18px;border:1px solid var(--line);width:100%;max-height:520px;object-fit:cover">` : ""}
      <div class="prose" style="margin-top:2rem">${paragraphs(p.description)}</div>
      ${p.results_verified && results.length ? `<h2 style="margin-top:2.5rem;font-size:1.6rem">Verified results</h2><div class="results-grid">${results.map((r) => `<div class="card result"><strong>${esc(r.value)}</strong><span class="muted">${esc(r.label)}</span></div>`).join("")}</div>` : ""}
      ${gallery.length ? `<div class="cs-gallery">${gallery.map((u, i) => `<img src="${esc(u)}" alt="${esc(p.title)} gallery image ${i + 1}" loading="lazy" decoding="async">`).join("")}</div>` : ""}
      <div class="glass cta-band" style="margin-top:3rem"><h2>Want results like this?</h2><div class="cta-row"><a class="btn btn-primary" href="contact.html?intent=audit">Get a Free Audit</a></div></div>`;
  }
} catch (e) {
  console.error(e);
  notFound("We couldn't load this project right now. Please refresh.");
}
