# Strutline Media — Website

Premium 3D digital-marketing agency site. Plain HTML/CSS + ES modules — **no build step**.
Three.js (3D hero), GSAP + ScrollTrigger + Lenis (motion), Supabase (database, auth, storage).

## Structure
FLAT layout: every file sits in ONE folder (no subfolders), so it uploads cleanly to GitHub web upload.
```
index.html services.html portfolio.html case-study.html advertise.html reviews.html about.html contact.html
admin.html + admin-app.js   (auth-protected dashboard, noindex)
styles.css premium.css      design system
config.js supabase.js api.js ... scene.js fx.js   shared scripts
page-*.js                   one script per page
schema.sql                  Supabase tables + RLS + storage policies
favicon.svg robots.txt sitemap.xml
```

## Setup (about 10 minutes)
1. **Create a Supabase project** at supabase.com.
2. **Run `schema.sql`** in Dashboard → SQL Editor. It creates tables, Row Level Security, least-privilege grants and two storage buckets (`submissions`, `portfolio`).
3. **Create the admin user:** Authentication → Users → Add user (email + strong password). Then **disable public sign-ups** (Authentication → Sign In / Providers → turn off "Allow new users to sign up"). Run in SQL Editor:
   ```sql
   insert into public.admins (user_id) select id from auth.users where email = 'you@example.com';
   ```
4. **Add credentials** to `config.js`: `SUPABASE_URL` and `SUPABASE_ANON_KEY` (Settings → API). The anon key is public by design and protected by RLS. **Never** put the `service_role` key in this project.
5. **Run locally (do NOT double-click index.html — browsers block it):** on Windows double-click `start-windows.bat`; on Mac/Linux run `./start.sh`. Or: `python3 -m http.server 8080` (or `npx serve`) and open http://localhost:8080. ES modules need http(s), not `file://`.
6. **Deploy** the folder to any static host (Netlify, Vercel, Cloudflare Pages, GitHub Pages). In Supabase → Authentication → URL configuration, add your site URL.
7. **Replace `YOUR-DOMAIN.com`** in all HTML files (canonical/OG tags), `sitemap.xml`, `robots.txt`, `config.js`, and add a 1200×630 `og-image.jpg`.

Until step 4 is done, the site runs in **demo mode** (yellow banner): content is read-only defaults, and forms show a clear "not connected" message instead of failing silently.

## Admin dashboard — `admin.html`
Sign in with the admin user. Tabs: Advertisements (approve / reject / delete / feature), Featured businesses, Portfolio (create/edit, thumbnail + gallery upload, verified results), Reviews (approve / reject / delete), Inquiries, Services (edit; "Import default services" the first time), Homepage & site content (hero, intro, CTA, FAQ, team).

## How the rules are enforced
- Public ad and review submissions are forced to `pending` by RLS; only `approved` rows are readable by visitors.
- Visitors cannot read `contact_email` of advertisements, or any contact messages (column grants + RLS).
- Every write/delete outside the three public insert forms requires `is_admin()` (a row in `public.admins`) — enforced in the database, not just the UI.
- Database CHECK constraints validate lengths, URLs, emails and phone numbers server-side. Uploads are limited to JPG/PNG/WebP and size-capped by the storage buckets.
- All user content is HTML-escaped on render; links/images only render for `http(s)` URLs.
- Portfolio results display only if **"results verified"** is ticked. No testimonials or metrics are fabricated; empty states are shown instead.

## Sample content
Services and FAQ defaults live in `js/data.js` (editable from the admin). Three **clearly labeled "Sample" projects** appear only in demo mode; with Supabase configured, the portfolio shows only your real projects.

## Known limitations / recommendations
- Dynamic content (services, portfolio, reviews) renders in the browser, so search engines see less of it than static HTML. For stronger SEO later, pre-render the pages or move to Next.js/Astro.
- Case-study URLs use `case-study.html?slug=…`; they are not in the sitemap. Add them manually or generate the sitemap from the `projects` table.
- Spam protection is a honeypot + database constraints. For heavier traffic add CAPTCHA (e.g., Cloudflare Turnstile) and Supabase rate limits.
- Unapproved uploads sit in a public bucket under random UUID filenames (not guessable, but not private). Deleting a record in the admin does not delete its file; clean up in Storage if needed.
- Libraries load from jsDelivr; pin/self-host them if you need offline or stricter CSP.
- This code was syntax-checked but not run against a live Supabase project or in a browser here — do a full pass of each form and the admin after setup.

## Contact details used
Phone/WhatsApp +8801347316386 · strutlinemedia2.o@gmail.com · https://wa.me/8801347316386
