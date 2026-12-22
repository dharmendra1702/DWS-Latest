const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const { randomBytes, createHash } = require("node:crypto");
const { transformSync } = require("next/dist/compiled/babel/core");

// Compile the same application modules Next uses. Fail closed on any unmocked local dependencies.
function load(file, mocks = {}, env = {}) {
  const { code } = transformSync(fs.readFileSync(file, "utf8"), {
    babelrc: false, configFile: false,
    plugins: ["next/dist/compiled/babel/plugin-transform-modules-commonjs"],
  });
  const exports = {};
  const resolve = (id) => {
    if (Object.hasOwn(mocks, id)) return mocks[id];
    if (["next/server", "react", "jose"].includes(id)) return require(id);
    throw new Error("Unexpected dependency " + id);
  };
  new Function("require", "exports", "process", code)(resolve, exports, { env });
  return exports;
}

const pricing = load("lib/pricing.js");
const content = load("lib/content.js", { "./pricing": pricing });
const { enquiryChoice, enquiryTopics } = load("lib/enquiries.js");
const blocks = load("lib/blocks.js");
const request = (body) => new Request("https://example.test/", { method: "POST", body: JSON.stringify(body) });

test("Business has a starting price, preserves higher amounts and leaves other plans alone", () => {
  const original = Object.freeze({ name: "Business", price: 9999, service_label: "Full-Stack App (Business — ₹9999)" });
  assert.deepEqual(pricing.packageTerms(original), {
    price: 19999, startingAt: true, service: "Full-Stack App (Business — from ₹19,999)",
  });
  assert.equal(pricing.packageTerms({ ...original, price: "25000" }).price, 25000);
  assert.equal(pricing.packageTerms({ name: "Pro", price: 5999 }).startingAt, false);
  assert.deepEqual(content.PLANS_FALLBACK.map((p) => p.price), [2499, 5999, 19999]);
  assert(content.PLANS_FALLBACK[2].startingAt);
});

function publicData(rows) {
  const query = {
    select() { return this; }, eq() { return this; }, order() { return this; }, data: rows,
  };
  return load("lib/data.js", {
    "./products": load("lib/products.js"), "./pricing": pricing, "./content": content, "./blocks": blocks,
    "@supabase/supabase-js": { createClient: () => ({ from: () => query }) },
  }, { NEXT_PUBLIC_SUPABASE_URL: "https://example.test", SUPABASE_SERVICE_ROLE_KEY: "fixture" });
}

test("the default hero has a Kaivalya Builders image and case study without duplicating its card", async () => {
  const projects = await publicData(content.WORK_FALLBACK).getWork();
  const hero = projects.find((project) => project.slug === content.HERO_SLUG);
  assert.equal(hero.name, "Kaivalya Builders");
  assert.equal(hero.slug, "kaivalya-builders");
  assert.equal(hero.image, "/portfolio/kaivalya-v2.webp");
  assert.ok(fs.existsSync("public" + hero.image));
  assert.ok(hero.hasCase);
  assert.equal(hero.showCard, false);
  assert.ok(projects.some((project) => project.slug === "subio-foods" && project.showCard));
});

test("empty successful queries keep all packages and projects unpublished", async () => {
  const data = publicData([]);
  assert.deepEqual(await data.getPackages(), []);
  assert.deepEqual(await data.getWork(), []);
  assert.equal((await data.getServiceOptions()).length, 1);
});

test("contact selection uses the actual plan name, including when Pro contains Business", async () => {
  const options = await publicData([
    { name: "Pro", price: 5999, service_label: "Business Website (Pro)" },
    { name: "Business", price: 9999 },
  ]).getServiceOptions();
  assert.equal(options.find((o) => o.name === "Business").label, "Business Package — from ₹19,999");
});

