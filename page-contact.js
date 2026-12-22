import { supabase } from "./supabase.js";
import { getServices, getSiteContent, getReviews } from "./api.js";
import { setupForm } from "./forms.js";
import { $, safeUrl } from "./utils.js";
import { DEFAULT_SOCIALS } from "./data.js";
import { renderSocials } from "./layout.js";
import { reviewCard } from "./ui.js";

const form = $("#contact-form");
const params = new URLSearchParams(location.search);

if (params.get("intent") === "audit") {
  $("#service").value = "Free marketing audit";
  if (!$("#message").value) $("#message").value = "I'd like a free marketing audit for my business.";
}

// Service page → simplified dropdown group
const GROUP = {
  "meta-ads": "Ads & Lead Generation (Meta / Google)", "google-ads": "Ads & Lead Generation (Meta / Google)", "lead-generation": "Ads & Lead Generation (Meta / Google)",
  "seo": "SEO & Content", "content-marketing": "SEO & Content",
  "social-media": "Social Media",
  "graphic-design": "Design & Video", "video-ads": "Design & Video",
  "landing-pages": "Landing Page / CRO", "conversion-optimization": "Landing Page / CRO",
};
const slug = params.get("service");
if (slug && GROUP[slug]) $("#service").value = GROUP[slug];

// Editable extras: booking link, reply-time note, social icons, one real approved review
getSiteContent().then((c) => {
  const book = safeUrl(c.booking_url);
  if (book) { const a = $("#book-call"); a.href = book; a.hidden = false; $("#book-note").hidden = false; }
  const note = (c.response_note || "").trim();
  if (note) { const p = $("#response-note"); p.textContent = note; p.hidden = false; }
  renderSocials($("#contact-social"), Array.isArray(c.socials) ? c.socials : DEFAULT_SOCIALS);
}).catch(() => renderSocials($("#contact-social"), DEFAULT_SOCIALS));

getReviews({ limit: 1 }).then((r) => { if (r.length) $("#contact-review").innerHTML = reviewCard(r[0]); }).catch(() => {});

setupForm(form, async (fd) => {
  const row = {
    name: fd.get("name").trim(),
    email: fd.get("email").trim(),
    phone: (fd.get("phone") || "").trim() || null,
    service: fd.get("service"),
    message: fd.get("message").trim(),
  };
  const budget = fd.get("budget") || null, website = (fd.get("website") || "").trim() || null;
  let { error } = await supabase.from("contact_messages").insert({ ...row, budget, website });
  if (error && /budget|website|column|schema cache/i.test(error.message || "")) {
    // Database not updated yet (contact-update.sql): keep the lead by folding the extra info into the message.
    const extra = [budget && `Monthly ad budget: ${budget}`, website && `Website/Instagram: ${website}`].filter(Boolean).join("\n");
    ({ error } = await supabase.from("contact_messages").insert({ ...row, message: extra ? `${row.message}\n\n${extra}` : row.message }));
  }
  if (error) throw error;
}, "Thanks! Your message has been sent. We'll get back to you soon.");
