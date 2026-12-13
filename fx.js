import { esc } from "./utils.js";

const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
const fine = matchMedia("(hover: hover) and (pointer: fine)").matches;

/** Intro loader (first visit per session). Returns the delay (s) hero animations should wait. */
export function initPreloader() {
  if (reduce) return 0;
  try { if (sessionStorage.getItem("sl_pre")) return 0; sessionStorage.setItem("sl_pre", "1"); } catch { /* ignore */ }
  const el = document.createElement("div");
  el.id = "preloader";
  el.setAttribute("aria-hidden", "true");
  el.innerHTML = `<div class="pl-inner"><svg viewBox="0 0 32 32" class="pl-logo"><path d="M4 6h20l-4 6H4z M10 14h20l-4 6H10z M4 22h20l-4 6H4z"/></svg><span class="pl-word">STRUTLINE MEDIA</span><span class="pl-bar"><i></i></span></div>`;
  document.body.append(el);
  setTimeout(() => { el.classList.add("hide"); setTimeout(() => el.remove(), 800); }, 1400);
  return 1.2;
}

/** Wraps each word of [data-split] elements and animates it up from a mask. */
export function splitText(delay = 0) {
  const g = window.gsap;
  document.querySelectorAll("[data-split]:not([data-split-done])").forEach((el) => {
    const text = el.textContent.trim();
    if (!text) return;
    el.dataset.splitDone = "1";
    if (!g || reduce) return;
    el.setAttribute("aria-label", text);
    el.innerHTML = text.split(/\s+/).map((w) => `<span class="sw" aria-hidden="true"><span class="sw-i">${esc(w)}</span></span>`).join(" ");
    g.from(el.querySelectorAll(".sw-i"), { yPercent: 115, duration: 1.05, ease: "power4.out", stagger: 0.055, delay });
  });
}

function cursor() {
  const dot = Object.assign(document.createElement("div"), { className: "cursor-dot" });
  const ring = Object.assign(document.createElement("div"), { className: "cursor-ring" });
  [dot, ring].forEach((n) => { n.setAttribute("aria-hidden", "true"); document.body.append(n); });
  let x = -100, y = -100, rx = -100, ry = -100;
  addEventListener("pointermove", (e) => {
    x = e.clientX; y = e.clientY;
    dot.style.transform = `translate3d(${x}px,${y}px,0)`;
    ring.classList.toggle("hover", Boolean(e.target.closest?.("a,button,summary,label,input,select,textarea,.card")));
  }, { passive: true });
  document.addEventListener("pointerleave", () => { x = y = -100; });
  (function loop() {
    rx += (x - rx) * 0.16; ry += (y - ry) * 0.16;
    ring.style.transform = `translate3d(${rx}px,${ry}px,0)`;
    requestAnimationFrame(loop);
  })();
}

function tiltAndMagnet() {
  let lastCard = null, lastBtn = null;
  const resetBtn = (b) => { b.style.transform = ""; };
  addEventListener("pointermove", (e) => {
    const card = e.target.closest?.(".card:not(.skeleton)");
    if (lastCard && lastCard !== card) lastCard.style.transform = "";
    lastCard = card;
    if (card) {
      const r = card.getBoundingClientRect(), px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
      card.style.setProperty("--mx", `${px * 100}%`); card.style.setProperty("--my", `${py * 100}%`);
      card.style.transform = `perspective(900px) rotateX(${((0.5 - py) * 6).toFixed(2)}deg) rotateY(${((px - 0.5) * 8).toFixed(2)}deg) translateY(-4px)`;
    }
    const btn = e.target.closest?.(".btn-primary,.btn-ghost,.btn-wa");
    if (lastBtn && lastBtn !== btn) resetBtn(lastBtn);
    lastBtn = btn;
    if (btn) {
      const r = btn.getBoundingClientRect();
      btn.style.transform = `translate(${((e.clientX - r.left - r.width / 2) * 0.22).toFixed(1)}px,${((e.clientY - r.top - r.height / 2) * 0.3).toFixed(1)}px)`;
    }
  }, { passive: true });
  document.addEventListener("pointerleave", () => { if (lastCard) lastCard.style.transform = ""; if (lastBtn) resetBtn(lastBtn); });
}

export function initFx(delay = 0) {
  // Full-page 3D background
  const canvas = document.createElement("canvas");
  canvas.id = "bg-canvas";
  canvas.setAttribute("aria-hidden", "true");
  document.body.prepend(canvas);
  import("./scene.js").then((m) => m.initScene(canvas)).catch((e) => { console.warn("3D scene unavailable", e); canvas.classList.add("no-webgl"); });

  // Scroll progress bar
  const bar = document.createElement("div");
  bar.id = "scroll-progress";
  bar.setAttribute("aria-hidden", "true");
  document.body.append(bar);
  const upd = () => { const m = document.documentElement.scrollHeight - innerHeight; bar.style.transform = `scaleX(${m > 0 ? Math.min(1, scrollY / m) : 0})`; };
  addEventListener("scroll", upd, { passive: true }); upd();

  splitText(delay);
  if (fine && !reduce) { cursor(); tiltAndMagnet(); }
}
