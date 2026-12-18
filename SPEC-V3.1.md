# WinXP & Frutiger Aero Portfolio CMS - Version 3.1 Specification

**Document ID:** `SPEC-V3.1.md`  
**Target Version:** `v3.1.0`  
**Base Version:** `v3.0.0` (Windows XP Luna + Frutiger Aero Desktop OS, Control Panel CMS, 1:1 Glossy Controls, Curated XP Icon Pack, Neon Postgres + Vercel)  
**Target Branches:** `main` (Live Vercel Demo) & `feat/opensource-xp-bootstrap` (Clean Open-Source Starter)

---

## 1. Overview & v3.1 Delta

Version 3.0 established the **Aufa_OS** desktop shell, transparent Windows XP Welcome Screen + startup sound, 1:1 Luna window control buttons, dynamic per-panel XP icons, and the **Windows XP Control Panel CMS** (`/admin`) backed by Neon Postgres (`site_settings`).

Version 3.1 completes the operating system experience, upgrades analytics and content authoring tools inside the Control Panel, makes the entire Hero/Desktop widget layer and Category taxonomy editable, and translates all default UI and portfolio/blog content into natural, professional **English**:

1. **Classic Windows BSOD Error & 404 Screen (Ref 1)**
2. **Windows Task Manager (Extended) Traffic, Device & IP Monitor (Ref 2)**
3. **Control Panel Desktop & Hero Widgets Manager (Ref 3)**
4. **CMS Categories Manager for Portfolio & Blog (Ref 4)**
5. **Blogger-Style Rich Text + HTML Source + Live Preview Editor (Ref 5 & Ref 6)**
6. **Full English Localization & International Copy Standard**

---

## 2. Feature Specifications

### Feature 1: Classic Windows BSOD Error & 404 Screen (Ref 1)

**Goal:** Replace generic 404 pages and blank React crash screens with an authentic Windows 9x/XP Blue Screen of Death (`#0000AA`) that supports instant keyboard and button recovery back to the Desktop (`/`).

- **New Files:**
  - `src/components/xp/BsodErrorScreen.jsx`
  - `src/components/xp/AppErrorBoundary.jsx`
- **Visual Design (Ref 1):**
  - Full-viewport solid `#0000AA` background with crisp monospace typography (`IBM Plex Mono`, fallback `Courier New`).
  - Centered `#AAAAAA` header badge reading `Windows` in `#0000AA`.
  - Classic diagnostic message block:
    - `An error has occurred. To continue:`
    - `Press Enter to return to Windows, or`
    - `Press CTRL+ALT+DEL / Click Reset below to restart your desktop. All unsaved view states will be reset.`
    - Dynamic error signature line, e.g. `Error: 404 : 016F : PAGE_NOT_FOUND` or `Error: 0E : 016F : RUNTIME_EXCEPTION`.
  - Blinking prompt `Press any key to continue _` plus accessible button controls (`Return to Desktop` and `Reset Desktop`) for mouse and mobile touch users.
- **Interactive Recovery & Wiring:**
  - Keyboard listeners: `Enter`, `Escape`, or `Space` triggers recovery back to `/` (and calls `resetErrorBoundary()` when inside an error boundary).
  - Wrap `<App />` in `<AppErrorBoundary>` in `src/App.jsx`.
  - Add catch-all `<Route path="*" element={<BsodErrorScreen code="404" />} />` in `src/App.jsx`.
  - Update missing item fallbacks in `ProjectDetail.jsx` and `DynamicBlogArticle.jsx` to offer both an archive link and BSOD-consistent recovery.

---

### Feature 2: Windows Task Manager (Extended) Traffic, Device & IP Monitor (Ref 2)

**Goal:** Replace the basic `TrafficTab` in `/admin` with an authentic **Windows Task Manager (Extended)** interface that records and displays real visitor IP addresses, geolocation, device breakdown, page hits, and live usage graphs.

