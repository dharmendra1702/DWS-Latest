# DWS service enquiries and search review · 22 December 2026

The owner approved local Phase 2 implementation. The following changes build on the December 20 release. The existing database stayed disconnected. No migration, new subscription, live submission, commit, push or deployment was performed.

| ID | Previous behaviour | Decision and files | Verification |
|---|---|---|---|
| DWS-065 | General enquiries inherited the first package | ContactForm, LeadPopup, CtaBand and lib/enquiries.js preserve service intent and exact pricing links. General enquiries use a neutral choice. | All service links, audit submission to a mock, package selection and mobile popup checked |
| DWS-066 | Repair and audit requests shared a generic action | The existing SEO and maintenance service page now explains both scopes and has separate actions. | Links, canonical URL and guide checked |
| DWS-067 | Homepage headline did not name the local audience | Revised homepage copy with Bangalore and concrete customer actions. Existing hero selection stays in place. | Verified the local Kaivalya hero |
| DWS-068 | Package cards lacked a comparison by customer task | Pricing page now compares enquiries, checkout and login workflows. Prices still come from active plans. | Business link verified with ₹19,999 fixture |
| DWS-069 | Brief project examples | Expanded Kaivalya Builders and SSD Nursery in lib/project-walkthroughs.js. Existing custom project copy takes priority. | Both case links tested with sample content |
| DWS-070 | Articles could direct unrelated queries to the same form | Added an enquiry troubleshooting guide, expanded the cost guide, prioritized related articles and passed known services through project and article links. | Service and article links checked |
| DWS-071 | No offline comparison for two export periods | Added tools/search-review.html with separate optional qualified lead counts. | Sample page and query CSVs, missing rows, mismatched report types and mobile width checked |

The isolated production build and lint passed. All 20 regression tests passed. The local build included a sample SSD Nursery record. Its 29 sitemap pages passed the generated HTML checks and had no horizontal overflow in Chrome at 360, 768 and 1366 pixels. The live project and app list may differ. Real search and enquiry changes require comparable post-release data. The previously reported 404 remains unidentified.

---

# DWS release review · 20 December 2026

## Scope and decisions

The owner authorized local improvements, set the Business starting price to ₹19,999 and explicitly excluded the existing database. This pass used offline data and a separate loopback HTTP fixture. No database connection to the existing project, SQL execution, production upload, email, deployment, commit or push was part of the implementation.

| IDs | Previous behavior | Local change and affected areas | Status |
|---|---|---|---|
| DWS-001, 046 | Newsletter failures displayed success and subscriptions had no Vault list | Newsletter API and footer check storage results. Vault adds an authenticated, paginated, read-only Subscribers tab. | Tested locally |
| DWS-002 | Fresh installation omitted applications and visitor tables | Both SQL templates include visitor tracking and the new package seed. Fresh schema includes applications. README separates setup from upgrades. | Templates reviewed only, no SQL run |
| DWS-003–004 | Admin route list required manual expansion and session checks did not require an admin role | Shared verification in lib/session.js and middleware.js, explicit signing key and Vault path, browser origin checks, no-store responses and less database error detail. | Tested locally |
| DWS-006–007, 047 | Uploads trusted the file name or reported type, with no download digest | Image headers checked. New direct APK uploads record browser-computed SHA-256 and size in the file name. Application detail displays those values for matching storage URLs. | Unit and fixture checks only. Real uploads and package signatures unverified |
| DWS-010–011, 016 | Business fallback was ₹9,999, ambiguous dropdown matching could pick Pro and hidden sets could reappear | lib/pricing.js, lib/data.js, package cards, PackagesTab, contact form and metadata use consistent pricing. Higher configured Business amounts remain effective. Prices stay readable during card animation. | Tested with the legacy price, a higher price and empty results |
| DWS-012 | Analytics could miss rows, count a returning visitor several times and skip days | Admin visit API reads pages incrementally. lib/visits.js aggregates unique IPs over 30 UTC dates. Public tracking strips queries, rejects private paths and retries conflicting updates. | Tested with synthetic visits. IP counts are estimates |
| DWS-019, 023–026, 031–032 | Product discovery was mostly through navigation | Homepage displays up to three active products. About links to products and services. Application pages add support links and metadata. | Tested using an example app |
| DWS-027, 038–039, 050–053 | Repeated service copy, inconsistent price signals, weak links and artificial sitemap dates | Revised four service pages, planning guidance, reciprocal links to relevant guides and available projects including SSD Nursery, social previews, structured data and sitemap timestamps. Existing route paths retained. | Generated HTML checks passed |
| DWS-029–030, 041, 044 | Modal focus, failed requests and empty transaction deadlines needed handling | Vault UI traps and restores focus, supports Escape and reports errors. Transaction API filters fields and validates amounts, statuses and calendar dates. | Tested locally with synthetic records |
| DWS-055–058 | Limited repeatable testing and outdated setup notes | tests/regression.test.cjs, tests/check-pages.cjs, lint configuration and README verification instructions | Local verification complete. Publication pending |

