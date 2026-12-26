# Anshuman Aryan — Writer Portfolio & Content Studio

A personal writing portfolio and full content management system for **Anshuman Aryan**, covering sports and entertainment stories, a portfolio page, and an admin studio where every piece of the website can be edited without touching code.

Live site: [anshuman-aryan.vercel.app](https://anshuman-aryan.vercel.app) · Admin: [/admin](https://anshuman-aryan.vercel.app/admin)

---

## What's inside

### Public website

- **Home** — animated hero, featured story slider, latest posts, and a section for every active category. All copy, images, categories and articles come from Supabase.
- **Dynamic categories** — `/category/:slug` pages with sub-topic filters. Legacy routes `/sports` and `/entertainment` still work.
- **Article pages** — clean reading typography, reading progress bar, view counter, related stories, social sharing and copy-link, per-article SEO tags, and `?preview=1` support for admins to preview drafts and scheduled posts.
- **Portfolio** — highlights, experience, skills, education, certifications, travel dump and a "Song of the Day" section, all editable from the admin.
- **About** — rich-text biography, portrait, and contact details.
- **Theme & UX** — refined editorial design (Cormorant Garamond + Inter, ink/sand/paper palette), motion with reduced-motion support, accessible focus states, scroll-to-top, page transitions and a 404 page.

### Admin Content Studio (`/admin`)

| Section | What it manages |
| --- | --- |
| **Dashboard** | Article stats (total, published, drafts, scheduled, total views), recent articles and quick actions. |
| **Articles** | Search/filter, publish/unpublish, feature/unfeature, duplicate, delete, and open the editor. |
| **Article editor** | Title, slug, category & sub-topic, summary, rich-text body, cover image, tags, featured toggle, publish date/time (past = live, future = scheduled), SEO title/meta description with search preview, live preview, word count & reading time, debounced local backup with restore, and an unsaved-changes guard. |
| **Categories** | Create/edit/reorder categories and sub-topics, set kicker, description, accent colour and visibility. |
| **Site content** | Brand name/tagline, homepage hero (including background image), About page rich-text + portrait, contact details, social links, footer text and default SEO. |
| **Portfolio** | Manage highlights, experience, skills, education, certifications, travel places and the Song of the Day. |
| **Media library** | Upload multiple images (JPG, PNG, WEBP, GIF, AVIF up to 10 MB), search, copy URLs, edit alt text and delete. |
| **Account & settings** | Display name, change email, change password, and link/verify a phone number. |

### Authentication & security

- **Email + password** sign-in, plus **forgot password** / **reset password** flow.
- **Phone sign-in** in two modes:
  - **Phone + password** — works once a phone number is verified and linked to the account.
  - **SMS login code (OTP)** — sends a one-time code via Supabase Auth; requires an SMS provider (Twilio) configured in Supabase.
- Authorization is enforced in the database with **Row Level Security**, not just the UI:
  - `profiles.role` is `'admin'` or `'editor'`; only admins can create/edit/delete articles, categories, site content, portfolio items and media.
  - `is_admin()` SQL helper + policies on every content table and the storage bucket.
  - A trigger protects against users escalating their own role.
  - The first auth user is automatically made admin; the site owner is seeded as admin.
- A new admin sign-up can be created from the Supabase dashboard (public sign-ups are disabled in Auth settings). Promote any user with:

  ```sql
  update public.profiles set role = 'admin' where email = 'person@example.com';
  ```

- Media uploads are limited to safe raster formats (SVG is intentionally rejected), and article HTML is sanitized with DOMPurify before rendering.

---

## Tech stack

- **React 19** + **Vite 8**
- **React Router 7** (lazy-loaded admin routes)
- **Tailwind CSS 4** (custom theme tokens in `src/index.css`)
- **Motion** for animation
- **Tiptap 3** rich-text editor (formatting, fonts, sizes, colours, highlight, alignment, links, images, lists, quotes, code)
- **Supabase** (Postgres, Auth, Storage) via `@supabase/supabase-js`
- **DOMPurify** for sanitizing rendered HTML
- ESLint 10 with `eslint-plugin-react-hooks` and `eslint-plugin-react-refresh`

---

## Local development

```bash
npm install
cp .env.example .env.local   # then fill in your Supabase values
npm run dev
```

Open the printed local URL (default `http://localhost:5173`). Admin studio: `http://localhost:5173/admin`.

### Environment variables

| Variable | Description |
| --- | --- |
| `VITE_SUPABASE_URL` | Supabase project URL (`https://<ref>.supabase.co`) |
| `VITE_SUPABASE_ANON_KEY` | Supabase anon/publishable key (safe for browser use thanks to RLS) |

These are also required in Vercel → Project → Settings → Environment Variables for production. `.env.local` is git-ignored.

### Scripts

```bash
npm run dev      # start Vite dev server
npm run lint     # ESLint
npm run build    # production build to dist/
npm run preview  # preview the production build
```

---

## Database & Supabase setup

The complete schema lives in [`supabase/migrations/20261226000000_full_cms.sql`](supabase/migrations/20261226000000_full_cms.sql). It is already applied to the live project; to recreate it on a fresh Supabase project, run the SQL in the Supabase SQL editor or via the CLI.

It creates:

- `profiles` — user roles, display name, email, phone; auto-created on new auth users; role-escalation guard; email/phone changes in Auth are synced back to the profile.
- `articles` — extended with `updated_at`, SEO fields, `tags[]`, `reading_minutes`, `view_count`, `author_id`, optional `subcategory`; admin-only writes, public reads only for published articles whose publish date is in the past.
- `categories` and `subcategories` — sections and filter chips.
- `site_settings` — singleton JSONB document for all editable site copy.
- `portfolio_highlights`, `experiences`, `skills`, `education`, `certifications`, `travel_places`, `song_of_day`.
- `media` — uploaded image metadata.
- Storage bucket `article-images` with public read and admin-only write policies.
- `increment_view_count(article_slug)` RPC used by article pages.
- Seed data: categories, sub-topics, site settings, portfolio content, and normalised sub-topics on existing sample articles.

### Auth configuration

In **Supabase → Authentication**:

1. **Providers → Email**: enabled (sign-ups may stay disabled since accounts are created by the owner).
2. **URL Configuration**:
   - Site URL: `https://anshuman-aryan.vercel.app`
   - Redirect URLs: `https://anshuman-aryan.vercel.app/**`, `https://anshuman-aryan-*.vercel.app/**`, `http://localhost:5173/**` (password reset links redirect to `/admin/reset-password`).
3. **Providers → Phone**: enable it. Then either:
   - **SMS OTP**: add Twilio Account SID, Auth Token and messaging service/from number under Phone provider settings. Without provider credentials, Supabase rejects OTP requests for unlinked numbers (the UI shows a friendly explanation). For testing a single admin number before Twilio is set up, Supabase also supports **Test Phone Numbers and OTPs** on the Phone provider page (a fixed code, no SMS sent) — replace this with a real provider before relying on it for production security.
   - **Phone + password**: once a number is linked & verified from **Admin → Account & settings**, the admin can sign in with phone + password without any SMS provider.
4. To create an additional admin account: **Authentication → Users → Add user** (email/password), then set `role = 'admin'` on their `profiles` row.

---

## Deploying

The project deploys on **Vercel** from the `main` branch of `github.com/tashuaryan/Anshuman-Aryan`.

1. Vercel project: `anshuman-aryan` (framework preset: Vite, build command `npm run build`, output `dist`).
2. Set `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` in the Vercel project's Production/Preview/Development environment variables.
3. Push to `main` or run `vercel --prod` to release.
4. SPA routes are served through `vercel.json` rewrites to `index.html`.

---

## Project structure

```
src/
  App.jsx                  routes + layout shell (public / admin lazy routes)
  main.jsx                 providers (Auth, Toast)
  index.css                Tailwind theme, article typography, editor styles
  components/              Header, Footer, ArticleCard, Slider, RichTextEditor, ProtectedRoute, …
  components/admin/        shared admin UI primitives + ImageField uploader
  context/                 AuthContext, ToastContext
  hooks/                   useArticles, useCategories, usePortfolio, useSettings, useSEO, useNow
  lib/                     supabase client, uploadImage, defaults, utils
  pages/                   Home, Category, Article, Portfolio, About, NotFound
  pages/admin/             Login, ForgotPassword, ResetPassword, Dashboard, Articles,
                           Editor, Categories, SiteContent, PortfolioManager, MediaLibrary, Settings
supabase/migrations/       full CMS SQL migration
```
