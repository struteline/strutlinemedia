import { supabase, isConfigured } from "./supabase.js";
import { esc, safeUrl, slugify, fmtDate, digits, $, $$ } from "./utils.js";
import { SERVICES, CONTENT_DEFAULTS, FAQS } from "./data.js";
import { uploadImage, uploadVideo } from "./upload.js";

const loginView = $("#login"), appView = $("#app"), panel = $("#panel"), editor = $("#editor");
let current = "ads";
let adFilter = "all", reviewFilter = "all";

/* ---------- helpers ---------- */
function toast(msg, type = "ok") {
  const t = $("#toast");
  t.textContent = msg; t.className = `toast show ${type}`;
  clearTimeout(toast.t); toast.t = setTimeout(() => (t.className = "toast"), 3500);
}
async function run(fn, okMsg) {
  try { await fn(); if (okMsg) toast(okMsg); await show(current); }
  catch (e) { console.error(e); toast(e.message || "Action failed", "error"); }
}
const must = ({ error, data }) => { if (error) throw error; return data; };
const badge = (s) => `<span class="badge ${esc(s)}">${esc(s)}</span>`;
const btn = (label, attrs, cls = "btn-ghost") => `<button class="btn ${cls} btn-sm" type="button" ${attrs}>${label}</button>`;
const img = (u) => { const s = safeUrl(u); return s ? `<a href="${esc(s)}" target="_blank" rel="noopener noreferrer"><img class="pv" src="${esc(s)}" alt="" loading="lazy"></a>` : ""; };
const link = (u, label) => { const s = safeUrl(u); return s ? `<a href="${esc(s)}" target="_blank" rel="noopener noreferrer">${esc(label || s)}</a>` : "—"; };

/* ---------- auth ---------- */
async function isAdmin() {
  const { data } = await supabase.from("admins").select("user_id").maybeSingle();
  return Boolean(data);
}
function showLogin(msg) {
  appView.hidden = true; loginView.hidden = false;
  if (msg) { const s = $("[data-status]", loginView); s.className = "status show error"; s.textContent = msg; }
}
async function showApp() {
  loginView.hidden = true; appView.hidden = false;
  await show(current);
}

/* ---------- tabs ---------- */
const TABS = {
  ads: () => adsPanel(false), featured: () => adsPanel(true), portfolio: () => listPanel("projects"),
  reviews: reviewsPanel, inquiries: inquiriesPanel, services: () => listPanel("services"), content: contentPanel,
};
$$("[data-tab]").forEach((b) => b.addEventListener("click", () => show(b.dataset.tab)));

async function show(tab) {
  current = tab;
  $$("[data-tab]").forEach((b) => b.setAttribute("aria-current", String(b.dataset.tab === tab)));
  panel.innerHTML = '<div class="card skeleton"></div>';
  try { panel.innerHTML = await TABS[tab](); }
  catch (e) { console.error(e); panel.innerHTML = `<div class="status show error">Couldn't load data: ${esc(e.message)}</div>`; }
}

const bar = (title, extra = "") => `<div class="admin-bar"><h1>${esc(title)}</h1><div class="acts">${extra}</div></div>`;
const none = (t) => `<div class="empty glass"><p class="muted">${esc(t)}</p></div>`;

