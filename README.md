# WinXP & Frutiger Aero Portfolio CMS Bootstrap

An open-source, CMS-driven personal portfolio and blog starter built with **React 19**, **Vite 7**, **Tailwind CSS 3**, **Anime.js v4**, **Vercel Serverless Functions**, and **Neon Postgres**.

Designed as a nostalgic **Windows XP Luna + Frutiger Aero** desktop OS (`Bliss Day` and `Night Aero` modes) complete with a **Windows XP Welcome Screen + startup sound**, **Microsoft Word XP Blog Reader**, **1:1 glossy window controls**, and a **Windows XP Control Panel CMS** (`/admin`) where you can customize branding, panel icons, portfolio projects, blog posts, CV/About data, SEO/GEO tags, and admin security without touching code.

---

## Key Features

- **Authentic Windows XP & Frutiger Aero Shell:**
  - Interactive `<XpWindow>` containers with 1:1 glossy Luna Minimize, Maximize/Restore, Help, and Close buttons.
  - Bottom Windows XP Start Taskbar with live clock, 2-column Start Menu, and Day/Night theme switcher.
  - Optional XP Welcome Screen with startup audio (`/audio/xp-startup.mp3`) and matching `/admin` XP login screen.
- **Microsoft Word XP Blog Reader:**
  - Markdown articles render inside an authentic Word XP document workspace (`<slug>.doc - Microsoft Word`) with formatting toolbar, ruler, and print support.
- **Windows XP Control Panel CMS (`/admin`):**
  - Modeled after the classic XP Control Panel (Category View + Classic View toggle).
  - **Appearance & Themes:** Edit site name, tagline, hero copy, theme mode, transparent logo, and portraits.
  - **Panel & Window Icons:** Swap icons for every window from the bundled 35-icon XP Icon Pack or upload custom 1:1 PNGs via Vercel Blob.
  - **Portfolio, Blog, About/CV, Inbox & Analytics:** Full CRUD backed by Neon Postgres.
  - **Security Center:** Update admin email/password (`scrypt` hashed) and verify database schema in one click.
- **SEO & GEO Ready:**
  - Dynamic `<title>`, Open Graph, canonical URLs, Schema.org `@graph` JSON-LD (`Person`, `CreativeWork`, `BlogPosting`, `ProfilePage`), and `/llms.txt`.
- **One-Command Bootstrap Package Export:**
  - Run `npm run pack:template` to generate a clean, personal-data-free starter zip (`dist-template/winxp-aero-portfolio-starter.zip`) ready to share or upload as a GitHub Release.

---

## Quick Start (Local Development)

1. **Clone & Install**
   ```bash
   git clone <your-repo-url>
   cd <repo-folder>
   npm install
   ```
2. **Configure Environment**
   Copy `.env.example` to `.env.local` and set your Neon `DATABASE_URL` plus initial admin credentials.
3. **Customize `template.config.json` (Optional)**
   Edit `template.config.json` at the repo root for instant zero-code defaults (branding, icons, welcome screen, and SEO/GEO), or edit everything later via `/admin`.
4. **Run Locally**
   ```bash
   npm run dev
   ```
   To test Vercel `/api/*` serverless routes locally, run `vercel dev`.

---

## Deploy to Vercel + Neon Postgres

1. Push your repository to GitHub and import it into **Vercel**.
2. Connect **Neon Postgres** in Vercel Storage (automatically sets `DATABASE_URL`).
3. *(Optional)* Connect **Vercel Blob** in Vercel Storage to enable direct image/icon uploads inside `/admin` (`BLOB_READ_WRITE_TOKEN`).
4. Once deployed, initialize the 9 Neon Postgres tables in one step by visiting:
   ```text
   https://<your-domain>.vercel.app/api/setup
   ```
   Or log in directly at `/admin` (default seed credentials if `ADMIN_SEED_PASSWORD` is unset: `aufatea1@gmail.com` / `1234aufa` — change immediately in **Control Panel -> Security Center**).

---

## Creating a Clean Downloadable Bootstrap Package

To generate a clean, reusable starter `.zip` without personal data or build caches:

```bash
npm run pack:template
```

This outputs `dist-template/winxp-aero-portfolio-starter.zip`, which you can attach to GitHub Releases or distribute as a standalone bootstrap starter.

---

## License & Attribution

- Source code and architecture are released under the [MIT License](LICENSE).
- Windows XP and Frutiger Aero styling elements are nostalgic community tributes. All logos, icons, and startup audio can be replaced directly inside the Control Panel CMS for custom or commercial branding.
