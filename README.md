# NUSRL CRADR — Official Website & Content Platform

Official institutional web platform for the **Centre for Research in Alternative Dispute Resolution (CRADR)**, **National University of Study and Research in Law (NUSRL), Ranchi, Jharkhand, India**.

## Key Features

- **Public Institutional Portal:**
  - Academic editorial Homepage with Hero, About CRADR, Featured Events, Featured Publications, Recent Blogs, Newsletter subscription, and verified Contact card.
  - **Events (`/events`, `/events/[slug]`):** National Blog Writing Competition (SEMC), NUSRL National Mediation Competition, Intra Mediation Competition (with Proposition & Prop Drafter and Previous Edition Glimpses), workshops, rules, important dates, and built-in/external registrations.
  - **The CRADR Blog (`/blog`, `/blog/[slug]`):** Category filtering (*ADR Experts' Corner*, *Arbitration*, *Mediation*, *Negotiation*), keyword search, pagination, reading time, author bio, related articles, and social sharing.
  - **Blog Submission Portal (`/blog/submit`):** Editorial guidelines, `.pdf/.doc/.docx` manuscript upload (<= 10 MB), declaration of originality, and Zod validation.
  - **Newsletters (`/newsletter`):** Spotlight latest edition, inline PDF viewer, PDF download, archive of previous issues, and mailing list subscription.
  - **Judgement Digests (`/judgement-digests`, `/judgement-digests/[slug]`):** Structured court summaries, citations, legal subjects, doctrinal analysis, and PDF attachment viewing.
  - **Archives (`/archives`):** Multi-category & year filtering across previous events, competitions, workshops, newsletters, and blogs.
  - **About Us (`/about`):** Centre overview, Vision & Mission, Team CRADR, Editorial Board, and Alumni directory.
  - **Contact (`/contact`) & Search (`/search`):** Verified NUSRL Ranchi institutional contact details (`cradr@nusrlranchi.ac.in`), validated contact form, and global site search.
- **Role-Based Admin Dashboard (`/admin`):**
  - Protected via Supabase Auth (when configured) or signed HMAC session cookie in local development mode.
  - Modules: Overview, Blogs & Authors, Events & Registrations, Newsletters (PDF upload), Judgement Digests, Archives, Team/Editorial Board/Alumni, Blog Submission Review Workflow, Contact Enquiries, Newsletter Subscribers (with CSV export), and Homepage/Site Settings.

## Tech Stack

- **Frontend:** Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS v4, Framer Motion, Lucide Icons, React Hook Form, Zod.
- **Backend & Storage:** Next.js API Routes + Supabase (PostgreSQL, Auth, Storage) with automatic persistent local JSON + `.data/uploads` fallback when Supabase environment variables are unset.

## Setup & Supabase Configuration

1. Install dependencies:
   ```bash
   npm install
   ```
2. Copy `.env.example` to `.env.local`:
   ```bash
   cp .env.example .env.local
   ```
3. **For Production (Supabase):**
   - Create a Supabase project and run [`supabase/migrations/001_initial_schema.sql`](supabase/migrations/001_initial_schema.sql) followed by [`supabase/seed.sql`](supabase/seed.sql) in the Supabase SQL Editor.
   - Create your admin user in **Supabase Authentication → Users** matching an active email in `public.admin_users`.
   - Populate `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, and `SUPABASE_SERVICE_ROLE_KEY` in `.env.local`. (Never prefix `SUPABASE_SERVICE_ROLE_KEY` with `NEXT_PUBLIC_`.)
4. **For Local Development (No Supabase required):**
   - Leave Supabase env vars empty in `.env.local` and set `LOCAL_ADMIN_EMAIL`, `LOCAL_ADMIN_PASSWORD`, and `ADMIN_SESSION_SECRET`.
   - Data persists locally in `.data/cradr-db.json` and uploads in `.data/uploads/`.
5. Run locally:
   ```bash
   npm run dev
   ```
6. Production build check:
   ```bash
   npm run build
   npm run start
   ```

## Branding Assets

- Vector emblem located at `public/images/cradr-logo.svg`. If replacing with a raster PNG/SVG logo file, overwrite `public/images/cradr-logo.svg` or update references in `SiteHeader`, `SiteFooter`, and `AdminShell`.
- All initial faculty/student/alumni names, competition dates, and sample publications are clearly marked as **editable placeholders** ready to be updated through `/admin`.
