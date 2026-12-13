import { supabase } from "./supabase.js";
import { getServices } from "./api.js";
import { setupForm } from "./forms.js";
import { $ } from "./utils.js";

const form = $("#contact-form");
const params = new URLSearchParams(location.search);

if (params.get("intent") === "audit") {
  $("#service").value = "Free marketing audit";
  if (!$("#message").value) $("#message").value = "I'd like a free marketing audit for my business.";
}
const slug = params.get("service");
if (slug) {
  const s = (await getServices()).find((x) => x.slug === slug);
  const opt = s && [...$("#service").options].find((o) => o.textContent === s.title);
  if (opt) $("#service").value = opt.value;
}

setupForm(form, async (fd) => {
  const { error } = await supabase.from("contact_messages").insert({
    name: fd.get("name").trim(),
    email: fd.get("email").trim(),
    phone: (fd.get("phone") || "").trim() || null,
    service: fd.get("service"),
    message: fd.get("message").trim(),
  });
  if (error) throw error;
}, "Thanks! Your message has been sent. We'll get back to you soon.");