test("each service and the audit lead to a distinct enquiry, including with no packages", async () => {
  const plans = await publicData([]).getServiceOptions();
  const choose = (slug) => enquiryChoice(new URLSearchParams({ service: slug }), plans);
  const labels = content.SERVICES.map((service) => choose(service.slug));
  assert.deepEqual(labels, ["Business website", "Web app or dashboard", "Online store", "Website maintenance or repair"]);
  assert.equal(choose("seo-audit"), "Technical SEO audit");
  assert(enquiryTopics.every((item) => item.prompt && item.label.length <= 120));
});

test("exact pricing links win, unknown values never become enquiry text", async () => {
  const options = await publicData([
    { name: "Pro", price: 5999, service_label: "Business Website (Pro)" },
    { name: "Business", price: 9999 },
  ]).getServiceOptions();
  const choose = (query) => enquiryChoice(new URLSearchParams(query), options);
  assert.equal(choose("plan=BUSINESS&service=online-stores"), "Business Package — from ₹19,999");
  assert.equal(choose("plan=pro"), "Business Website (Pro)");
  assert.equal(choose("plan=gone&service=web-apps"), "Web app or dashboard");
  for (const q of ["", "plan=Business+Website", "service=constructor", "service=bad&plan=unknown"]) {
    assert.equal(choose(q), "Custom / Not sure");
  }
});

test("service guides and case studies resolve to existing content", () => {
  const { getAllPosts, getPost } = load("lib/blog.js");
  const { projectWalkthroughs } = load("lib/project-walkthroughs.js");
  for (const service of content.SERVICES) {
    assert(getPost(service.planning.guide));
    assert(getAllPosts().some((post) => post.service === service.slug));
    for (const slug of service.planning.projects) assert(projectWalkthroughs[slug]?.length);
  }
});

test("project with only case study text gets a page and invalid URLs are ignored", async () => {
  const [project] = await publicData([{ name: "Example", case_study: "Details", website_url: "invalid", image_url: "https://%" }]).getWork();
  assert.equal(project.hasCase, true);
  assert.equal(project.url, "");
  assert.equal(project.image, "");
});

test("visits count distinct IPs across exactly 30 UTC days and keep lifetime totals", async () => {
  const { summarizeVisits } = load("lib/visits.js", { "./bots": load("lib/bots.js") });
  const row = { visitor_ip: "fixture", user_agent: "Mozilla/5.0 (Example browser)", page_path: "/", hit_count: 2, visit_date: "2026-03-01" };
  const stats = await summarizeVisits([
    row, { ...row, visit_date: "2026-02-28" }, { ...row, visit_date: "2026-01-30", visitor_ip: "older" },
    { ...row, visitor_ip: "second", visit_date: "2026-01-31" }, { ...row, user_agent: "testbot" },
  ], new Date("2026-03-01T23:00:00Z"));
  assert.equal(stats.daily.length, 30);
  assert.equal(stats.last30Unique, 2);
  assert.equal(stats.todayUnique, 1);
  assert.equal(stats.yesterdayUnique, 1);
  assert.equal(stats.totalHits, 8);
  assert.deepEqual(stats.topPages, [{ path: "/", count: 2 }]);
});

test("newsletter handles duplicate, validation, database and rate limit cases", async () => {
  const saved = new Set();
  let fail = false;
  const store = { from: () => ({ upsert: async ([{ email }], options) => {
    assert.equal(options.onConflict, "email");
    if (fail) return { error: { code: "MOCK", message: "internal" } };
    saved.add(email);
    return { error: null };
  } }) };
  const { POST } = load("app/api/newsletter/route.js", {
    "../../../lib/supabase": { getServiceClient: () => store },
    "../../../lib/ratelimit": load("lib/ratelimit.js"),
  });
  const post = (email) => POST(request({ email }));
  assert.equal((await post("bad")).status, 400);
  assert.equal((await post("x".repeat(200) + "@example.test")).status, 400);
  assert.deepEqual(await (await post(" A@EXAMPLE.TEST ")).json(), { ok: true });
  assert.equal((await post("a@example.test")).status, 200);
  assert.deepEqual([...saved], ["a@example.test"]);
  fail = true;
  const failure = await post("b@example.test");
  assert.equal(failure.status, 503);
  assert.doesNotMatch(await failure.text(), /internal/);
  assert.equal((await post("b@example.test")).status, 429);
});

