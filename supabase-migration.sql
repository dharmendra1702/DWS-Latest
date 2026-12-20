-- ================================================================
-- DWS — Migration: packages, testimonials, onboarding, work details
--
-- HOW TO RUN (once):
--   1. Open your Supabase project -> SQL Editor -> New query
--   2. Paste this whole file and click "Run"
--   3. Safe to run again: everything is additive and idempotent.
--      It never deletes or rewrites your existing brands,
--      transactions or messages.
-- ================================================================

-- ---- BRANDS: work / case-study fields ----
ALTER TABLE brands ADD COLUMN IF NOT EXISTS category   TEXT;
ALTER TABLE brands ADD COLUMN IF NOT EXISTS summary    TEXT;
ALTER TABLE brands ADD COLUMN IF NOT EXISTS result     TEXT;
ALTER TABLE brands ADD COLUMN IF NOT EXISTS case_study TEXT;
ALTER TABLE brands ADD COLUMN IF NOT EXISTS image_url  TEXT;
ALTER TABLE brands ADD COLUMN IF NOT EXISTS tags       TEXT;  -- comma separated
ALTER TABLE brands ADD COLUMN IF NOT EXISTS featured   BOOLEAN DEFAULT false;

-- ---- BRANDS: richer project pages (added with the Vault "Brands & Projects" upgrade) ----
-- Facts card on the project page
ALTER TABLE brands ADD COLUMN IF NOT EXISTS client_name TEXT;
ALTER TABLE brands ADD COLUMN IF NOT EXISTS year        TEXT;
ALTER TABLE brands ADD COLUMN IF NOT EXISTS timeline    TEXT;
ALTER TABLE brands ADD COLUMN IF NOT EXISTS services    TEXT;  -- comma separated
-- Extra page sections built in the Vault (text, lists, numbers, gallery, quote)
ALTER TABLE brands ADD COLUMN IF NOT EXISTS blocks      JSONB DEFAULT '[]'::jsonb;
-- Where this brand appears on the public site
ALTER TABLE brands ADD COLUMN IF NOT EXISTS show_card   BOOLEAN DEFAULT true;   -- project card on Work + Home
ALTER TABLE brands ADD COLUMN IF NOT EXISTS show_logo   BOOLEAN DEFAULT true;   -- "Trusted by" logo strip
ALTER TABLE brands ADD COLUMN IF NOT EXISTS show_stack  BOOLEAN DEFAULT true;   -- "Built with" tags on its page
ALTER TABLE brands ADD COLUMN IF NOT EXISTS is_hero     BOOLEAN DEFAULT false;  -- image beside the home headline

-- ---- MESSAGES: service picked in the contact form + private notes ----
ALTER TABLE messages ADD COLUMN IF NOT EXISTS service TEXT;
ALTER TABLE messages ADD COLUMN IF NOT EXISTS notes   TEXT;

-- ---- PACKAGES (pricing cards on the public site) ----
CREATE TABLE IF NOT EXISTS packages (
  id             UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name           TEXT NOT NULL,
  price          NUMERIC NOT NULL,
  original_price NUMERIC,
  badge          TEXT,
  description    TEXT,
  features       TEXT[] DEFAULT '{}',
  cta            TEXT DEFAULT 'Get started',
  popular        BOOLEAN DEFAULT false,
  service_label  TEXT,
  display_order  INTEGER DEFAULT 0,
  active         BOOLEAN DEFAULT true,
  created_at     TIMESTAMPTZ DEFAULT NOW()
);

-- ---- TESTIMONIALS (no seed rows: add real ones in the Vault) ----
CREATE TABLE IF NOT EXISTS testimonials (
  id            UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name          TEXT NOT NULL,
  role          TEXT,
  text          TEXT NOT NULL,
  display_order INTEGER DEFAULT 0,
  active        BOOLEAN DEFAULT true,
  created_at    TIMESTAMPTZ DEFAULT NOW()
);

-- ---- ONBOARDING links for new clients ----
CREATE TABLE IF NOT EXISTS onboarding (
  id           UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  token        TEXT UNIQUE NOT NULL,
  client_name  TEXT NOT NULL,
  client_email TEXT,
  package_name TEXT,
  status       TEXT DEFAULT 'pending', -- pending | submitted
  answers      JSONB,
  expires_at   TIMESTAMPTZ,
  created_at   TIMESTAMPTZ DEFAULT NOW(),
  submitted_at TIMESTAMPTZ
);