/* ---------- panels ---------- */
async function adsPanel(featuredMode) {
  let q = supabase.from("advertisements").select("*").order("created_at", { ascending: false });
  if (featuredMode) q = q.eq("status", "approved");
  let rows = must(await q);
  if (!featuredMode && adFilter !== "all") rows = rows.filter((r) => r.status === adFilter);
  const filter = featuredMode ? "" : `<select id="ad-filter" aria-label="Filter by status">${["all", "pending", "approved", "rejected"].map((s) => `<option ${s === adFilter ? "selected" : ""}>${s}</option>`).join("")}</select>`;
  const head = bar(featuredMode ? "Featured businesses" : "Advertisement submissions", filter);
  const intro = featuredMode ? `<p class="muted">Approved businesses you mark as featured appear in the “Featured Businesses” section on the homepage.</p>` : "";
  if (!rows.length) return head + intro + none(featuredMode ? "No approved advertisements yet." : "No submissions match this filter.");
  return head + intro + rows.map((a) => `
    <article class="glass row-card">
      <div class="top"><div><strong>${esc(a.business_name)}</strong> <span class="chip">${esc(a.ad_type)}</span> ${badge(a.status)} ${a.is_featured ? '<span class="chip">★ On homepage</span>' : ""}</div><span class="muted">${fmtDate(a.created_at)}</span></div>
      <div class="kv"><b>Category:</b> ${esc(a.category)} · <b>Email:</b> <a href="mailto:${esc(a.contact_email)}">${esc(a.contact_email)}</a> · <b>WhatsApp:</b> ${esc(a.whatsapp)} · <b>Website:</b> ${link(a.website_url)}</div>
      <p class="muted" style="margin:0">${esc(a.description)}</p>
      <div>${img(a.logo_url)} ${img(a.ad_image_url)}</div>
      <div class="acts">
        ${a.status !== "approved" ? btn("Approve", `data-act="status" data-table="advertisements" data-id="${a.id}" data-value="approved"`, "btn-primary") : ""}
        ${a.status !== "rejected" ? btn("Reject", `data-act="status" data-table="advertisements" data-id="${a.id}" data-value="rejected"`) : ""}
        ${a.status === "approved" ? btn(a.is_featured ? "Remove from homepage" : "Feature on homepage", `data-act="toggle" data-table="advertisements" data-id="${a.id}" data-field="is_featured" data-value="${!a.is_featured}"`) : ""}
        ${btn("Delete", `data-act="delete" data-table="advertisements" data-id="${a.id}"`, "btn-danger")}
      </div></article>`).join("");
}

async function reviewsPanel() {
  let rows = must(await supabase.from("reviews").select("*").order("created_at", { ascending: false }));
  if (reviewFilter !== "all") rows = rows.filter((r) => r.status === reviewFilter);
  const filter = `<select id="review-filter" aria-label="Filter by status">${["all", "pending", "approved", "rejected"].map((s) => `<option ${s === reviewFilter ? "selected" : ""}>${s}</option>`).join("")}</select>`;
  if (!rows.length) return bar("Client reviews", filter) + none("No reviews match this filter.");
  return bar("Client reviews", filter) + rows.map((r) => `
    <article class="glass row-card">
      <div class="top"><div><strong>${esc(r.client_name)}</strong> · ${esc(r.company)} · <span class="stars">${"★".repeat(r.rating)}${"☆".repeat(5 - r.rating)}</span> ${badge(r.status)}</div><span class="muted">${fmtDate(r.created_at)}</span></div>
      <p style="margin:0">${esc(r.review)}</p>
      <div class="kv">${r.video_url ? `<b>Video:</b> ${link(r.video_url)}` : ""}</div>
      <div>${img(r.photo_url)}</div>
      <div class="acts">
        ${r.status !== "approved" ? btn("Approve", `data-act="status" data-table="reviews" data-id="${r.id}" data-value="approved"`, "btn-primary") : ""}
        ${r.status !== "rejected" ? btn("Reject", `data-act="status" data-table="reviews" data-id="${r.id}" data-value="rejected"`) : ""}
        ${btn("Delete", `data-act="delete" data-table="reviews" data-id="${r.id}"`, "btn-danger")}
      </div></article>`).join("");
}

