import { getProject } from "./api.js";
import { $, esc, safeUrl, paragraphs, setMeta } from "./utils.js";
import { errorState } from "./ui.js";

const box = $("#case");

/** Turns a YouTube / Vimeo link into a privacy-friendly embed, or a direct MP4/WebM into a <video>. */
function videoHtml(url, title) {
  if (!url) return "";
  let u;
  try { u = new URL(url); } catch { return ""; }
  const host = u.hostname.replace(/^www\./, "");
  const wrap = (inner) => `<div class="video-wrap">${inner}</div>`;
  let id = "";
  if (host === "youtu.be") id = u.pathname.slice(1);
  else if (host === "youtube.com" || host === "m.youtube.com") id = u.searchParams.get("v") || (u.pathname.match(/\/(?:embed|shorts)\/([\w-]{6,})/) || [])[1] || "";
  if (/^[\w-]{6,}$/.test(id)) return wrap(`<iframe src="https://www.youtube-nocookie.com/embed/${esc(id)}" title="${esc(title)} video" loading="lazy" allow="accelerometer; encrypted-media; gyroscope; picture-in-picture; fullscreen" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe>`);
  if (host === "vimeo.com") { const v = u.pathname.match(/\/(\d+)/); if (v) return wrap(`<iframe src="https://player.vimeo.com/video/${v[1]}" title="${esc(title)} video" loading="lazy" allow="fullscreen; picture-in-picture" allowfullscreen></iframe>`); }
  if (/\.(mp4|webm)(\?|$)/i.test(u.pathname)) return wrap(`<video src="${esc(url)}" controls preload="metadata" playsinline></video>`);
  return `<p style="margin-top:1.5rem"><a class="btn btn-ghost" href="${esc(url)}" target="_blank" rel="noopener noreferrer">▶ Watch video</a></p>`;
}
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
    const video = videoHtml(safeUrl(p.video_url), p.title);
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
      ${video}
      <div class="prose" style="margin-top:2rem">${paragraphs(p.description)}</div>
      ${p.results_verified && results.length ? `<h2 style="margin-top:2.5rem;font-size:1.6rem">Verified results</h2><div class="results-grid">${results.map((r) => `<div class="card result"><strong>${esc(r.value)}</strong><span class="muted">${esc(r.label)}</span></div>`).join("")}</div>` : ""}
      ${gallery.length ? `<div class="cs-gallery">${gallery.map((u, i) => `<img src="${esc(u)}" alt="${esc(p.title)} gallery image ${i + 1}" loading="lazy" decoding="async">`).join("")}</div>` : ""}
      <div class="glass cta-band" style="margin-top:3rem"><h2>Want results like this?</h2><div class="cta-row"><a class="btn btn-primary" href="contact.html?intent=audit">Get a Free Audit</a></div></div>`;
  }
} catch (e) {
  console.error(e);
  notFound("We couldn't load this project right now. Please refresh.");
}
