import { CONFIG } from "./config.js";

export const $ = (s, r = document) => r.querySelector(s);
export const $$ = (s, r = document) => [...r.querySelectorAll(s)];

export function esc(v = "") {
  return String(v ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}

/** Only allow http(s) URLs to be rendered into href/src. */
export function safeUrl(u) {
  try {
    const x = new URL(String(u || ""));
    return /^https?:$/.test(x.protocol) ? x.href : "";
  } catch {
    return "";
  }
}

export const digits = (v) => String(v || "").replace(/\D/g, "");

export function stars(n) {
  const r = Math.max(0, Math.min(5, Number(n) || 0));
  return `<span class="stars" role="img" aria-label="${r} out of 5 stars">${"★".repeat(r)}${"☆".repeat(5 - r)}</span>`;
}

export function paragraphs(t = "") {
  return String(t)
    .split(/\n{2,}/)
    .filter((p) => p.trim())
    .map((p) => `<p>${esc(p.trim()).replace(/\n/g, "<br>")}</p>`)
    .join("");
}

export function slugify(s = "") {
  return String(s).toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 80);
}

export function initials(s = "") {
  return String(s).split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0].toUpperCase()).join("") || "S";
}

export function fmtDate(d) {
  try {
    return new Date(d).toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" });
  } catch {
    return "";
  }
}

export function waLink(text = "") {
  return text ? `${CONFIG.WHATSAPP_URL}?text=${encodeURIComponent(text)}` : CONFIG.WHATSAPP_URL;
}

export function setMeta({ title, description }) {
  if (title) document.title = title;
  if (description) document.querySelector('meta[name="description"]')?.setAttribute("content", description);
}
