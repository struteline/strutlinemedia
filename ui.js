import { esc, safeUrl, stars, initials, digits } from "./utils.js";

export const skeletons = (n = 3) => Array.from({ length: n }, () => '<div class="card skeleton" aria-hidden="true"></div>').join("");

export const emptyState = (title, text, cta) =>
  `<div class="empty glass"><h3>${esc(title)}</h3><p class="muted">${esc(text)}</p>${cta ? `<a class="btn btn-primary" href="${esc(cta.href)}">${esc(cta.label)}</a>` : ""}</div>`;

export const errorState = (m) =>
  `<div class="empty glass" role="alert"><h3>Something went wrong</h3><p class="muted">${esc(m)}</p></div>`;

export function serviceCard(s, i) {
  return `<a class="card service-card" href="services.html#${esc(s.slug)}" data-reveal>
    <span class="num">${String(i + 1).padStart(2, "0")}</span>
    <h3>${esc(s.title)}</h3><p>${esc(s.summary)}</p><span class="more">Learn more →</span></a>`;
}

export function projectCard(p) {
  const href = `case-study.html?slug=${encodeURIComponent(p.slug)}`;
  const thumb = safeUrl(p.thumbnail_url);
  return `<a class="card project-card" href="${href}" data-reveal data-category="${esc(p.category || "")}">
    <div class="thumb">${thumb
      ? `<img src="${esc(thumb)}" alt="${esc(p.title)} thumbnail" loading="lazy" decoding="async">`
      : `<div class="thumb-ph" aria-hidden="true">${esc(initials(p.client_name || p.title))}</div>`}
      ${p.is_sample ? '<span class="badge sample">Sample</span>' : ""}</div>
    <div class="body"><span class="chip">${esc(p.industry || p.category || "Project")}</span>
    <h3>${esc(p.title)}</h3><p class="muted">${esc(p.client_name || "")}</p></div></a>`;
}

export function reviewCard(r) {
  const photo = safeUrl(r.photo_url), video = safeUrl(r.video_url);
  return `<article class="card review-card" data-reveal>
    ${stars(r.rating)}
    <blockquote>“${esc(r.review)}”</blockquote>
    ${video ? `<a class="more" href="${esc(video)}" target="_blank" rel="noopener noreferrer">▶ Watch video testimonial</a>` : ""}
    <div class="reviewer">
      ${photo ? `<img class="avatar" src="${esc(photo)}" alt="${esc(r.client_name)}" loading="lazy" decoding="async">` : `<span class="avatar" aria-hidden="true">${esc(initials(r.client_name))}</span>`}
      <div><strong>${esc(r.client_name)}</strong><br><span class="muted">${esc(r.company || "")}</span></div>
    </div></article>`;
}

export function adCard(a) {
  const site = safeUrl(a.website_url), wa = digits(a.whatsapp), img = safeUrl(a.ad_image_url), logo = safeUrl(a.logo_url);
  return `<article class="card ad-card ad-${esc(a.ad_type)}" data-reveal>
    ${img ? `<img class="ad-img" src="${esc(img)}" alt="${esc(a.business_name)} advertisement" loading="lazy" decoding="async">` : ""}
    <div class="body">
      <div class="ad-head">${logo ? `<img class="ad-logo" src="${esc(logo)}" alt="${esc(a.business_name)} logo" loading="lazy" decoding="async">` : `<span class="avatar ad-logo" aria-hidden="true">${esc(initials(a.business_name))}</span>`}
        <div><h3 style="margin:0">${esc(a.business_name)}</h3><span class="chip">${esc(a.category)}</span></div></div>
      <p class="muted">${esc(a.description)}</p>
      <div class="cta-row" style="margin-top:auto">
        ${site ? `<a class="btn btn-ghost btn-sm" href="${esc(site)}" target="_blank" rel="noopener noreferrer sponsored">Visit website</a>` : ""}
        ${wa ? `<a class="btn btn-ghost btn-sm" href="https://wa.me/${wa}" target="_blank" rel="noopener noreferrer">WhatsApp</a>` : ""}
      </div></div></article>`;
}
