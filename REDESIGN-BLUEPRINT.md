# Redesign Blueprint: Aufa Rafii' Portfolio v2 (Anti-Slop UI + Anime.js v4 + Neon Postgres on Vercel)

> **Branch:** `redesign/anime-neon-postgres`  
> **Status:** Blueprint & Architecture Spec (menunggu konfirmasi `DESIGN.md` sebelum eksekusi UI)  
> **Stack Target:** React 19 + Vite 7 + Tailwind CSS + Anime.js v4 + Vercel Serverless API + Neon Postgres + Vercel Blob (Upload Media)

---

## 1. Audit Kondisi Saat Ini (Anti-Slop & Technical Audit)

Hasil inspeksi langsung terhadap codebase `aufa-porto` pada branch `main` menunjukkan beberapa pola AI slop dan hutang teknis yang harus dibersihkan sebelum redesign:

### A. Temuan Visual & UI (`antislop-ui`)
| Lokasi | Temuan Saat Ini | Aturan Terkait | Rencana Perbaikan |
| :--- | :--- | :--- | :--- |
| `src/components/sections/Hero.jsx` | 3 lingkaran blur (`blur-[100px]`, `animate-blob`) warna biru/ungu/cyan berputar terus-menerus tanpa henti | R-01, R-13, R-19 | Hapus semua ambient blob loop. Ganti dengan komposisi tipografi editorial + foto profil terbingkai tegas dan entrance timeline sekali jalan via Anime.js v4. |
| `src/components/sections/Hero.jsx` | Pill eyebrow badge `"Available for Hire"` dengan `rounded-full` + `backdrop-blur-sm` di atas H1 | R-09 | Hapus pill eyebrow dekoratif. Jika status ketersediaan benar-benar aktif, tampilkan sebagai metadata teks datar yang terhubung ke toggle di Admin Panel (Neon DB). |
| `Hero.jsx`, `About.jsx`, `Projects.jsx`, `Contact.jsx` | Gradasi biru-cyan-ungu (`from-cyan-400 to-blue-500`, `from-violet-400 to-fuchsia-400`) pada heading dan CTA di seluruh halaman | R-01, R-29 | Ganti dengan palet terkunci (maksimal 2-3 warna inti + 1 aksen tajam yang hanya muncul di momen kunci). |
| `tailwind.config.cjs` & `src/index.css` | Dark mode default (`#0F172A` Slate-900 + `#1E293B` Slate-800) + font default `Inter` & `Outfit` tanpa light/dark toggle | R-06, R-21, R-34 | Pilih tipografi berkarakter sesuai brand Aufa (bukan default AI) dan sediakan Light/Dark toggle yang terverifikasi kontras WCAG AA di kedua mode (R-25). |
| `src/components/sections/Projects.jsx` | 4 kartu identik ukuran & layout-nya, dan datanya **hardcoded** di file JSX (tidak ikut update saat tambah proyek di Admin Panel) | R-14, C-2 | Ubah menjadi layout asimetris berhierarki (1 flagship case study besar + daftar/grid terstruktur) yang mengambil data real-time dari Neon Postgres (`featured = true`). |
| `src/components/sections/About.jsx` | Ikon emoji `✉️` pada tombol Email Me dan daftar Experience hardcoded di homepage | R-04, C-3 | Hapus emoji dekoratif, gunakan ikon vector yang konsisten, dan tarik daftar experience terbaru langsung dari tabel `about_profile` di Neon Postgres. |
| `src/components/layout/Navbar.jsx` | Container navbar tidak memakai `flex items-center justify-between`, dan menu mobile kehilangan link `/about` | R-03, R-24 | Perbaiki struktur flex header, samakan seluruh destinasi navigasi desktop & mobile, pastikan tap target minimal 44px dan keyboard navigable (`Tab`, `Enter`, `Escape`). |