- **New Component:** `src/components/admin/TaskManagerTraffic.jsx`
- **Visual & Functional Architecture (Ref 2):**
  - Authentic classic beveled gray Task Manager frame (`#ECE9D8` / `#D4D0C8` in Day mode, high-contrast dark steel in Night mode) with Luna Blue titlebar `Windows Task Manager (Traffic Monitor)` and Menu Bar (`File`, `Options`, `View`, `Help`).
  - **Tab 1 - Performance (Main View):**
    - **Left Gauges:** Segmented LED-style green-on-black bar meters (`Today Share %` and `Mobile Traffic %`).
    - **Right Oscilloscope History Charts:** Black plot area with dark-green (`#005A00`) gridlines and bright lime (`#00FF00`) + red (`#FF3B30`) SVG polylines showing **Daily Page Views History (Last 14 Days)** and **Desktop vs. Mobile Ratio**.
    - **Bottom 4 Beveled Stat Boxes:**
      1. `Totals`: All Time Views, Today Views, 7-Day Views, 30-Day Views, Unique IPs.
      2. `Device Breakdown`: Desktop, Mobile, Tablet counts and percentages.
      3. `Top Pages`: Ranked route paths with view counts.
      4. `Top Referrers`: Ranked traffic sources with view counts.
  - **Tab 2 - Networking & IPs (Live Visitor Log):**
    - Searchable, sortable table displaying `IP Address`, `Country / City`, `Device`, `Page`, `Referrer`, `Screen Size`, and `Timestamp`.
    - Working `Refresh` and `Clear Traffic Log` buttons with confirmation dialog.
  - **Bottom Status Bar:** `Total Visits: N | Today: N | Unique IPs: N | Neon Postgres Connected`.
- **Database & API Fixes (Resolving Current Bugs):**
  - **Database (`db/schema.sql` & `api/_lib/bootstrap.js`):** Add idempotent columns to `traffic_events`:
    - `ip_address TEXT NOT NULL DEFAULT ''`
    - `country TEXT NOT NULL DEFAULT ''`
    - `city TEXT NOT NULL DEFAULT ''`
    - `device_type TEXT NOT NULL DEFAULT 'desktop'`
  - **Frontend Tracker (`src/utils/adminStore.js`):** Fix `trafficStore.track()` to send `new Blob([JSON.stringify(data)], { type: 'application/json' })` in `navigator.sendBeacon` so Vercel serverless functions reliably parse `req.body`.
  - **Backend Endpoint (`api/traffic.js`):**
    - Accept both `user_agent` / `userAgent` and `screen_size` / `screenSize`.
    - Extract real client IP from `req.headers['x-forwarded-for']?.split(',')[0]?.trim() || req.headers['x-real-ip'] || ''` and geo headers (`x-vercel-ip-country`, `x-vercel-ip-city`).
    - Classify `device_type` (`mobile`, `tablet`, or `desktop`) from User-Agent.
    - Return exact JSON keys expected by the frontend (`totalViews`, `todayViews`, `weekViews`, `monthViews`, `uniqueIps`, `pageViews`, `dailyViews`, `referrers`, `devices`, `recentVisits`).

---

### Feature 3: Control Panel Desktop & Hero Widgets Manager (Ref 3)

**Goal:** Every window, shortcut tile, dialog, and profile widget visible on the main Desktop (Ref 3) must be editable through the Control Panel CMS without editing JSX.

- **Schema Extension (`site_settings.config.heroWidgets` & `template.config.json`):**
  - `welcomeShortcuts`: array of 4 shortcut items (`[{ badge, label, href }]`, e.g. `FOLDER / Case Studies`, `PROFILE / About`, `READER / Blog Notes`, `MESSAGE / Contact`).
  - `systemDialog`: `{ enabled, title, headline, subtext, primaryBtnLabel, primaryBtnHref, secondaryBtnLabel, secondaryBtnHref }`.
  - `nowPlaying`: `{ enabled, windowTitle, eyebrow, title, subtitle, startYear, endYear, progressPercent }`.
  - `portraitFrames`: `{ primaryTitle, primaryStatusLeft, primaryStatusRight, secondaryTitle }`.
