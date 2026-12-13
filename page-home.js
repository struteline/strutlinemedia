import { getServices, getSiteContent, getProjects, getReviews, getAds } from "./api.js";
import { FAQS } from "./data.js";
import { $, $$, esc } from "./utils.js";
import { serviceCard, projectCard, reviewCard, adCard, skeletons, emptyState, errorState } from "./ui.js";
import { reveal } from "./motion.js";
import { splitText } from "./fx.js";

async function fill(sel, loader, render, empty) {
  const box = $(sel);
  box.innerHTML = skeletons(3);
  try {
    const items = await loader();
    box.innerHTML = items.length ? render(items) : empty;
    return items;
  } catch (e) {
    console.error(e);
    box.innerHTML = errorState("We couldn't load this right now. Please refresh to try again.");
    return [];
  } finally {
    reveal(box);
  }
}

function renderFaqs(list) {
  $("#faq-list").innerHTML = list.map((f) => `<details class="faq" data-reveal><summary>${esc(f.q)}</summary><div>${esc(f.a)}</div></details>`).join("");
  reveal($("#faq-list"));
}

getSiteContent().then((c) => {
  $$("[data-content]").forEach((el) => {
    const v = c[el.dataset.content];
    if (typeof v === "string" && v.trim() && v.trim() !== el.textContent.trim()) {
      el.textContent = v;
      if (el.hasAttribute("data-split")) { el.removeAttribute("data-split-done"); splitText(0); }
    }
  });
  renderFaqs(Array.isArray(c.faqs) && c.faqs.length ? c.faqs : FAQS);
});

fill("#services-grid", getServices, (items) => items.map(serviceCard).join(""), emptyState("No services yet", "Services will appear here soon."));

fill("#featured-projects", () => getProjects({ limit: 3 }), (items) => items.map(projectCard).join(""),
  emptyState("Projects coming soon", "Case studies will be published here as soon as they're ready.", { href: "contact.html", label: "Start a project" }));

fill("#home-reviews", () => getReviews({ limit: 3 }), (items) => items.map(reviewCard).join(""),
  emptyState("No reviews yet", "Verified client reviews appear here once they have been submitted and approved.", { href: "reviews.html", label: "Share your experience" }));

getAds({ featuredOnly: true }).then((ads) => {
  if (!ads.length) return;
  $("#featured-businesses-section").hidden = false;
  $("#featured-businesses").innerHTML = ads.slice(0, 6).map(adCard).join("");
  reveal($("#featured-businesses"));
}).catch((e) => console.error(e));