test("Vault accepts signed admin sessions and requires a configured key", async () => {
  const session = load("lib/session.js", {}, { JWT_SECRET: randomBytes(32).toString("hex") });
  const token = await session.createToken();
  const claims = await session.verifyToken(token);
  assert.equal(claims.role, "admin");
  assert.equal(claims.exp - claims.iat, 43200);
  assert.equal(await load("lib/session.js").verifyToken(token), null);
});

test("APK upload fingerprint matches the selected bytes and is only displayed for own storage", async () => {
  const { inspectApk, apkDetails } = load("lib/apk.js");
  const bytes = Buffer.from([80, 75, 3, 4, 1, 2, 3]);
  const hash = await inspectApk(new Blob([bytes]));
  assert.equal(hash, createHash("sha256").update(bytes).digest("hex"));
  await assert.rejects(inspectApk(new Blob(["invalid"])));
  const host = "https://storage.example.test";
  const link = host + "/storage/v1/object/public/app-files/test-1234567890123-7-" + hash + ".apk";
  assert.equal(apkDetails(link, host).sha256, hash);
  assert.equal(apkDetails(link, "https://other.example.test"), null);
  assert.equal(apkDetails(host + "/old.apk", host), null);
});

test("transactions reject invalid amounts and dates and clear an empty deadline", async () => {
  let inserted;
  const db = { from: () => ({ insert: ([row]) => {
    inserted = row;
    return { select: () => ({ single: async () => ({ data: row }) }) };
  } }) };
  const { POST } = load("app/api/admin/transactions/route.js", {
    "@/lib/all-records": load("lib/all-records.js"),
    "../_util": { auth: async () => db, readJson: (r) => r.json(), bad: () => new Response(null, { status: 400 }) },
  });
  const submit = (amount, deadline) => POST(request({ client_name: "Fixture", amount, deadline }));
  assert.equal((await submit(-1, "")).status, 400);
  assert.equal((await submit(100, "2026-02-31")).status, 400);
  assert.equal((await submit(100.25, "")).status, 200);
  assert.equal(inserted.deadline, null);
  assert.equal(inserted.amount, 100.25);
});

test("visitor API handles short provider pages and deduplicates visitors across them", async () => {
  const row = { visitor_ip: "fixture", visit_date: new Date().toISOString().slice(0, 10),
    user_agent: "Mozilla/5.0 (Example browser)", page_path: "/", hit_count: 1 };
  const starts = [];
  const query = {
    select() { return this; }, order() { return this; },
    range(start) {
      starts.push(start);
      assert(start < 3);
      return { data: [row], count: start === 0 ? 3 : null };
    },
  };
  const route = load("app/api/admin/visits/route.js", {
    "../_util": { auth: async () => ({ from: () => query }) },
    "../../../../lib/visits": load("lib/visits.js", { "./bots": load("lib/bots.js") }),
  });
  const stats = await (await route.GET()).json();
  assert.deepEqual(starts, [0, 1, 2]);
  assert.equal(stats.todayUnique, 1);
  assert.equal(stats.totalHits, 3);
});

test("admin middleware checks browser origins and restricts subscriber access", async () => {
  const { NextRequest } = require("next/server");
  const { middleware } = load("middleware.js", { "./lib/session": { verifyToken: async () => null } });
  const site = "https://example.test";
  const login = (origin) => middleware(new NextRequest(site + "/api/admin/login", {
    method: "POST", headers: { origin, host: "example.test" },
  }));
  assert.equal((await login(site)).status, 200);
  assert.equal((await login("https://unrelated.test")).status, 403);
  assert.equal((await middleware(new NextRequest(site + "/api/admin/subscribers"))).status, 401);
});

