import { supabase, isConfigured } from "./supabase.js";
import { SERVICES, SAMPLE_PROJECTS } from "./data.js";

const AD_COLS = "id,business_name,category,logo_url,website_url,description,ad_image_url,whatsapp,ad_type,is_featured,created_at";
const REVIEW_COLS = "id,client_name,company,review,rating,photo_url,video_url,created_at";

export async function getServices() {
  if (!isConfigured) return SERVICES;
  const { data, error } = await supabase.from("services").select("*").eq("is_published", true).order("sort_order");
  if (error || !data?.length) return SERVICES;
  return data;
}

export async function getSiteContent() {
  if (!isConfigured) return {};
  const { data, error } = await supabase.from("site_content").select("key,value");
  if (error || !data) return {};
  return Object.fromEntries(data.map((r) => [r.key, r.value]));
}

export async function getProjects({ limit } = {}) {
  if (!isConfigured) return SAMPLE_PROJECTS.slice(0, limit || 99);
  let q = supabase.from("projects").select("*").eq("is_published", true)
    .order("sort_order").order("created_at", { ascending: false });
  if (limit) q = q.limit(limit);
  const { data, error } = await q;
  if (error) throw error;
  return data || [];
}

export async function getProject(slug) {
  if (!isConfigured) return SAMPLE_PROJECTS.find((p) => p.slug === slug) || null;
  const { data, error } = await supabase.from("projects").select("*").eq("slug", slug).eq("is_published", true).maybeSingle();
  if (error) throw error;
  return data;
}

export async function getReviews({ limit } = {}) {
  if (!isConfigured) return [];
  let q = supabase.from("reviews").select(REVIEW_COLS).eq("status", "approved").order("created_at", { ascending: false });
  if (limit) q = q.limit(limit);
  const { data, error } = await q;
  if (error) throw error;
  return data || [];
}

export async function getAds({ featuredOnly = false } = {}) {
  if (!isConfigured) return [];
  let q = supabase.from("advertisements").select(AD_COLS).eq("status", "approved").order("created_at", { ascending: false });
  if (featuredOnly) q = q.eq("is_featured", true);
  const { data, error } = await q;
  if (error) throw error;
  return data || [];
}
