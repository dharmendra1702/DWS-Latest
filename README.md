# Dharma Web Services — website + Dharma Vault

Next.js 15 (App Router) · Tailwind CSS 4 · Supabase · deployed on Vercel.

## 1. Run it locally

1. Open a terminal in this folder and install the project's own packages:
   ```
   npm install
   ```
2. For connected testing, copy the environment file and use separate nonproduction credentials (see section 3). For an offline public preview skip this step.
   ```
   copy .env.local.example .env.local        (Windows)
   cp .env.local.example .env.local          (Mac/Linux)
   ```
3. Start the dev server and open http://localhost:3000
   ```
   npm run dev
   ```
   For the true speed of the site, test a production build instead:
   ```
   npm run build
   npm start
   ```
   (`npm run dev` compiles each page on demand and is always slower.)

## 2. Database setup

Existing DWS installations need **no migration for this release**. The repository contains SQL templates only. The application never applies these scripts automatically.

For an entirely new, empty Supabase project, review `supabase-schema.sql` first. It includes example brands, package seeds, applications, page visits, messages, newsletter subscriptions, transactions, testimonials, onboarding and document projects. Review the role grants and replace sample content before launch. The separate `supabase-migration.sql` assumes the original base tables exist. It is not a fresh installation script. Neither script updates prices on existing rows.

The Projects uploader expects a `brand-logos` bucket with publicly readable images. The APK uploader prepares a public `app-files` bucket on first upload. Keep write access restricted. Never upload private client documents to these buckets.

## 3. Environment variables (also set these in Vercel → Project → Settings → Environment Variables)

| Variable | What it is |
|---|---|
| `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY` | From Supabase → Settings → API |
| `ADMIN_SECRET_TOKEN` | The secret URL of the Vault (`/your-token`). Use a long unguessable value |
| `ADMIN_PASSWORD` | Password on the Vault login |
| `JWT_SECRET` | Use 32+ random characters. Required in development and production for signed 12-hour admin sessions |
| `MAIL_TO` | Where enquiry and onboarding emails go. Comma-separate several: `dharmawebservice@gmail.com,dharmu17reddy@gmail.com` (the default) |
| `RESEND_API_KEY` | Email sending (see below) |
| `GOOGLE_SITE_VERIFICATION` | Optional public content value from the Search Console HTML verification tag for the URL-prefix property. Omit for DNS verification. |

### Email notifications (contact form → your inbox)

A saved enquiry appears in the Vault. Email notifications require a working sender and can fail independently. To configure Resend, follow these steps.

1. Sign up free at https://resend.com with `dharmawebservice@gmail.com`.
2. Create an API key and set `RESEND_API_KEY` in Vercel. Leave `MAIL_FROM` empty.
3. Redeploy. IMPORTANT: with the free `onboarding@resend.dev` sender, Resend only delivers to the address that owns the Resend account. To email BOTH addresses, verify your domain in Resend (step 4) or use Brevo.
4. Later, to send from your own domain, verify the domain in Resend and set `MAIL_FROM="DWS Website <hello@dharmawebservice.in>"`.

Prefer Brevo? Set `BREVO_API_KEY` and `MAIL_FROM_EMAIL` (a verified sender) instead.
If no key is set, enquiries are still saved in the Vault — only the email is skipped.

## 4. Using the Dharma Vault (`/<ADMIN_SECRET_TOKEN>`)

| Tab | What you do |
|---|---|
| Transactions | Invoices and payments. Deadlines can be left blank. |
| Applications | Publish app details, screenshots, store links and APKs. Manage optional public release history, privacy and terms separately. |
| Subscribers | Read newsletter subscriptions in pages of 25. This view never sends email. |
| Projects | Your client list. Fill the optional *Work page details* to publish a case-study page |
| Packages | Add, edit, hide or delete pricing packages — the public site updates within seconds |
| Testimonials | Add real client quotes. The section appears on the site only after the first one |
| Messages | Search enquiries, filter by status, add notes and mark replies. |
| Onboarding | Create a private one-time link for a new client. They fill the form without an account; answers appear here (and by email) |
| Documents | Fill a client's details once, then generate the onboarding checklist, freelance agreement, invoice, payment terms, scope of work, file-delivery policy and cancellation policy. Live preview, save per client, download as PDF (Save as PDF in the print window) or Word (.doc). Blank fields are highlighted yellow. Can pre-fill from a submitted onboarding form |
| Visitors | Traffic counts |

## Get in touch popup and mobile bar

- On screens at least 1024 pixels wide with hover support, the popup can open after 8 seconds or on exit intent. It skips contact, applications, blog and legal pages. It closes with the x button, Esc or a click outside, and does not reopen in the same visit.
- Name, phone, need and best time to call are saved under Vault > Messages (service shows "Popup · ...") and emailed to every address in `MAIL_TO`.
- Every "Get in touch" button opens the same popup. On phones a Call / WhatsApp / Get quote bar stays at the bottom.

