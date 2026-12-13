import { isConfigured } from "./supabase.js";
import { CONFIG } from "./config.js";

const IMG_TYPES = ["image/jpeg", "image/png", "image/webp"];

function fieldError(f) {
  if (f.dataset.hp !== undefined || f.type === "hidden" || f.type === "submit") return "";
  if (f.type === "radio") {
    const checked = f.form.querySelector(`[name="${f.name}"]:checked`);
    return f.required && !checked ? "Please choose an option." : "";
  }
  const isFile = f.type === "file";
  const v = isFile ? f.files[0] : (f.value || "").trim();
  if (f.required && !v) return "This field is required.";
  if (!v) return "";
  if (f.type === "email" && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) return "Enter a valid email address.";
  if (f.dataset.type === "url") {
    try { if (!/^https?:$/.test(new URL(v).protocol)) throw 0; } catch { return "Enter a full URL starting with https://"; }
  }
  if (f.dataset.type === "phone" && !/^\+?[0-9\s\-()]{7,20}$/.test(v)) return "Enter a valid phone number with country code.";
  if (!isFile && f.minLength > 0 && v.length < f.minLength) return `Please enter at least ${f.minLength} characters.`;
  if (isFile) {
    if (!IMG_TYPES.includes(v.type)) return "Use a JPG, PNG or WebP image.";
    if (v.size > 8 * 1024 * 1024) return "Image is too large (max 8 MB).";
  }
  return "";
}

export function validateForm(form) {
  let ok = true, first = null;
  form.querySelectorAll("[name]").forEach((f) => {
    const msg = fieldError(f);
    const err = form.querySelector(`[data-error-for="${f.name}"]`);
    if (err) err.textContent = msg;
    f.setAttribute("aria-invalid", msg ? "true" : "false");
    if (msg) { ok = false; first ??= f; }
  });
  first?.focus();
  return ok;
}

export function setStatus(el, type, msg) {
  if (!el) return;
  el.className = `status show ${type}`;
  el.textContent = msg;
}

export function setupForm(form, handler, successMsg) {
  if (!form) return;
  form.noValidate = true;
  const status = form.querySelector("[data-status]");
  const btn = form.querySelector('button[type="submit"]');
  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (form.querySelector("[data-hp]")?.value) { form.reset(); setStatus(status, "success", successMsg); return; } // bot trap
    if (!validateForm(form)) { setStatus(status, "error", "Please fix the highlighted fields and try again."); return; }
    if (!isConfigured) {
      setStatus(status, "error", `This form isn't connected to the database yet. Please contact us on WhatsApp (${CONFIG.PHONE}) or email ${CONFIG.EMAIL}.`);
      return;
    }
    const label = btn.textContent;
    btn.disabled = true; btn.textContent = "Sending…";
    setStatus(status, "loading", "Sending…");
    try {
      await handler(new FormData(form), form);
      form.reset();
      setStatus(status, "success", successMsg);
      status.scrollIntoView({ block: "nearest", behavior: "smooth" });
    } catch (err) {
      console.error(err);
      setStatus(status, "error", err.userMessage || "Something went wrong. Please try again, or contact us on WhatsApp.");
    } finally {
      btn.disabled = false; btn.textContent = label;
    }
  });
  form.addEventListener("input", (e) => {
    const f = e.target;
    if (f.name && f.getAttribute("aria-invalid") === "true") { const m = fieldError(f); const el = form.querySelector(`[data-error-for="${f.name}"]`); if (el) el.textContent = m; f.setAttribute("aria-invalid", m ? "true" : "false"); }
  });
}
