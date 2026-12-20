// Server-side data access for the PUBLIC site.
// Every function is failure-safe: if Supabase is unreachable (or a table has
// not been created yet) the site falls back to built-in content instead of
// erroring. Pages that call these use ISR (`revalidate`) and the Vault calls
// revalidatePath after edits, so visitors never wait on the database.

import { productInfo } from "./products";
import { packageTerms } from "./pricing";
import { cache } from "react";
import { createClient } from "@supabase/supabase-js";
import { PLANS_FALLBACK, WORK_FALLBACK, WORK_DEFAULTS } from "./content";
import { safeImageUrl, sanitizeBlocks } from "./blocks";

const TIMEOUT_MS = 8000;

function client() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) return null;
  return createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
    global: {
      fetch: (input, init = {}) => fetch(input, { ...init, signal: AbortSignal.timeout(TIMEOUT_MS) }),
    },
  });
}

export function slugify(s = "") {
  return String(s)
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function publicLink(value) {
  if (typeof value !== "string") return "";
  try {
    const url = new URL(value);
    return ["https:", "http:"].includes(url.protocol) && !url.username && !url.password ? value.trim() : "";
  } catch {
    return "";
  }
}

const splitTags = (v) =>
  Array.isArray(v) ? v.filter(Boolean) : typeof v === "string" ? v.split(",").map((t) => t.trim()).filter(Boolean) : [];

/* ── Work (brands table) ─────────────────────────────────────── */
function normalizeBrand(row) {
  const slug = slugify(row.name);
  const d = WORK_DEFAULTS[slug] || {};
  const summary = (row.summary || "").trim() || d.summary || "";
  const tags = splitTags(row.tags);
  const blocks = sanitizeBlocks(row.blocks);
  return {
    id: row.id,
    slug,
    name: row.name,
    logo: safeImageUrl(row.logo_url || row.logo),
    url: publicLink(row.website_url || row.url),
    category: (row.category || "").trim() || d.category || "",
    summary,
    result: (row.result || "").trim(),
    caseStudy: (row.case_study || "").trim(),
    image: safeImageUrl(row.image_url) || d.image || "",
    tags: tags.length ? tags : d.tags || [],
    featured: !!row.featured,
    // A project gets its own page once it has a summary or any page sections.
    hasCase: !!summary || !!row.case_study?.trim() || blocks.length > 0,
    // Facts card + extra sections (managed in the Vault).
    client: (row.client_name || "").trim(),
    year: (row.year || "").trim(),
    timeline: (row.timeline || "").trim(),
    services: splitTags(row.services),
    blocks,
    // Where it shows up. Rows saved before the upgrade have no value, so they keep the old behaviour.
    showCard: row.show_card !== false,
    showLogo: row.show_logo !== false,
    showStack: row.show_stack !== false,
    isHero: row.is_hero === true,
  };
}

export const getWork = cache(async () => {
  try {
    const sb = client();
    if (sb) {
      const { data, error } = await sb
        .from("brands")
        .select("*")
        .eq("active", true)
        .order("display_order");
      if (!error && Array.isArray(data)) return data.map(normalizeBrand);
      if (error) console.error("[data] brands:", error.message);
    }
  } catch (err) {
    console.error("[data] brands failed:", err?.message || err);
  }
  return WORK_FALLBACK.map(normalizeBrand);
});

export async function getWorkBySlug(slug) {
  const all = await getWork();
  return all.find((w) => w.slug === slug) || null;
}

/* ── Applications (apps you have built) ──────────────────────── */
function normalizeApp(row) {
  const name = String(row.name || "").trim();
  const slug = slugify(row.slug || name);
  return {
    id: row.id,
    slug,
    name,
    tagline: (row.tagline || "").trim() || productInfo({ name, slug })?.purpose || "",
    description: (row.description || "").trim(),
    platform: (row.platform || "").trim(),
    status: (row.status || "Live").trim(),
    icon: safeImageUrl(row.icon_url),
    screenshots: Array.isArray(row.screenshots) ? row.screenshots.map(safeImageUrl).filter(Boolean) : [],
    tags: splitTags(row.tags),
    apkUrl: publicLink(row.apk_url),
    playUrl: publicLink(row.play_store_url),
    iosUrl: publicLink(row.app_store_url),
    webUrl: publicLink(row.website_url),
  };
}

// No built-in fallback on purpose: only apps you add in the Vault are shown.
export const getApplications = cache(async () => {
  try {
    const sb = client();
    if (sb) {
      const { data, error } = await sb
        .from("applications")
        .select("*")
        .eq("active", true)
        .order("display_order")
        .order("created_at");
      if (!error && data) return data.map(normalizeApp).filter((a) => a.name && a.slug);
      if (error) console.error("[data] applications:", error.message);
    }
  } catch (err) {
    console.error("[data] applications failed:", err?.message || err);
  }
  return [];
});

export async function getApplicationBySlug(slug) {
  const all = await getApplications();
  return all.find((a) => a.slug === slug) || null;
}

/* ── Packages ────────────────────────────────────────────────── */
function normalizePackage(row) {
  const { price, startingAt, service } = packageTerms(row);
  const original = row.original_price ? Number(row.original_price) : null;
  return {
    id: row.id,
    name: row.name,
    price,
    original: original && original > price ? original : null,
    badge: row.badge || null,
    desc: row.description || "",
    features: Array.isArray(row.features) ? row.features.filter(Boolean) : [],
    cta: row.cta || "Get started",
    popular: !!row.popular,
    service,
    startingAt,
  };
}

export const getPackages = cache(async () => {
  try {
    const sb = client();
    if (sb) {
      const { data, error } = await sb
        .from("packages")
        .select("*")
        .eq("active", true)
        .order("display_order");
      if (!error && Array.isArray(data)) return data.map(normalizePackage);
      if (error) console.error("[data] packages:", error.message);
    }
  } catch (err) {
    console.error("[data] packages failed:", err?.message || err);
  }
  return PLANS_FALLBACK;
});

/* ── Testimonials (real ones only; empty until added in the Vault) ── */
export const getTestimonials = cache(async () => {
  try {
    const sb = client();
    if (sb) {
      const { data, error } = await sb
        .from("testimonials")
        .select("id,name,role,text,display_order")
        .eq("active", true)
        .order("display_order");
      if (!error && data) return data;
      if (error) console.error("[data] testimonials:", error.message);
    }
  } catch (err) {
    console.error("[data] testimonials failed:", err?.message || err);
  }
  return [];
});

/* Options for the contact form's service dropdown. */
export async function getServiceOptions() {
  const plans = await getPackages();
  return [...plans.map(({ name, service }) => ({ name, label: service })), { name: "Custom", label: "Custom / Not sure" }];
}
