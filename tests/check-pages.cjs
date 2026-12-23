// Run on a production build. Reads generated files only.
const fs = require("node:fs");
const path = require("node:path");
const assert = require("node:assert/strict");

const root = path.resolve(process.argv[2] || ".next", "server/app");
const sitemap = fs.readFileSync(path.join(root, "sitemap.xml.body"), "utf8");
const urls = [...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)].map((m) => new URL(m[1]));
const paths = new Set(urls.map((u) => u.pathname));
const titles = new Set();
const descriptions = new Set();
assert.equal(paths.size, urls.length, "Duplicate sitemap URL");
assert(paths.has("/") && paths.has("/pricing") && paths.has("/applications"));
for (const u of urls) {
  const route = u.pathname;
  assert.equal(u.origin, "https://www.dharmawebservice.in");
  assert(!/^\/(api|onboard)(\/|$)/.test(route));
  const html = fs.readFileSync(path.join(root, (route === "/" ? "index" : route) + ".html"), "utf8");
  const title = html.match(/<title>(.*?)<\/title>/)?.[1];
  const description = html.match(/name="description" content="(.*?)"/)?.[1];
  const canonical = html.match(/rel="canonical" href="(.*?)"/)?.[1];
  assert(title && !titles.has(title), route + " title");
  assert(description && !descriptions.has(description), route + " description");
  titles.add(title);
  descriptions.add(description);
  assert(canonical && new URL(canonical).href === u.href, route + " canonical");
  assert.equal((html.match(/<h1\b/g) || []).length, 1, route + " main heading");
  assert(!/name="robots" content="[^"]*noindex/.test(html), route + " indexing");
  assert(html.includes('property="og:image"'), route + " sharing image");
  if (route === "/") {
    const icons = html.match(/<link\b[^>]*\brel="icon"[^>]*>/g) || [];
    assert(icons.some((tag) => /href="\/favicon\.ico(?:\?[^"]*)?"/.test(tag)), "Homepage ICO fallback");
    assert(icons.some((tag) => /href="\/icon\.png(?:\?[^"]*)?"/.test(tag)), "Homepage PNG icon");
    const ico = fs.readFileSync(path.join(root, "favicon.ico.body"));
    const png = fs.readFileSync(path.join(root, "icon.png.body"));
    assert(ico.includes(png), "Rebuild the favicon with the current full-size PNG");
  }
  if (route.startsWith("/services/")) {
    const slug = route.split("/").pop();
    assert(html.includes(`href="/contact?service=${slug}"`), route + " enquiry link");
    if (slug === "seo-and-maintenance") {
      assert(html.includes('href="/contact?service=seo-audit"'), "Audit enquiry");
      assert(html.includes('href="/blog/website-maintenance-checklist"'), "Maintenance guide");
    }
  }
  if (route === "/contact") {
    assert(html.includes("Custom / Not sure"), "Neutral contact choice");
    assert(html.includes("Technical SEO audit"), "Audit choice");
  }
  for (const link of html.matchAll(/<a\b[^>]* href="(\/[^"? #]*)/g)) {
    assert(paths.has(link[1]), route + " links to " + link[1]);
  }
  for (const data of html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) {
    JSON.parse(data[1]);
  }
  for (const image of html.matchAll(/<img\b[^>]*>/g)) assert(image[0].includes("alt="), route + " image");
}
console.log("Checked " + urls.length + " sitemap pages, metadata, headings, links, alt attributes and JSON-LD.");