### B. Temuan Arsitektur & Keamanan Backend
1. **Ketergantungan PHP + cPanel MySQL (`admin/api/*.php`)**: Tidak bisa berjalan langsung di Vercel. Harus dimigrasikan ke Vercel Serverless Functions (`/api/*.js` atau `/api/*.ts`) yang terhubung langsung ke **Neon Postgres**.
2. **Hardcoded Admin Password di Frontend**: `src/utils/adminStore.js` baris 29 menyimpan kredensial login plaintext sebagai fallback dev mode. Wajib dihapus total dan diganti autentikasi server-side (`scrypt`/`bcrypt` + HttpOnly signed cookie / JWT).
3. **Upload Gambar Masih Manual URL**: Di `portfolio_projects` dan `blog_posts`, admin masih harus paste URL eksternal (`image_url`). Dengan migrasi ke Vercel, kita bisa menambahkan endpoint upload file langsung (drag-and-drop) ke **Vercel Blob** (atau Cloudinary) yang otomatis menyimpan URL-nya ke Neon Postgres.

---

## 2. Arah Desain & Kontrak `antislop-ui` (Draft `DESIGN.md`)

> **Catatan R-37 (Design Direction Required):** Saat ini repo belum memiliki file `DESIGN.md`. Sebelum kita menulis kode UI, kamu perlu memilih atau menyesuaikan salah satu arah visual di bawah agar hasil akhirnya punya karakter asli brand **Aufa Rafii' Hadibrata** (gabungan *Business Growth Consultant*, *Process Systems Builder*, dan *Visual/Streetwear Designer*), bukan template AI generik.

### Design Read (Target)
> Reading this as: **Personal portfolio & case study showcase** untuk founder UMKM, recruiter Business/Growth, dan klien branding, dengan gaya **Editorial Systems Studio**, dial **ENERGY 3 / RHYTHM 3 / MOTION 2**.

### Opsi Arah Visual (Pilih 1 untuk dikunci ke `DESIGN.md`)
1. **Opsi A: Editorial Warm Stone (Rekomendasi)**
   - **Karakter:** Seperti publikasi studio strategi & desain kelas atas, bersih tapi hangat dan berwibawa.
   - **Palet:** Light base `#F6F4EF` (Warm Paper) + Ink `#141413` + Surface `#EBE7DE` | Dark base `#121211` (Charcoal Ink) + Text `#F2EFE9` + Surface `#1C1B19` | **1 Aksen Tunggal:** `#C84B31` (Terracotta / Vermilion) hanya untuk primary CTA, active indicator, dan angka highlight.
   - **Tipografi:** Display `Instrument Serif` atau `Syne` (karakter editorial/creative) + Body `Plus Jakarta Sans` (keterbacaan tinggi untuk studi kasus bisnis panjang) + Mono `IBM Plex Mono` hanya untuk label metadata numerik/tanggal.
2. **Opsi B: Swiss Grid & Signal Cobalt**
   - **Karakter:** Tajam, sistematis, berorientasi data dan arsitektur proses bisnis.
   - **Palet:** Crisp Off-White `#FAFAFA` + Jet Black `#0A0A0A` | Dark `#09090B` + `#F4F4F5` | **1 Aksen Tunggal:** `#1D4ED8` (Signal Cobalt).
   - **Tipografi:** `Space Grotesk` (dengan alasan: mencerminkan presisi sistem) + `DM Sans`.
3. **Opsi C: Streetwear Monochrome + Acid Lime**
   - **Karakter:** Lebih berani, menonjolkan sisi kreatif, streetwear, dan visual branding.
   - **Palet:** Matte Obsidian `#0D0D0D` + Chalk `#F5F5F0` | Light mode `#F5F5F0` + `#0D0D0D` | **1 Aksen Tunggal:** `#B8E600` (Acid Lime pada dark) / `#4D6600` (Olive Lime pada light agar lulus kontras WCAG AA 4.5:1).

### Kontrak Levers & R-31 (Alasan Satu Baris per Keputusan)
- **One Focal Point per Screen:** Di Hero, fokus tunggal adalah headline nilai bisnis + potret Aufa; tidak ada background orbs atau badge berlebih yang berebut perhatian.
- **Whitespace as Structure:** Jarak antar section tidak seragam (`py-16`, `py-28`, `py-20`) mengikuti ritme cerita (RHYTHM 3): Hero asimetris -> Selected Case Studies (1 fitur utama besar + daftar proyek bernomor) -> Process & Experience Split -> Blog Insights -> Contact.
- **Identity Motif:** Garis tipis struktural `1px` dengan penomoran indeks editorial (`01`, `02`, `03`) yang konsisten di setiap proyek, studi kasus, dan navigasi.
- **UI States Wajib (R-27):** Setiap daftar proyek, artikel blog, dan tabel admin memiliki Empty State (dengan aksi lanjut), Loading State (spesifik sedang memuat apa), dan Error State (dengan tombol retry).

