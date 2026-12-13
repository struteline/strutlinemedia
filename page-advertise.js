import { supabase } from "./supabase.js";
import { getAds } from "./api.js";
import { setupForm } from "./forms.js";
import { uploadImage } from "./upload.js";
import { $, esc } from "./utils.js";
import { adCard, skeletons, emptyState, errorState } from "./ui.js";
import { reveal } from "./motion.js";

const TYPES = [["featured", "Featured Businesses"], ["sponsored", "Sponsored Listings"], ["spotlight", "Business Spotlight"]];
const live = $("#ads-live");
live.innerHTML = `<div class="grid grid-3">${skeletons(3)}</div>`;

try {
  const ads = await getAds();
  if (!ads.length) {
    live.innerHTML = `<div class="grid">${emptyState("No active placements yet", "Approved businesses will appear here. Be one of the first.", { href: "#submit", label: "Submit your business" })}</div>`;
  } else {
    live.innerHTML = TYPES.map(([t, label]) => {
      const list = ads.filter((a) => a.ad_type === t);
      return list.length ? `<h3 style="margin:1.5rem 0 1rem">${esc(label)}</h3><div class="grid grid-3">${list.map(adCard).join("")}</div>` : "";
    }).join("");
    reveal(live);
  }
} catch (e) {
  console.error(e);
  live.innerHTML = errorState("We couldn't load advertisements right now.");
}

const preset = new URLSearchParams(location.search).get("type");
if (preset) { const r = document.querySelector(`input[name="ad_type"][value="${CSS.escape(preset)}"]`); if (r) r.checked = true; }

setupForm($("#ad-form"), async (fd) => {
  const logo = fd.get("logo"), image = fd.get("ad_image");
  const [logo_url, ad_image_url] = await Promise.all([
    logo && logo.size ? uploadImage("submissions", logo) : null,
    image && image.size ? uploadImage("submissions", image) : null,
  ]);
  const { error } = await supabase.from("advertisements").insert({
    business_name: fd.get("business_name").trim(),
    category: fd.get("category"),
    website_url: fd.get("website_url").trim(),
    contact_email: fd.get("contact_email").trim(),
    whatsapp: fd.get("whatsapp").trim(),
    description: fd.get("description").trim(),
    ad_type: fd.get("ad_type"),
    logo_url, ad_image_url,
  });
  if (error) throw error;
}, "Thank you! Your advertisement was submitted and is awaiting admin approval. It will not appear publicly until it has been approved.");
