import { getProjects } from "./api.js";
import { $, $$, esc } from "./utils.js";
import { projectCard, skeletons, emptyState, errorState } from "./ui.js";
import { reveal } from "./motion.js";

const grid = $("#project-grid"), filters = $("#filters");
grid.innerHTML = skeletons(6);

try {
  const projects = await getProjects();
  if (!projects.length) {
    grid.innerHTML = emptyState("Portfolio coming soon", "Case studies will appear here once they're published.", { href: "contact.html", label: "Start a project" });
  } else {
    const cats = ["All", ...new Set(projects.map((p) => p.category).filter(Boolean))];
    const render = (cat) => {
      const list = cat === "All" ? projects : projects.filter((p) => p.category === cat);
      grid.innerHTML = list.map(projectCard).join("");
      reveal(grid);
    };
    if (cats.length > 2) {
      filters.innerHTML = cats.map((c, i) => `<button class="filter" type="button" aria-pressed="${i === 0}" data-cat="${esc(c)}">${esc(c)}</button>`).join("");
      filters.addEventListener("click", (e) => {
        const b = e.target.closest(".filter"); if (!b) return;
        $$(".filter", filters).forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
        render(b.dataset.cat);
      });
    }
    render("All");
  }
} catch (e) {
  console.error(e);
  grid.innerHTML = errorState("We couldn't load projects right now. Please refresh.");
}
