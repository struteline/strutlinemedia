import { supabase } from "./supabase.js";
import { getReviews } from "./api.js";
import { setupForm } from "./forms.js";
import { uploadImage } from "./upload.js";
import { $ } from "./utils.js";
import { reviewCard, skeletons, emptyState, errorState } from "./ui.js";
import { reveal } from "./motion.js";

const grid = $("#reviews-grid");
grid.innerHTML = skeletons(3);
try {
  const reviews = await getReviews();
  grid.innerHTML = reviews.length
    ? reviews.map(reviewCard).join("")
    : emptyState("No reviews yet", "Approved client reviews will appear here. Worked with us? Be the first to share your experience.", { href: "#write", label: "Write a review" });
  reveal(grid);
} catch (e) {
  console.error(e);
  grid.innerHTML = errorState("We couldn't load reviews right now. Please refresh.");
}

setupForm($("#review-form"), async (fd) => {
  const photo = fd.get("photo");
  const photo_url = photo && photo.size ? await uploadImage("submissions", photo) : null;
  const video = (fd.get("video_url") || "").trim();
  const { error } = await supabase.from("reviews").insert({
    client_name: fd.get("client_name").trim(),
    company: fd.get("company").trim(),
    review: fd.get("review").trim(),
    rating: Number(fd.get("rating")),
    photo_url,
    video_url: video || null,
  });
  if (error) throw error;
}, "Thank you! Your review was submitted and will be published after it has been approved.");