async function inquiriesPanel() {
  const rows = must(await supabase.from("contact_messages").select("*").order("created_at", { ascending: false }));
  if (!rows.length) return bar("Contact inquiries") + none("No inquiries yet.");
  return bar("Contact inquiries") + rows.map((m) => `
    <article class="glass row-card">
      <div class="top"><div><strong>${esc(m.name)}</strong> ${m.is_read ? "" : '<span class="badge pending">New</span>'} <span class="chip">${esc(m.service || "General")}</span></div><span class="muted">${fmtDate(m.created_at)}</span></div>
      <div class="kv"><a href="mailto:${esc(m.email)}">${esc(m.email)}</a>${m.phone ? ` · <a href="tel:${esc(m.phone)}">${esc(m.phone)}</a>${digits(m.phone) ? ` · <a href="https://wa.me/${digits(m.phone)}" target="_blank" rel="noopener noreferrer">WhatsApp</a>` : ""}` : ""}</div>
      ${m.budget || m.website ? `<div class="kv">${m.budget ? `<b>Budget:</b> ${esc(m.budget)}` : ""}${m.budget && m.website ? " · " : ""}${m.website ? `<b>Website/Instagram:</b> ${/^https?:/i.test(m.website) ? link(m.website) : esc(m.website)}` : ""}</div>` : ""}
      <p style="margin:0;white-space:pre-wrap">${esc(m.message)}</p>
      <div class="acts">${btn(m.is_read ? "Mark unread" : "Mark read", `data-act="toggle" data-table="contact_messages" data-id="${m.id}" data-field="is_read" data-value="${!m.is_read}"`)}${btn("Delete", `data-act="delete" data-table="contact_messages" data-id="${m.id}"`, "btn-danger")}</div>
    </article>`).join("");
}

async function listPanel(table) {
  const label = table === "projects" ? "Portfolio projects" : "Services";
  const rows = must(await supabase.from(table).select("*").order("sort_order").order("created_at", { ascending: false }));
  const add = btn("+ New", `data-act="new" data-table="${table}"`, "btn-primary");
  const imp = table === "services" && !rows.length ? btn("Import default services", 'data-act="import-services"') : "";
  const head = bar(label, imp + add);
  const note = table === "services" && !rows.length ? `<p class="muted">No services in the database yet, so the site is showing built-in defaults. Import them to edit.</p>` : "";
  if (!rows.length) return head + note + none("Nothing here yet.");
  return head + rows.map((r) => `
    <article class="glass row-card">
      <div class="top"><div><strong>${esc(r.title)}</strong> <span class="chip">/${esc(r.slug)}</span> ${r.is_published ? '<span class="badge approved">published</span>' : '<span class="badge pending">draft</span>'}</div><span class="muted">order ${r.sort_order}</span></div>
      <div class="acts">${btn("Edit", `data-act="edit" data-table="${table}" data-id="${r.id}"`)}
        ${btn(r.is_published ? "Unpublish" : "Publish", `data-act="toggle" data-table="${table}" data-id="${r.id}" data-field="is_published" data-value="${!r.is_published}"`)}
        ${btn("Delete", `data-act="delete" data-table="${table}" data-id="${r.id}"`, "btn-danger")}</div></article>`).join("");
}

/* ---------- generic field engine ---------- */
const EDITORS = {
  projects: { label: "Project", bucket: "portfolio", defaults: { is_published: true, sort_order: 0 }, fields: [
    { n: "title", l: "Title", t: "text", req: 1 },
    { n: "slug", l: "URL slug (auto-filled from title)", t: "text" },
    { n: "client_name", l: "Client / business name", t: "text" },
    { n: "industry", l: "Industry", t: "text" },
    { n: "category", l: "Category (used by portfolio filters)", t: "text" },
    { n: "description", l: "Description (blank line = new paragraph)", t: "area" },
    { n: "services_provided", l: "Services provided (comma-separated)", t: "csv" },
    { n: "thumbnail_url", l: "Thumbnail", t: "image" },
    { n: "video_url", l: "Video — paste a YouTube/Vimeo link OR upload an MP4 below (max 50 MB)", t: "video" },
    { n: "gallery", l: "Gallery image URLs (one per line) — add files below to upload", t: "gallery" },
    { n: "results", l: "Results — one per line: Label | Value", t: "kv" },
    { n: "results_verified", l: "I confirm these results are verified and may be shown publicly", t: "check" },
    { n: "sort_order", l: "Sort order (lower first)", t: "num" },
    { n: "is_published", l: "Published", t: "check" },
  ] },
  services: { label: "Service", defaults: { is_published: true, sort_order: 0 }, fields: [
    { n: "title", l: "Title", t: "text", req: 1 },
    { n: "slug", l: "URL slug (auto-filled from title)", t: "text" },
    { n: "summary", l: "Short summary", t: "text", req: 1 },
    { n: "description", l: "Description", t: "area", req: 1 },
    { n: "benefits", l: "Benefits (one per line)", t: "lines" },
    { n: "process", l: "Process steps (one per line)", t: "lines" },
    { n: "sort_order", l: "Sort order (lower first)", t: "num" },
    { n: "is_published", l: "Published", t: "check" },
  ] },
};
const CONTENT_FIELDS = [
  { n: "hero_headline", l: "Hero headline", t: "text" },
  { n: "hero_subheadline", l: "Hero subheadline", t: "area" },
  { n: "intro_title", l: "Agency intro title", t: "text" },
  { n: "intro_text", l: "Agency intro text", t: "area" },
  { n: "final_cta_title", l: "Final CTA title", t: "text" },
  { n: "final_cta_text", l: "Final CTA text", t: "area" },
  { n: "booking_url", l: "Booking link (Calendly or Cal.com, https://…) — shows a “Book a 20-min call” button on the Contact page. Leave empty to hide.", t: "text" },
  { n: "response_note", l: "Reply-time note on the Contact page (example: We reply within 24 hours). Leave empty to hide.", t: "text" },
  { n: "socials", l: "Social links — one per line: Facebook | https://facebook.com/yourpage  (also Instagram, LinkedIn, YouTube)", t: "kv" },
  { n: "faqs", l: "FAQ — one per line: Question | Answer", t: "qa" },
  { n: "team", l: "Team (About page) — one per line: Name | Role | Bio | Photo URL (optional)", t: "team" },
];