-- ---- Row Level Security: no public policies (server uses the service role) ----
ALTER TABLE packages     ENABLE ROW LEVEL SECURITY;
ALTER TABLE testimonials ENABLE ROW LEVEL SECURITY;
ALTER TABLE onboarding   ENABLE ROW LEVEL SECURITY;

-- ---- Seed the three packages ONLY if the table is empty ----
INSERT INTO packages (name, price, original_price, badge, description, features, cta, popular, service_label, display_order)
SELECT * FROM (VALUES
  ('Starter', 2499::numeric, 2999::numeric, '₹500 off', 'Perfect for small businesses and landing pages.',
   ARRAY['1–3 pages','Mobile responsive','Contact form','Basic SEO setup','Free Vercel hosting','1-week delivery'],
   'Get started', false, 'Landing Page (Starter — ₹2499)', 1),
  ('Pro', 5999::numeric, NULL::numeric, 'Most popular', 'For businesses that need a powerful online presence.',
   ARRAY['Up to 6 pages','Premium animations','WhatsApp integration','Advanced SEO','Priority support','Unlimited revisions','Google Analytics'],
   'Get Pro', true, 'Business Website (Pro — ₹5999)', 2),
  ('Business', 19999::numeric, NULL::numeric, NULL, 'Full-stack solution with backend & admin panel.',
   ARRAY['Unlimited pages','Custom admin panel','Database & backend','Payment integration','Performance optimization','1-month free support','Full source code'],
   'Go Business', false, 'Full-Stack App (Business — from ₹19,999)', 3)
) AS v(name, price, original_price, badge, description, features, cta, popular, service_label, display_order)
WHERE NOT EXISTS (SELECT 1 FROM packages);

-- ---- DOCUMENTS: saved client/project details used by the Vault "Documents" tab ----
CREATE TABLE IF NOT EXISTS doc_projects (
  id           UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  client_name  TEXT NOT NULL,
  project_name TEXT,
  data         JSONB DEFAULT '{}'::jsonb,
  created_at   TIMESTAMPTZ DEFAULT NOW(),
  updated_at   TIMESTAMPTZ DEFAULT NOW()
);
ALTER TABLE doc_projects ENABLE ROW LEVEL SECURITY;


-- ---- APPLICATIONS: apps you have built (public /applications page) ----
CREATE TABLE IF NOT EXISTS applications (
  id             UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name           TEXT NOT NULL,
  slug           TEXT UNIQUE NOT NULL,
  tagline        TEXT,
  description    TEXT,
  platform       TEXT DEFAULT 'Android',
  status         TEXT DEFAULT 'Live',
  icon_url       TEXT,
  screenshots    TEXT[] DEFAULT '{}',
  tags           TEXT,                 -- comma separated
  apk_url        TEXT,                 -- direct APK download
  play_store_url TEXT,
  app_store_url  TEXT,
  website_url    TEXT,
  display_order  INTEGER DEFAULT 0,
  active         BOOLEAN DEFAULT true,
  created_at     TIMESTAMPTZ DEFAULT NOW()
);
ALTER TABLE applications ADD COLUMN IF NOT EXISTS apk_url TEXT;  -- for tables created before APK upload
ALTER TABLE applications ENABLE ROW LEVEL SECURITY;


-- ---- Visitor analytics (server access only) ----
CREATE TABLE IF NOT EXISTS page_visits (
  id bigserial PRIMARY KEY,
  visitor_ip text NOT NULL,
  visit_date date NOT NULL DEFAULT CURRENT_DATE,
  page_path text NOT NULL DEFAULT '/',
  user_agent text,
  hit_count int NOT NULL DEFAULT 1,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (visitor_ip, visit_date, page_path)
);
CREATE INDEX IF NOT EXISTS idx_visits_date ON page_visits (visit_date DESC);
ALTER TABLE page_visits ENABLE ROW LEVEL SECURITY;

-- Allow the server (service_role) to use every table. Newer Supabase projects
-- no longer grant this automatically, which causes "permission denied for table".
GRANT USAGE ON SCHEMA public TO service_role;
GRANT ALL ON ALL TABLES IN SCHEMA public TO service_role;
GRANT ALL ON ALL SEQUENCES IN SCHEMA public TO service_role;
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON TABLES TO service_role;
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON SEQUENCES TO service_role;
