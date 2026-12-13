import { getServices } from "./api.js";
import { $, esc } from "./utils.js";
import { errorState } from "./ui.js";
import { reveal } from "./motion.js";

const arr = (v) => (Array.isArray(v) ? v : []);

try {
  const services = await getServices();
  $("#svc-nav").innerHTML = services.map((s) => `<a href="#${esc(s.slug)}">${esc(s.title)}</a>`).join("");
  $("#svc-list").innerHTML = services.map((s, i) => `
    <article class="glass svc-block" id="${esc(s.slug)}" data-reveal>
      <span class="num">${String(i + 1).padStart(2, "0")}</span>
      <h2 style="font-size:1.9rem">${esc(s.title)}</h2>
      <p class="lead">${esc(s.description)}</p>
      <div class="cols">
        <div><h4>Benefits</h4><ul class="benefits">${arr(s.benefits).map((b) => `<li>${esc(b)}</li>`).join("")}</ul></div>
        <div><h4>Our process</h4><ol>${arr(s.process).map((p) => `<li>${esc(p)}</li>`).join("")}</ol></div>
      </div>
      <div class="cta-row"><a class="btn btn-primary" href="contact.html?service=${encodeURIComponent(s.slug)}">Inquire about ${esc(s.title)}</a></div>
    </article>`).join("");
  reveal($("#svc-list"));
  if (location.hash) setTimeout(() => document.getElementById(decodeURIComponent(location.hash.slice(1)))?.scrollIntoView(), 100);
} catch (e) {
  console.error(e);
  $("#svc-list").innerHTML = errorState("We couldn't load services right now. Please refresh.");
}