## Follow-up implementation

The same local approval covers the following changes. The original production restrictions remain in effect.

| ID | Issue | Decision and files | Result |
|---|---|---|---|
| DWS-059 | Gaps in search guidance for prospective clients | Added three studio articles in lib/blog.js on preparing a Bangalore design brief, store checkout and replacing spreadsheets with a dashboard. Linked service and homepage content. Added optional Google verification in app/layout.js. | HTML checked. Google account work pending |
| DWS-060 | Desktop lead prompts interrupted mobile reading, and homepage links and images triggered extra requests | Adjusted LeadPopup, Header, ScrollMotion, WorkCard, homepage and globals.css. Kept the existing identity and manual enquiries. | Tested in Chrome and Lighthouse |
| DWS-061 | Case studies needed clearer walkthroughs | Added project-specific guidance in lib/project-walkthroughs.js and work detail pages including SSD Nursery. Custom content takes priority. | Simulated project routes checked. No client results added |
| DWS-062 | No per-app release history or policy editor | Added AppGallery, ReleaseEditor, lib/products.js, lib/releases.js, lib/release-storage.js and an authenticated release endpoint. Existing public object storage avoids a database change. | Validation, UI and reads tested with fixtures. Publication requires approved content and bucket access |
| DWS-063 | Hard to find leads and retrieve complete record lists | AdminPanel, lib/records.js, lib/all-records.js and admin routes add enquiry filters, pagination and local exports. Uses existing statuses. | Unit and browser checks passed. Exports contain private data |
| DWS-064 | npm audit initially reported 11 findings including a critical one | Updated package.json and lockfile, including Next.js and nested PostCSS. Chose compatible updates to avoid a major framework migration. | Isolated npm audit returned zero known vulnerabilities. Lint and build passed |

## Final local verification

- The isolated production build generated 57 Next.js outputs. Homepage first-load JavaScript was 111 kB. All 16 regression tests passed. Next Core Web Vitals lint passed. Next.js warns that its lint command is deprecated.
- Checked all 30 simulated sitemap pages for headings, canonical URLs, unique metadata, indexability, social images, JSON-LD parsing, image alt attributes and internal links. Chrome found no horizontal overflow at 360, 768 and 1366 pixels. Coverage reflects fixture content.
- Checked mobile navigation, application gallery, release and policy display, and the Business enquiry choice. Vault checks included anonymous access denial, login, Subscribers, Packages, Applications, release drafts, Messages, Visitors, Transactions, modal focus, Escape and logout. Earlier newsletter tests covered failed saves and retries.
- Lighthouse 13.9.1 ran once per compared homepage build in mobile mode with isolated fixtures and matching updated dependencies. The baseline used the original page code and skipped lint. Results vary between runs.

| Metric | Baseline | Final |
|---|---:|---:|
| Performance | 92 | 94 |
| Accessibility | 97 | 100 |
| Best practices | 100 | 100 |
| SEO | 100 | 100 |
| Largest contentful paint | 1,433 ms | 1,307 ms |
| Total blocking time | 337 ms | 290 ms |
| Cumulative layout shift | 0 | 0.041 |