test("product summaries require a real record and preserve Vault copy", async () => {
  const apps = await publicData([
    { id: "1", name: "Lipi" }, { id: "2", name: "Arthiq" },
    { id: "3", name: "OwnPath" }, { id: "4", name: "Lipi", tagline: "Custom copy" },
  ]).getApplications();
  assert.deepEqual(apps.map((a) => a.tagline), ["Notes and productivity", "Personal finance management", "Habits, routines and personal growth", "Custom copy"]);
  assert.deepEqual(await publicData([]).getApplications(), []);
});

test("release metadata is validated before rendering or publication", () => {
  const { validateRelease } = load("lib/releases.js");
  const version = { version: "QA", channel: "Stable", date: "2026-12-01", url: "https://example.test/a.apk" };
  const cleaned = validateRelease({ versions: [version, { ...version, channel: "Beta" }], privacy: "  fixture  " });
  assert.equal(cleaned.versions.length, 2);
  assert.equal(cleaned.privacy, "fixture");
  assert.equal(cleaned.terms, "");
  assert.throws(() => validateRelease({ versions: [version, version] }));
  assert.throws(() => validateRelease({ versions: [{ ...version, date: "2026-02-31" }] }));
  assert.throws(() => validateRelease({ versions: [{ ...version, url: "http://example.test" }] }));
  assert.throws(() => validateRelease({ versions: [], terms: "x".repeat(16001) }));
});

test("release handler writes only a validated storage file after authorization", async () => {
  const releases = load("lib/releases.js");
  const storage = load("lib/release-storage.js", { "./supabase": {}, "./releases": releases });
  const writes = [];
  const db = {
    from: (name) => {
      assert.equal(name, "applications");
      return { select: () => ({ eq: () => ({ maybeSingle: async () => ({ data: { id: "one" } }) }) }) };
    },
    storage: { from: (bucket) => ({ upload: async (file, data) => {
      writes.push([bucket, file, JSON.parse(data)]);
      return { error: null };
    } }) },
  };
  let allowed = false;
  const handler = load("app/api/admin/applications/releases/route.js", {
    "../../_util": {
      auth: async () => allowed ? db : null, unauthorized: () => new Response(null, { status: 401 }),
      bad: (_, status = 400) => new Response(null, { status }), readJson: (req) => req.json(), refreshSite() {},
    },
    "@/lib/release-storage": storage, "@/lib/releases": releases,
  });
  const publish = (id, details) => handler.PUT(request({ id, details }));
  assert.equal((await publish("one", {})).status, 401);
  allowed = true;
  assert.equal((await publish("../", {})).status, 404);
  assert.equal((await publish("one", {})).status, 400);
  assert.equal(writes.length, 0);
  assert.equal((await publish("one", { versions: [], privacy: "QA" })).status, 200);
  assert.deepEqual(writes, [["app-files", "releases/one.json", { privacy: "QA", terms: "", versions: [] }]]);
});

test("enquiry search respects status, notes and service", () => {
  const { matchesLead } = load("lib/records.js");
  const lead = { status: "read", service: "Business", notes: "Follow up" };
  assert(matchesLead(lead, " follow ", "all"));
  assert(matchesLead(lead, "BUSINESS", "read"));
  assert(!matchesLead(lead, "", "replied"));
});

test("record export includes all pages and reports errors instead of a partial list", async () => {
  const { allRecords } = load("lib/all-records.js");
  const request = (fail) => () => ({
    order() { return this; },
    range(start) { return start && fail ? { error: "fixture" } : { count: 3, data: [{ id: start }] }; },
  });
  assert.deepEqual((await allRecords(request(false))).data.map((r) => r.id), [0, 1, 2]);
  assert.deepEqual(await allRecords(request(true)), { error: "fixture" });
});
