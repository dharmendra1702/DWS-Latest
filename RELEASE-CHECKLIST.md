# DWS publication checklist

Local review completed on 20 December 2026. No production action, subscription change or database migration was performed. See [verification results](AUDIT.md) and [environment requirements](README.md).

## Before release

1. Obtain owner approval before committing, pushing or deploying. Check whether the Git branch triggers automatic deployment. A connected production build can read Supabase and normal site visits can record analytics. Keep production disconnected while the database restriction applies. Do not run either SQL template on the existing installation.
2. Review the public offer. Business starts at ₹19,999, with higher Vault prices respected. Confirm actual scope, revisions, milestones, hosting responsibility and support before promising them to customers. Check permission for client logos, images, outcomes and testimonials.
3. Review the existing jurisdiction, refund terms, cookie text, visitor tracking, retention and customer ownership with an appropriate adviser. Keep personal addresses and unapproved information private.
4. Use a separate preview environment with test records and test email recipients. Check the environment names in README, including Vault credentials, origin forwarding, HTTPS and server-only service credentials. Keep preview pages out of search results. Check access policies, backup availability and restoration procedures separately with the account owner.
5. Install the pinned dependency tree with `npm ci`. Run `npm test`, `npm run lint`, `npm run build` and `npm run check:pages` in that order. Preview the build, test enquiries, subscriptions, uploads, sign-in, admin workflows and logout using test services. Confirm that the primary domain and redirects preserve existing paths.
6. After explicit release approval, use the existing Vercel project and Next.js build settings. Record the previous working deployment. If critical pages or sign-in fail, restore the previous deployment and review deployment logs with secrets removed. A code rollback does not restore storage files.

## Application content

Prepare one verified record for each of Lipi, Arthiq and OwnPath. Confirm the actual features, store and support links, screenshots, version, build number, release date, minimum Android version, architecture and distribution channel. Verify the signing certificate and SHA-256 against the distributed APK. Label beta builds clearly.

Check what data the app collects, which permissions it uses and why, local and cloud storage, third-party SDKs, sharing, deletion, retention, age restrictions, support contacts and any purchase terms. Obtain approved text before publishing. A notes, finance or habit category alone cannot establish how data is handled.

Use the Vault release editor only for public information. Verify that the existing public `app-files` bucket accepts JSON and restricts writes to authorized operations. Back up the current file before replacing it. Hidden applications may still have publicly accessible files. Test the public download and policy anchors after publication.

## Search after publication

1. Use a verified Google account. For a Domain property, verify `dharmawebservice.in` using DNS. For the URL-prefix property `https://www.dharmawebservice.in/`, HTML verification can use `GOOGLE_SITE_VERIFICATION` with only the tag's content value set before building. Keep the verification method in place. See [Google ownership verification](https://support.google.com/webmasters/answer/9008080).
2. Submit [the sitemap](https://www.dharmawebservice.in/sitemap.xml) in [Search Console](https://search.google.com/search-console). Inspect the home page, `/pricing`, `/services/business-websites`, `/services/web-apps`, `/services/online-stores` and `/services/seo-and-maintenance`. Compare Google's selected canonical with the intended URL. Check available projects, applications and guides as Google processes the sitemap.
3. Compare similar 28-day periods for impressions, queries, clicks, enquiries and mobile performance. Prioritize pages that attract relevant business searches. Search engines determine indexing and ranking. See [Google's SEO guide](https://support.google.com/webmasters/answer/7451001).
4. Verify whether DWS meets customers in person before creating or claiming a profile. An online-only studio generally does not qualify under [Google Business Profile eligibility rules](https://support.google.com/business/answer/13763036). Use accurate service areas and approved public contact details only.

## Hosting and cost review

Public list prices and limits reviewed for planning. Check the account dashboards for current usage and applicable terms before changing plans.

- [Vercel pricing](https://vercel.com/pricing) lists Hobby for personal, non-commercial use. Confirm commercial eligibility for DWS. Pro starts at US$20 per month plus applicable usage. No plan was purchased.
- [Supabase pricing](https://supabase.com/pricing) lists 500 MB database size per Free project, 1 GB file storage, 5 GB egress and 5 GB cached egress. For illustration, 100 downloads of a 40 MB APK transfer about 4 GB before other traffic. Track each usage category separately and review restore coverage.
- [Resend pricing](https://resend.com/pricing) lists a 100-email daily limit on Free. Verify the sending domain and monitor failed delivery. Avoid purchasing additional services until usage and reliability requirements are known.
