// Use the existing message service field. Only known options can be selected by URL.
export const enquiryTopics = [
  { slug: "business-websites", label: "Business website", prompt: "Which services do you offer, and how should customers get in touch?" },
  { slug: "online-stores", label: "Online store", prompt: "What do you sell? Tell us about your catalogue, payments and delivery area." },
  { slug: "web-apps", label: "Web app or dashboard", prompt: "What task should the app handle? Who needs to view or approve it?" },
  { slug: "seo-and-maintenance", label: "Website maintenance or repair", prompt: "Share the public page URL, what needs fixing and whether you need ongoing help. Leave out passwords." },
  { slug: "seo-audit", label: "Technical SEO audit", prompt: "Which public URL should customers find, and what would they search for?" },
];

export function enquiryChoice(params, plans) {
  const plan = params.get("plan")?.trim().toLowerCase();
  const selected = plan && plans.find((item) => item.name.trim().toLowerCase() === plan);
  const topic = enquiryTopics.find((item) => item.slug === params.get("service"));
  return selected?.label || topic?.label || plans.find((item) => item.name === "Custom")?.label || "";
}