---

## 3. Koreografi Motion dengan Anime.js v4 (`animejs`)

Kita menggunakan **Anime.js v4** (`npm install animejs`) yang sudah modular dan tree-shakeable (`animate`, `createTimeline`, `stagger`, `onScroll`, `createScope`, `spring`).

### Prinsip Anti-Slop Motion (R-19, Dial: `MOTION 2`)
- **Dilarang:** Endless loop / floating / pulsing tanpa pemicu user, atau menumpuk Fade + Scale + Bounce di semua elemen.
- **Wajib:** Hormati `window.matchMedia('(prefers-reduced-motion: reduce)')` dan selalu bersihkan animasi di React 19 StrictMode menggunakan `createScope().revert()`.

### Peta Koreografi per Komponen
| Area | API Anime.js v4 | Tujuan UX (R-19) |
| :--- | :--- | :--- |
| **Hero Entrance (Sekali Jalan)** | `createTimeline()` + `stagger(60)` | Mengarahkan mata secara berurutan: Headline -> Subheadline -> CTA -> Portrait reveal (`clipPath` + subtle `y: [24, 0]`, durasi total <= 750ms). |
| **Scroll-Linked Progress & Section Reveal** | `onScroll({ target, enter, leave })` | Memicu animasi hanya saat elemen benar-benar masuk viewport (bukan `opacity: 0` selamanya jika JS lambat), dan menampilkan reading progress bar tipis di halaman Blog & Project Detail. |
| **Project Index & Filter Transition** | `animate()` + `stagger(40)` | Saat user memfilter kategori (`Business`, `Graphic Design`, `Digital Marketing`, `UI/UX`, `Streetwear`), daftar proyek melakukan transisi stagger yang snappy (280ms, easing `outExpo`). |
| **Micro-Interaction Tombol & Drawer** | `animate()` + `spring()` | Feedback taktil halus saat membuka Mobile Navigation Drawer atau modal konfirmasi di Admin Panel. |

### Contoh Pola React Hook Aman (`src/hooks/useAnimeScope.js`)
```js
import { useEffect, useRef } from 'react';
import { createScope } from 'animejs';

export function useAnimeScope(setupFn, deps = []) {
  const rootRef = useRef(null);

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced || !rootRef.current) return;

    const scope = createScope({ root: rootRef }).add((self) => {
      setupFn(self, rootRef.current);
    });

    return () => scope.revert();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);

  return rootRef;
}
```

---

## 4. Arsitektur Backend: Neon Postgres + Vercel

Migrasi dari arsitektur lama (**cPanel + PHP + MySQL**) ke arsitektur modern serverless (**Vercel + Neon Postgres**):

```text
[React 19 + Vite SPA]
   │
   ├── GET/POST/PUT/DELETE /api/*  ──▶  [Vercel Serverless Functions (/api)]
   │                                          │
   │                                          ├──▶ [Neon Postgres] (@neondatabase/serverless)
   │                                          └──▶ [Vercel Blob]   (@vercel/blob - upload gambar)
   │
   └── Static Assets + SPA Rewrite ──▶  [Vercel Edge CDN (vercel.json)]
```

### A. Skema Database PostgreSQL (Neon)
Disimpan di `db/schema.sql` dan dijalankan sekali via script migrasi (`npm run db:migrate`):