const toLines = (a) => (Array.isArray(a) ? a : []);
function toInput(f, v) {
  switch (f.t) {
    case "csv": return toLines(v).join(", ");
    case "lines": case "gallery": return toLines(v).join("\n");
    case "kv": return toLines(v).map((x) => `${x.label} | ${x.value}`).join("\n");
    case "qa": return toLines(v).map((x) => `${x.q} | ${x.a}`).join("\n");
    case "team": return toLines(v).map((x) => [x.name, x.role, x.bio, x.photo].filter((p, i) => i < 3 || p).join(" | ")).join("\n");
    default: return v ?? "";
  }
}
function fieldHtml(f, v) {
  const id = `f_${f.n}`, lab = `<label for="${id}">${esc(f.l)}${f.req ? " *" : ""}</label>`;
  if (f.t === "check") return `<div class="field"><label><input type="checkbox" id="${id}" name="${f.n}" ${v ? "checked" : ""} style="width:auto"> ${esc(f.l)}</label></div>`;
  if (f.t === "num") return `<div class="field">${lab}<input id="${id}" name="${f.n}" type="number" value="${esc(v ?? 0)}"></div>`;
  if (["area", "lines", "kv", "qa", "team", "gallery", "csv"].includes(f.t)) {
    const tool = f.t === "team" ? `<div class="photo-tool"><label for="team-photo-input">Upload a team photo to get its link</label><input type="file" id="team-photo-input" accept="image/jpeg,image/png,image/webp"><input id="team-photo-url" readonly placeholder="Photo link will appear here — copy it into the member's line after the last |" aria-label="Uploaded photo link"><span class="hint" id="team-photo-msg"></span></div>` : "";
    const extra = tool ? tool : f.t === "gallery" ? `<input type="file" name="${f.n}__file" accept="image/jpeg,image/png,image/webp" multiple aria-label="Upload gallery images">` : "";
    return `<div class="field">${lab}<textarea id="${id}" name="${f.n}" ${f.req ? "required" : ""} style="min-height:${f.t === "area" ? 120 : 90}px">${esc(toInput(f, v))}</textarea>${extra}</div>`;
  }
  const extra = f.t === "video" ? `<input type="file" name="${f.n}__file" accept="video/mp4,video/webm" aria-label="Upload video">` : f.t === "image" ? `<input type="file" name="${f.n}__file" accept="image/jpeg,image/png,image/webp" aria-label="Upload ${esc(f.l)}">` : "";
  return `<div class="field">${lab}<input id="${id}" name="${f.n}" value="${esc(v ?? "")}" ${f.req ? "required" : ""} maxlength="400">${extra}</div>`;
}
const splitLines = (s) => s.split("\n").map((x) => x.trim()).filter(Boolean);
function readField(f, form) {
  const el = form.elements[f.n];
  const v = f.t === "check" ? el.checked : el.value;
  switch (f.t) {
    case "check": return v;
    case "num": return Number(v) || 0;
    case "csv": return v.split(",").map((x) => x.trim()).filter(Boolean);
    case "lines": return splitLines(v);
    case "gallery": return splitLines(v).map(safeUrl).filter(Boolean);
    case "kv": return splitLines(v).map((l) => { const [label, ...r] = l.split("|"); return { label: label.trim(), value: r.join("|").trim() }; }).filter((x) => x.label && x.value);
    case "qa": return splitLines(v).map((l) => { const [q, ...r] = l.split("|"); return { q: q.trim(), a: r.join("|").trim() }; }).filter((x) => x.q && x.a);
    case "team": return splitLines(v).map((l) => { const [name, role = "", bio = "", photo = ""] = l.split("|").map((x) => x.trim()); return { name, role, bio, photo: safeUrl(photo) }; }).filter((x) => x.name);
    case "image": case "video": return safeUrl(v.trim()) || null;
    default: return v.trim();
  }
}