The final run showed a small increase in layout shift. Check fonts and pricing links on real devices. Field interaction latency and other [Core Web Vitals](https://web.dev/articles/vitals) require real traffic. These scores cannot predict search position or certify full accessibility.

## Remaining work

- See [the release checklist](RELEASE-CHECKLIST.md) for account access, production safeguards, cost review and publication. No database migration is needed on an existing functional installation.
- No live operations were performed. Production policies, backups, quotas, delivery, uploads, release signing, Google ownership and indexing remain unverified.
- Confirm product disclosures, business promises, customer outcomes and jurisdiction with the owner before publishing revisions. The current Terms already say Bangalore, Karnataka. Starter and Pro pricing remain unchanged.
- Rate limiting remains per server instance. Consider shared limits and database aggregation if traffic warrants them. Persistent slug redirects, a general CMS and additional CRM workflow states are future options outside this release.

---

# DWS website: end-to-end audit (31 Oct 2026)

## Fixed during the audit
| Area | Problem | Fix |
|---|---|---|
| Security (critical) | Next.js 15.5.19 had known remote-code-execution and cache-poisoning flaws (image optimizer, ISR) | Upgraded to 15.5.28 |
| Security (high) | Admin login fell back to a built-in secret if JWT_SECRET was not set, so anyone could forge a Vault session | Removed in production. Login now refuses to work until JWT_SECRET (16+ characters) is set |
| Security | /api/visits and /api/newsletter had no rate limit or size limits (database spam risk) | Rate-limited and clipped |
| Security | Missing HSTS and cross-origin headers | Added |
| Robustness | A top-level Supabase client crashed module loading if env vars were missing | Made lazy |
| Privacy | Invalid onboarding links returned 200 | Now a real 404 |
| SEO | Three titles over 70 chars, two thin descriptions | Shortened / lengthened |
| Mobile | Footer links too small to tap; contact form buried under info blocks | Larger targets; form first on phones |
| Cleanup | Debug console.log left in an API route | Removed |

## Verified (all passing)
- 37 end-to-end checks (contact form, popup, honeypot, rate limit, admin login, Packages / Testimonials / Brands / Onboarding, single-use client links, Vault display) with a mock database.
- 18 pages x 5 screen sizes (320, 375, 768, 1024, 1440 px): no horizontal scroll, no console errors, no failed requests; 23 internal links all work.
- 23 sitemap URLs: unique titles and descriptions, canonical, Open Graph, exactly one h1, valid JSON-LD, images have alt text.
- Lighthouse: desktop 100/100/100/100; mobile accessibility, best practices, SEO 100 everywhere.

## Known / accepted
- 2 npm audit findings remain (PostCSS bundled inside Next). It only runs at build time on our own CSS, so visitors are not exposed. Clearing it needs Next 16, a larger and riskier upgrade.
- Rate limiting is in memory per server instance. It blunts bots but is not a hard guarantee on serverless.
- Mobile performance scores 85-97 in a simulated slow phone; real devices are faster. The score is noisy.
- Not testable here: real email delivery (needs RESEND_API_KEY and a verified domain to reach both addresses) and your real Supabase data.
- Privacy, Terms and Cookie pages are templates: review the refund and governing-law wording before relying on them.


## Addendum: Documents tab

- New Vault tab generating 7 client documents plus an internal pre-project checklist. API `/api/admin/docs` is behind the same JWT middleware; input keys, sizes and counts are limited. Preview runs in a sandboxed iframe; all user text is HTML-escaped.
- Tested against a mock database: create, save, reload, select, Word download, PDF layout (11 A4 pages for 7 documents), missing-table message. No console errors.

## Audit 15 Nov 2026: responsiveness + scroll motion
- Responsive sweep: 13 pages x 11 widths (320, 360, 375, 390, 414, 768, 820, 1024, 1280, 1440, 1920): no horizontal scroll, no JS errors. Only tiny targets left are inline text links inside sentences (exempt from WCAG target-size). Footer email/phone got taller tap areas.
- New two-way scroll motion (app/components/ScrollMotion.js + CSS in globals.css). Scroll down: cards enter. Scroll back up past them: they leave and replay. 
  - Pricing: rise + gold rule draws across the top + features cascade; Pro card staggers last.
  - Work: cards slide in from alternating sides, image revealed by a curtain wipe and settles from a slight zoom, text fades up.
  - Uses only transform/opacity/clip-path (no layout shift). Hover lift unchanged. Hidden only after JS runs, so no-JS and prefers-reduced-motion users see everything normally. Phones use a simple upward rise.
- Fixed: gold rule crossed the "Most popular" badge; badge now sits above it.
- Not changed: eslint has no config file in the project (npm run lint is not set up).

## 15 Nov 2026 (2): scroll-linked motion + lighter footer
- Replaced the first animations. Cards now move only while scrolling (position-driven, reverses on scroll up). Four different styles: home work = tilt-up, work page = focus pull, home pricing = fan-out deck, pricing page = unroll + gold glint + feature tick-in.
- Reduced-motion and no-JS visitors see static cards. Footer slimmed (3 columns, legal links in the bottom bar), larger light logo.

## 15 Nov 2026 (3): final scroll motion
- Home pricing fan-out untouched. Home work = "Iris" (photo opens like a camera aperture with a gold ring, text pulls into focus). Work page = "Book spread" (cards swing open on a spine). Pricing page = "Build-up" (cards rise, price counts up, gold ticks draw, top bar charges).
- Cards stay fully visible once scrolled past. Checked at 390, 768, 1280 px: no sideways scroll, no console errors.