- **CMS UI & Frontend Wiring:**
  - Add **Desktop & Hero Widgets** editing section inside Control Panel (`SettingsCategoryEditors.jsx`), allowing instant toggling, renaming, and saving to Neon Postgres.
  - Update `src/components/sections/Hero.jsx` to read all shortcut tiles, System Message dialog content, Now Playing progress card, and Picture Viewer labels from `SiteSettingsContext`.

---

### Feature 4: CMS Categories Manager for Portfolio & Blog (Ref 4)

**Goal:** Allow adding, renaming, reordering, and deleting categories for both **Portfolio Explorer** (Ref 4) and **Blog Reader** directly from the Control Panel CMS.

- **Schema Extension (`site_settings.config`):**
  - `portfolioCategories`: array of `{ id, label, path, description, enabled }` (default: `business`, `graphic-design`, `digital-marketing`, `ui-ux`, `streetwear`).
  - `blogCategories`: array of `{ id, label, enabled }` (default: `Business Strategy`, `Systems & Automation`, `Digital Marketing`, `Career & Journey`).
- **CMS UI & Frontend Wiring:**
  - Add a **Categories Manager** in the Control Panel (accessible from Control Panel Home as well as quick links inside Portfolio and Blog tabs) supporting Add, Rename, Reorder (Up/Down), Toggle Visibility, and Delete.
  - Wire `portfolioCategories` into:
    - `src/components/sections/Projects.jsx` filter tabs and Address Bar path.
    - `src/components/layout/Navbar.jsx` Start Menu & Portfolio dropdown.
    - `src/pages/AdminPanel.jsx` Portfolio category `<select>`.
    - Add a dynamic route `/category/:slug` in `src/App.jsx` using `CategoryExplorerPage.jsx` so any new custom category created in CMS automatically has a working archive page.
  - Wire `blogCategories` into:
    - `src/pages/Blog.jsx` filter tabs above the article list.
    - `src/pages/AdminPanel.jsx` Blog category `<select>` (with option for custom input).

---

### Feature 5: Blogger-Style Rich Text + HTML Source + Live Preview Editor (Ref 5 & Ref 6)

**Goal:** Replace the plain `<textarea>` in both the **Blog** and **Portfolio** CMS editors (Ref 5) with a full Blogger-inspired WYSIWYG + HTML Source + Live Preview editor featuring the toolbar controls shown in Ref 6.

- **New Component:** `src/components/admin/RichHtmlEditor.jsx`
- **Toolbar Controls (Matching Ref 6 Groups):**
  1. **Text Decoration:** Format/Size dropdown (`Paragraph`, `Heading 2`, `Heading 3`, `Small`), Text Color picker, Highlight/Background Color picker, **Bold**, *Italic*, Underline, Strikethrough.
  2. **Layout:** Align Left, Align Center, Align Right, Ordered List (`1.`), Bulleted List (`•`), Blockquote.
  3. **Link:** Insert/Edit Hyperlink (with `target="_blank"` option), Remove Link.
  4. **Video & Image:**
     - Insert Image (direct **Vercel Blob Upload** or external image URL with alt text).
     - Insert Video (YouTube URL automatically converted into a clean responsive `<iframe>` embed).
  5. **Table:** Insert HTML table with configurable rows and columns.
  6. **Find & Replace:** Toggleable inline Find & Replace bar (`Find`, `Replace`, `Replace All`).
  7. **Operations:** Undo, Redo, Fullscreen Workspace toggle.
  8. **Blogger View Mode Tabs:**
     - **Compose:** Interactive visual `contentEditable` canvas.
     - **`<> Source (HTML)`:** Monospace raw HTML editor with synced state.
     - **Live Preview:** Real-time rendered preview matching the **Microsoft Word XP Document** / **Case Study Viewer** layout before publishing.