/* ---------- editor dialog ---------- */
async function openEditor(table, id) {
  const cfg = EDITORS[table];
  let row = { ...cfg.defaults };
  if (id) row = must(await supabase.from(table).select("*").eq("id", id).single());
  editor.innerHTML = `<form id="editor-form" novalidate>
    <h2 id="editor-title" style="margin:0">${id ? "Edit" : "New"} ${cfg.label.toLowerCase()}</h2>
    ${cfg.fields.map((f) => fieldHtml(f, row[f.n])).join("")}
    <div class="status" data-status role="alert"></div>
    <div class="acts" style="display:flex;gap:.6rem;justify-content:flex-end">
      <button class="btn btn-ghost" type="button" id="editor-cancel">Cancel</button>
      <button class="btn btn-primary" type="submit">Save</button></div></form>`;
  editor.showModal();
  const form = $("#editor-form");
  $("#editor-cancel").addEventListener("click", () => editor.close());
  const titleEl = form.elements.title, slugEl = form.elements.slug;
  titleEl.addEventListener("input", () => { if (!id && !slugEl.dataset.touched) slugEl.value = slugify(titleEl.value); });
  slugEl.addEventListener("input", () => (slugEl.dataset.touched = "1"));

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const status = $("[data-status]", form), submit = form.querySelector('button[type="submit"]');
    const fail = (m) => { status.className = "status show error"; status.textContent = m; };
    const data = {};
    for (const f of cfg.fields) {
      data[f.n] = readField(f, form);
      if (f.req && !data[f.n]) return fail(`“${f.l}” is required.`);
    }
    data.slug = slugify(data.slug || data.title);
    if (!data.slug) return fail("A URL slug is required.");
    submit.disabled = true; submit.textContent = "Saving…";
    try {
      for (const f of cfg.fields) {
        const fileInput = form.elements[`${f.n}__file`];
        if (!fileInput?.files?.length) continue;
        if (f.t === "image") data[f.n] = await uploadImage(cfg.bucket, fileInput.files[0]);
        if (f.t === "video") { submit.textContent = "Uploading video…"; data[f.n] = await uploadVideo(cfg.bucket, fileInput.files[0]); }
        if (f.t === "gallery") for (const file of fileInput.files) data[f.n].push(await uploadImage(cfg.bucket, file));
      }
      const res = id ? await supabase.from(table).update(data).eq("id", id) : await supabase.from(table).insert(data);
      if (res.error) throw res.error;
      editor.close(); toast("Saved"); await show(current);
    } catch (err) {
      console.error(err);
      fail(err.code === "23505" ? "That URL slug is already in use." : err.userMessage || err.message || "Save failed.");
    } finally { submit.disabled = false; submit.textContent = "Save"; }
  });
}

/* ---------- homepage content ---------- */
async function contentPanel() {
  const rows = must(await supabase.from("site_content").select("key,value"));
  const map = Object.fromEntries(rows.map((r) => [r.key, r.value]));
  const vals = { ...CONTENT_DEFAULTS, faqs: FAQS, ...map };
  return `${bar("Homepage & site content")}
  <p class="muted">Edit the text shown on the homepage, FAQ and About-page team section. Leave a field as-is to keep the default copy.</p>
  <form class="glass form" id="content-form" novalidate>${CONTENT_FIELDS.map((f) => fieldHtml(f, vals[f.n])).join("")}
    <div class="status" data-status role="status"></div><button class="btn btn-primary" type="submit">Save content</button></form>`;
}