```sql
-- 1. Admin Users & Sessions
CREATE TABLE IF NOT EXISTS admin_users (
  id SERIAL PRIMARY KEY,
  email TEXT UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  name TEXT NOT NULL DEFAULT 'Aufa Rafii',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  last_login TIMESTAMPTZ
);

CREATE TABLE IF NOT EXISTS admin_sessions (
  id SERIAL PRIMARY KEY,
  user_id INT NOT NULL REFERENCES admin_users(id) ON DELETE CASCADE,
  token_hash TEXT UNIQUE NOT NULL,
  expires_at TIMESTAMPTZ NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. Portfolio Projects (Dinamis untuk Homepage + Semua Halaman Kategori)
CREATE TABLE IF NOT EXISTS portfolio_projects (
  id SERIAL PRIMARY KEY,
  slug TEXT UNIQUE NOT NULL,
  title TEXT NOT NULL,
  category TEXT NOT NULL, -- 'business' | 'graphic-design' | 'digital-marketing' | 'ui-ux' | 'streetwear'
  summary TEXT NOT NULL DEFAULT '',
  content_md TEXT NOT NULL DEFAULT '',
  cover_image TEXT NOT NULL DEFAULT '',
  gallery_images JSONB NOT NULL DEFAULT '[]'::jsonb,
  tools TEXT[] NOT NULL DEFAULT '{}',
  metrics JSONB NOT NULL DEFAULT '[]'::jsonb, -- misal: [{"label":"Efisiensi","value":"7 hari -> 3 hari"}]
  external_link TEXT NOT NULL DEFAULT '',
  status_label TEXT NOT NULL DEFAULT '',
  featured BOOLEAN NOT NULL DEFAULT FALSE,
  sort_order INT NOT NULL DEFAULT 0,
  published BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_projects_category ON portfolio_projects(category);
CREATE INDEX IF NOT EXISTS idx_projects_featured ON portfolio_projects(featured, sort_order);

-- 3. Blog Posts
CREATE TABLE IF NOT EXISTS blog_posts (
  id SERIAL PRIMARY KEY,
  slug TEXT UNIQUE NOT NULL,
  title TEXT NOT NULL,
  category TEXT NOT NULL DEFAULT '',
  excerpt TEXT NOT NULL DEFAULT '',
  content_md TEXT NOT NULL DEFAULT '',
  cover_image TEXT NOT NULL DEFAULT '',
  author TEXT NOT NULL DEFAULT 'Aufa Rafii',
  read_time TEXT NOT NULL DEFAULT '5 min read',
  published BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 4. About Profile & CV (Single-row JSONB CMS)
CREATE TABLE IF NOT EXISTS about_profile (
  id INT PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  name TEXT NOT NULL,
  headline TEXT NOT NULL,
  bio TEXT NOT NULL,
  availability_status TEXT NOT NULL DEFAULT '',
  skills JSONB NOT NULL DEFAULT '[]'::jsonb,
  custom_skills JSONB NOT NULL DEFAULT '[]'::jsonb,
  experience JSONB NOT NULL DEFAULT '[]'::jsonb,
  education JSONB NOT NULL DEFAULT '[]'::jsonb,
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  social JSONB NOT NULL DEFAULT '{}'::jsonb,
  portfolio_links JSONB NOT NULL DEFAULT '[]'::jsonb,
  achievements JSONB NOT NULL DEFAULT '[]'::jsonb,
  section_order JSONB NOT NULL DEFAULT '[]'::jsonb,
  cv_markdown TEXT NOT NULL DEFAULT '',
  contact_menu_target TEXT NOT NULL DEFAULT 'section',
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 5. Contact Messages
CREATE TABLE IF NOT EXISTS contact_messages (
  id SERIAL PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  subject TEXT NOT NULL DEFAULT '',
  message TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'unread' CHECK (status IN ('unread', 'read', 'replied')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 6. Traffic Events
CREATE TABLE IF NOT EXISTS traffic_events (
  id BIGSERIAL PRIMARY KEY,
  page TEXT NOT NULL,
  referrer TEXT NOT NULL DEFAULT 'Direct',
  user_agent TEXT NOT NULL DEFAULT '',
  screen_size TEXT NOT NULL DEFAULT '',
  visit_date DATE NOT NULL DEFAULT CURRENT_DATE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_traffic_date ON traffic_events(visit_date);

-- 7. Media Assets (Tracking upload dari Admin Panel)
CREATE TABLE IF NOT EXISTS media_assets (
  id SERIAL PRIMARY KEY,
  url TEXT NOT NULL,
  pathname TEXT NOT NULL,
  mime_type TEXT NOT NULL,
  size_bytes INT NOT NULL DEFAULT 0,
  uploaded_by INT REFERENCES admin_users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
```