- **Safe Hybrid Rendering (`src/utils/contentRenderer.js`):**
  - Automatically detects whether stored content is HTML or legacy Markdown.
  - Legacy Markdown articles/projects continue rendering identically.
  - HTML content is sanitized client-side (stripping `<script>`, `on*` inline handlers, `javascript:` URIs) while preserving formatting, colors, alignment, tables, images, links, and YouTube embeds across `DynamicBlogArticle.jsx`, `ProjectDetail.jsx`, and Live Preview.

---

### Feature 6: Full English Content Translation & Natural Copy

**Goal:** Translate all default UI copy, hero text, navigation labels, About/CV section tabs, default portfolio case studies, default blog posts, contact form messages, and seed data into crisp, natural **English** aligned with the owner's English PDF CV and the open-source template audience.

- **Scope of Translation:**
  - `template.config.json` & `api/_lib/bootstrap.js` (seed projects, blog posts, `about_profile` bio/headline/availability).
  - `src/utils/adminStore.js` (`DEFAULT_PORTFOLIO`, `DEFAULT_BLOGS`, `LINKEDIN_ABOUT_DATA`).
  - Frontend components & pages (`Hero.jsx`, `Projects.jsx`, `About.jsx`, `LatestBlog.jsx`, `Contact.jsx`, `AboutPage.jsx`, `Blog.jsx`, `DynamicBlogArticle.jsx`, `ProjectDetail.jsx`, `WordDocumentShell.jsx`, `CategoryExplorerPage.jsx`, `Navbar.jsx`, `Footer.jsx`, `SettingsCategoryEditors.jsx`).
- **Editorial Standard:** Zero em dashes (Unicode U+2014), zero generic AI buzzwords (Anti-Slop R-02, R-16), and clear, idiomatic English for international recruiters, B2B clients, and GitHub developers.

---

## 3. Phased Implementation Plan (v3.1)

| Phase | Scope | Deliverables |
| :--- | :--- | :--- |
| **Phase 1: BSOD Error Screen** | Ref 1 | `BsodErrorScreen.jsx`, `AppErrorBoundary.jsx`, `*` route in `App.jsx`, missing-item recovery in `ProjectDetail.jsx` & `DynamicBlogArticle.jsx`. |
| **Phase 2: Task Manager & IP Tracking** | Ref 2 | `traffic_events` schema columns (`ip_address`, `country`, `city`, `device_type`), `api/traffic.js` + `adminStore.js` `sendBeacon` fix, `TaskManagerTraffic.jsx` with Performance graphs & Networking/IP table. |
| **Phase 3: Hero Widgets & Categories CMS** | Ref 3 & Ref 4 | Extend `template.config.json`, `SiteSettingsContext.jsx`, `SettingsCategoryEditors.jsx`, `Hero.jsx`, `Projects.jsx`, `Blog.jsx`, `Navbar.jsx`, and `/category/:slug` route. |
| **Phase 4: Blogger Rich HTML Editor** | Ref 5 & Ref 6 | `RichHtmlEditor.jsx`, `contentRenderer.js`, integration in `AdminPanel.jsx` (`BlogsTab` & `PortfolioTab`), `DynamicBlogArticle.jsx`, and `ProjectDetail.jsx`. |
| **Phase 5: English Translation & Seed Sync** | Internationalization | Natural English UI labels + translated default portfolio/blog/seed copy across `bootstrap.js`, `adminStore.js`, `template.config.json`, and all UI components. |
| **Phase 6: QA, Build & Dual-Branch Push** | Verification | `npm run build`, `npm run lint`, `npm run pack:template`, local server check, push to `main` (Vercel demo) + `feat/opensource-xp-bootstrap` (clean open-source branch), and verify live `/api/setup` & `/api/traffic`. |