## 5. Public pages

`/` · `/services` (+4 detail pages) · `/work` (+ case studies) · `/applications` (+ app pages) · `/pricing` · `/process` · `/about` · `/blog` (+8 articles in `lib/blog.js`) · `/contact` · `/privacy` · `/terms` · `/cookies` · custom 404.
Copy for services, process, FAQs and fallbacks lives in `lib/content.js`.

The contact form accepts `?plan=Business` or `?service=web-apps`. Exact active package names take priority over service choices. The four service slugs and `seo-audit` are defined in `lib/enquiries.js`. The general form defaults to Custom / Not sure. These choices use the existing service field. Query variants share the canonical `/contact` URL.

### Review search results after release

Open [the offline comparison tool](tools/search-review.html) from the local folder in a browser. It runs without a server. Keep exports outside the repository. Compare two equal windows, for example the 28 full days before and the 28 full days after deployment, excluding release day. Use the same search type, country, page and device filters for both exports.

1. Export each period separately from the English Search Console Performance report and extract the CSVs.
2. Compare two `Pages.csv` files to see which URLs changed, then compare two `Queries.csv` files to review searches. The tool expects comma-separated columns for the page or query, clicks, impressions, CTR and position. It calculates CTR from the counts. Missing rows remain unknown.
3. Optionally enter total qualified enquiry counts from your own review for each period. Count unique, genuine project requests and exclude tests and spam. Leave unknown counts blank. No customer files, credentials or new tracking scripts are needed. These counts alone cannot attribute leads to Google.

## 6. Notes

- Private pages are excluded from the sitemap. Robots rules disallow `/api/` and `/onboard/`. The Vault and onboarding pages use `noindex`.
- The public site is statically generated and refreshes every 5 minutes, and instantly after you save in the Vault.
- Review `/privacy` and `/terms` (refund wording, governing law) before relying on them — they are templates written from how the site works.

- The agreement, payment and cancellation documents are general templates, not legal advice. Have a lawyer review them once before using them with clients.

- Visitor counts are estimates by IP address, using UTC calendar days. Known bots and crawlers, link previews, automated browsers, prefetches and the owner's own logged-in browser are ignored, and a visit counts after about 3 seconds on the page. Older bot rows are hidden in the Vault automatically.
- Email: until a domain is verified at resend.com/domains, set `MAIL_TO=dharmawebservice@gmail.com` (Resend's test sender only delivers to the account owner) and forward that Gmail to your personal address.

## 7. Pricing and publication

The public Business package starts at ₹19,999. `lib/pricing.js` applies that minimum to a package named Business, ignoring case and surrounding spaces. A higher Vault price wins. The Vault edit field continues to show the actual stored value. No quotes, invoices or historical transactions change. The contact form matches the package name exactly. Successful empty package and project queries remain empty. Missing configuration or a failed query uses the original local fallback mechanism.

New direct APK uploads use Web Crypto in a secure browser context. The size and SHA-256 digest of the selected file are recorded in its storage filename. The public page displays the digest only for recognized paths in the configured bucket. Existing links remain usable. The format check and checksum do not verify a publisher signature or establish that an APK is safe.

### Application releases and exports

In Vault → Applications, save the application before editing releases. The authenticated `/api/admin/applications/releases` route reads the app ID and stores optional public details in the public `app-files` storage bucket under `releases/<app-id>.json`. The bucket must already accept JSON. Only publish information cleared for public distribution. Hiding an app does not remove stored files. Publication replaces the previous file, so retain a copy of approved text and releases.

Enter up to 20 Stable or Beta versions in display order. Version and channel must be unique together. Build, date, minimum OS, architecture, HTTPS download and notes are optional. Privacy and terms appear at the app page's `#privacy` and `#terms` sections when provided. The primary APK and store links remain in the application form.

The Vault can export enquiries, transactions and the current page of subscribers to local JSON files after confirmation. Treat exports as private customer information. Keep them out of the repo and public buckets.

## 8. Verification and release

See [the release checklist](RELEASE-CHECKLIST.md) for owner actions, costs and publication checks.

- `npm test` runs isolated regression tests with no external database or email requests.
- `npm run lint` checks the project with Next Core Web Vitals rules.
- `npm run build` generates pages. A configured build reads public data from Supabase. For offline checks use a clean copy without any environment files or inherited service keys.
- `npm run check:pages` checks the generated sitemap routes, canonicals, page metadata, internal links, headings, image alt attributes and JSON-LD. Run after the build and before revalidation changes the output.
- Before an authorized deployment, confirm the environment names above in the hosting project. Use a preview with nonproduction data to check package selection, active products, Vault login, logout and responsive layouts. Use the existing Next.js build command. No SQL execution or new paid service is required.
- Once published, verify the canonical domain in Google Search Console, submit `/sitemap.xml` and inspect the home, pricing and service URLs. Track clicks, impressions, enquiries and queries by page. Compare like-for-like time periods and avoid drawing conclusions from a single position check.