### B. Struktur Vercel Serverless API (`/api`)
| Endpoint | Method | Akses | Fungsi |
| :--- | :--- | :--- | :--- |
| `/api/auth` | `POST`, `GET`, `DELETE` | Public / Admin | Login (hash check + set session), check session, logout |
| `/api/portfolio` | `GET`, `POST`, `PUT`, `DELETE` | Public (GET) / Admin | CRUD proyek portofolio, filter `?category=` / `?featured=1` / `?slug=` |
| `/api/blogs` | `GET`, `POST`, `PUT`, `DELETE` | Public (GET) / Admin | CRUD artikel blog & markdown content |
| `/api/about` | `GET`, `PUT` | Public (GET) / Admin | Ambil & update profil About + CV markdown |
| `/api/messages` | `POST`, `GET`, `PATCH`, `DELETE` | Public (POST) / Admin | Kirim pesan kontak & manajemen inbox admin |
| `/api/traffic` | `POST`, `GET`, `DELETE` | Public (POST) / Admin | Catat pageview & ambil statistik harian |
| `/api/upload` | `POST` | Admin Only | Upload gambar (JPG/PNG/WebP <= 5MB) ke Vercel Blob, simpan ke `media_assets`, return `{ url }` |

### C. Environment Variables di Vercel
Karena Neon Postgres sudah terhubung di Vercel app kamu, pastikan variabel berikut aktif di **Vercel Project Settings -> Environment Variables** (dan `.env.local` untuk dev lokal via `vercel dev`):
- `DATABASE_URL` (otomatis terisi oleh integrasi Neon di Vercel)
- `BLOB_READ_WRITE_TOKEN` (jika memakai Vercel Blob untuk upload gambar langsung dari Admin Panel)
- `ADMIN_SEED_EMAIL` & `ADMIN_SEED_PASSWORD` (hanya untuk seed user admin pertama kali)
- `SESSION_SECRET` (string acak 32+ karakter untuk signing session token)

### D. `vercel.json` (SPA Routing + API)
```json
{
  "rewrites": [
    { "source": "/api/(.*)", "destination": "/api/$1" },
    { "source": "/(.*)", "destination": "/index.html" }
  ]
}
```

---

## 5. Roadmap Eksekusi di Branch `redesign/anime-neon-postgres`

| Phase | Fokus | Deliverable Utama |
| :--- | :--- | :--- |
| **Phase 1: Direction Lock** | Finalisasi `DESIGN.md` | Mengunci palet warna, tipografi, dial (`ENERGY/RHYTHM/MOTION`), dan struktur navigasi sesuai pilihan Aufa. |
| **Phase 2: Neon Postgres & Vercel API** | Backend & Data Migration | Install `@neondatabase/serverless` (+ `@vercel/blob`), buat `db/schema.sql`, `db/seed.mjs` (migrasi seluruh data lama dari `admin/schema.sql`), buat `/api/*` endpoints, update `src/utils/apiConfig.js` & `adminStore.js` (hapus hardcoded password). |
| **Phase 3: Redesign UI + Anime.js v4** | Frontend Craft | Install `animejs`, implementasi Design Tokens + Light/Dark toggle, bangun ulang `Navbar`, `Hero`, `Projects` (dinamis dari DB), `About`, `Blog`, `ProjectDetail`, dan `Contact` dengan koreografi Anime.js v4. |
| **Phase 4: Dynamic Admin Upload (`/z8admin`)** | CMS & Media Upload | Redesign Admin Panel sesuai prinsip `antislop-ui` (fokus ke aksi utama: kelola proyek, upload gambar drag-and-drop, toggle `featured`/`published`, kelola blog & pesan masuk). |
| **Phase 5: Verification & Delivery Gate** | Quality Assurance | Jalankan build (`npm run build`), uji klik seluruh kontrol interaktif (R-35), cek mobile 360px (R-03), cek kontras WCAG AA Light/Dark (R-25, R-34), cek keyboard navigation (R-32), lalu laporkan Delivery Gate PASS/FAIL sebelum merge ke `main`. |

---

## 6. Keputusan yang Perlu Dikonfirmasi Sebelum Coding
1. **Arah Visual (`DESIGN.md`)**: Pilih **Opsi A (Editorial Warm Stone)**, **Opsi B (Swiss Grid + Cobalt)**, atau **Opsi C (Streetwear Monochrome + Lime)** (atau sebutkan warna/referensi favoritmu sendiri).
2. **Storage Upload Gambar**: Mau pakai **Vercel Blob** (paling native di Vercel, free tier tersedia) atau **Cloudinary**?
3. **Mode Tema**: Mau **Light default + Dark toggle** atau **Dark default + Light toggle**?