/* ---------- global events ---------- */
panel.addEventListener("submit", (e) => {
  if (e.target.id !== "content-form") return;
  e.preventDefault();
  const form = e.target;
  run(async () => {
    const payload = CONTENT_FIELDS.map((f) => ({ key: f.n, value: readField(f, form), updated_at: new Date().toISOString() }));
    must(await supabase.from("site_content").upsert(payload, { onConflict: "key" }));
  }, "Content saved");
});

panel.addEventListener("change", async (e) => {
  if (e.target.id === "team-photo-input") {
    const file = e.target.files[0], msg = $("#team-photo-msg"), out = $("#team-photo-url");
    if (!file) return;
    msg.textContent = "Uploading…"; out.value = "";
    try {
      const url = await uploadImage("portfolio", file);
      out.value = url; out.select();
      let copied = false;
      try { await navigator.clipboard.writeText(url); copied = true; } catch { /* clipboard blocked */ }
      msg.textContent = copied ? "Done — link copied. Paste it at the end of the member's line, after the last |" : "Done — select the link above, copy it, and paste it at the end of the member's line, after the last |";
    } catch (err) {
      console.error(err);
      msg.textContent = err.userMessage || err.message || "Upload failed.";
    }
    return;
  }
  if (e.target.id === "ad-filter") { adFilter = e.target.value; show(current); }
  if (e.target.id === "review-filter") { reviewFilter = e.target.value; show(current); }
});

panel.addEventListener("click", (e) => {
  const b = e.target.closest("[data-act]");
  if (!b) return;
  const { act, table, id, value, field } = b.dataset;
  if (act === "new") openEditor(table, null);
  if (act === "edit") openEditor(table, id);
  if (act === "status") {
    run(async () => {
      const patch = { status: value };
      if (table === "advertisements") { patch.reviewed_at = new Date().toISOString(); if (value !== "approved") patch.is_featured = false; }
      must(await supabase.from(table).update(patch).eq("id", id));
    }, `Marked ${value}`);
  }
  if (act === "toggle") run(async () => must(await supabase.from(table).update({ [field]: value === "true" }).eq("id", id)), "Updated");
  if (act === "delete") {
    if (!confirm("Delete permanently? This cannot be undone.")) return;
    run(async () => must(await supabase.from(table).delete().eq("id", id)), "Deleted");
  }
  if (act === "import-services") {
    run(async () => must(await supabase.from("services").insert(SERVICES.map((s, i) => ({ ...s, sort_order: i, is_published: true })))), "Default services imported");
  }
});

/* ---------- start (runs last, after everything above is defined) ---------- */
if (!isConfigured) {
  loginView.hidden = false;
  $("#login-notice").innerHTML = `<div class="status show error">Supabase isn't configured. Add your URL and anon key to <code>config.js</code> (see README).</div>`;
  $("#login-form").hidden = true;
} else {
  const { data: { session } } = await supabase.auth.getSession();
  if (session && (await isAdmin())) await showApp();
  else { if (session) await supabase.auth.signOut(); showLogin(); }

  $("#login-form").addEventListener("submit", async (e) => {
    e.preventDefault();
    const fd = new FormData(e.target), b = e.target.querySelector("button");
    b.disabled = true;
    const { error } = await supabase.auth.signInWithPassword({ email: fd.get("email"), password: fd.get("password") });
    if (error) { showLogin("Invalid email or password."); b.disabled = false; return; }
    if (!(await isAdmin())) { await supabase.auth.signOut(); showLogin("This account is not authorized as an administrator."); b.disabled = false; return; }
    b.disabled = false; e.target.reset();
    await showApp();
  });
  $("#logout").addEventListener("click", async () => { await supabase.auth.signOut(); showLogin(); });
  supabase.auth.onAuthStateChange((ev) => { if (ev === "SIGNED_OUT") showLogin(); });
}

