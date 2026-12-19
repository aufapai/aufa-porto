import fs from 'node:fs';
import path from 'node:path';
import { getSql } from '../api/_lib/db.js';
import { ensureDatabaseReady } from '../api/_lib/bootstrap.js';

for (const envFile of ['.env.local', '.env', 'admin/env.local', 'admin/.env.local']) {
  const full = path.resolve(envFile);
  if (fs.existsSync(full)) {
    const lines = fs.readFileSync(full, 'utf8').split(/\r?\n/);
    for (const line of lines) {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith('#')) continue;
      const eq = trimmed.indexOf('=');
      if (eq > 0) {
        const k = trimmed.slice(0, eq).trim();
        let v = trimmed.slice(eq + 1).trim();
        if ((v.startsWith('"') && v.endsWith('"')) || (v.startsWith("'") && v.endsWith("'"))) {
          v = v.slice(1, -1);
        }
        if (!process.env[k]) process.env[k] = v;
      }
    }
  }
}

const HIGHLIGHTS = [
  {
    slug: 'next-step-networks-erp-brand',
    title: 'Next Step Networks — ERP & Creative Brand Consulting',
    category: 'business',
    summary: 'Berperan sebagai SYS-01 ERP & Business Consultant dalam tim lintas fungsi yang menggabungkan System Blueprint, Creative Social Media, dan Digital Transformation untuk klien F&B, Edu-Tech, dan Travel.',
    cover_image: '/media/articles/nextstep/nextstep-hero.webp',
    gallery_images: [
      '/media/articles/nextstep/nextstep-hero.webp',
      '/media/articles/nextstep/nextstep-services.webp',
      '/media/articles/nextstep/nextstep-projects.webp',
      '/media/articles/nextstep/nextstep-crew.webp',
    ],
    tools: ['ERP Consulting', 'Business Process', 'System Blueprint', 'Sprint Workflow'],
    metrics: [
      { label: 'Sambelin Aja', value: '200 -> 12.000+ views/minggu' },
      { label: 'LaRe’s Music Studio', value: '30 -> 175+ murid (18 bln)' },
    ],
    external_link: 'https://www.nextstepnetworks.biz.id/',
    status_label: 'Active Team (2026)',
    featured: true,
    sort_order: 1,
    video: '/media/articles/nextstep/nextstep-recording.mp4',
  },
  {
    slug: 'febriantina-ux-hotel-feb-ui',
    title: 'Platform Eksperimen Booking Hotel — Riset Doktoral FEB UI',
    category: 'ui-ux',
    summary: 'Platform eksperimen perilaku konsumen (2x2x2 factorial design) yang mensimulasikan 3 desain UI harga OTA (Promo Coret, Breakdown Pajak, Harga Nett) dengan Auto 50-50 cell balancing & ekspor Excel.',
    cover_image: '/media/articles/febriantina-hotel/hotel-admin-stats.webp',
    gallery_images: [
      '/media/articles/febriantina-hotel/hotel-gate.webp',
      '/media/articles/febriantina-hotel/hotel-admin-codes.webp',
      '/media/articles/febriantina-hotel/hotel-admin-survey.webp',
      '/media/articles/febriantina-hotel/hotel-admin-stats.webp',
      '/media/articles/febriantina-hotel/hotel-admin-hotels.webp',
    ],
    tools: ['2x2x2 Factorial UX', 'Auto Cell Balancing', 'Pareto Analytics', 'Vercel'],
    metrics: [
      { label: 'Tracking Sessions', value: '2,436+ sesi' },
      { label: 'Valid Surveys', value: '453 / 508 respons' },
    ],
    external_link: 'https://febriantina-ux-hotel.vercel.app/',
    status_label: 'Live Research (2026)',
    featured: true,
    sort_order: 2,
    video: '/media/articles/febriantina-hotel/hotel-recording.mp4',
  },
  {
    slug: 'phelas-v3-unified-smp-pgri-12',
    title: 'Phelas v3 Unified — Portal SPMB & Tata Usaha SMP PGRI 12',
    category: 'business',
    summary: 'Pembaruan sistem sekolah terpadu yang menyatukan portal SPMB publik 2026/2027 dengan panel admin Tata Usaha (admin.html) berbasis role & PIN di atas Neon PostgreSQL.',
    cover_image: '/media/articles/phelas/phelas-public.webp',
    gallery_images: [
      '/media/articles/phelas/phelas-public.webp',
      '/media/articles/phelas/phelas-admin-dashboard.webp',
      '/media/articles/phelas/phelas-admin-murid.webp',
      '/media/articles/phelas/phelas-admin-spmb.webp',
      '/media/articles/phelas/phelas-admin-surat.webp',
    ],
    tools: ['Neon PostgreSQL', 'SPMB Portal', '3-Data Triangulation', 'Docx/PDF Generator'],
    metrics: [
      { label: 'Data Induk Murid', value: '473 siswa (97,04% match)' },
      { label: 'Persuratan Resmi', value: '7 jenis surat A4 otomatis' },
    ],
    external_link: 'https://phelas-git-v3-unified-phelas-aufa-rafii-hadibratas-projects.vercel.app/',
    status_label: 'v3 Unified (2026)',
    featured: true,
    sort_order: 3,
    video: '/media/articles/phelas/phelas-recording.mp4',
  },
  {
    slug: 'buku-menu-katalog-pintar-hotel-bintang-5',
    title: 'Buku Menu & Katalog Pintar — 5-Star Hotel AI Automation',
    category: 'business',
    summary: 'Mengubah 500+ variasi menu dari Google Flow menjadi 717 hidangan terstruktur dalam 8 kategori di Google AI Studio, lengkap dengan Lampiran 5 Bahan Halal MUI dan ekspor PDF/Excel.',
    cover_image: '/media/articles/hotel-menu-ai/hotel-menu-katalog.webp',
    gallery_images: [
      '/media/articles/hotel-menu-ai/hotel-menu-katalog.webp',
    ],
    tools: ['Google AI Studio', 'Google Flow', 'Gemini Automation', 'Halal Compliance Matrix'],
    metrics: [
      { label: 'Total Hidangan', value: '717 menu terstruktur' },
      { label: 'Kategori Buku Menu', value: '8 kategori + 25 sheet matriks' },
    ],
    external_link: 'https://ai.studio/apps/4ce53793-4876-45db-8517-c01f2a4f1d55',
    status_label: 'Completed (2026)',
    featured: true,
    sort_order: 4,
    video: '/media/articles/hotel-menu-ai/hotel-menu-recording.mp4',
  },
  {
    slug: 'wallpaper-engine-2026-aviation-transit',
    title: 'Wallpaper Engine 2026 Recap — Aviation & Transit Clock Displays',
    category: 'ui-ux',
    summary: 'Dua live desktop wallpaper interaktif di Steam Workshop (Airport Departure Board V2 & IndoRail PIDS Station Clock) yang dibangun dengan Pure HTML5/CSS3/Vanilla JS tanpa beban GPU 3D.',
    cover_image: '/media/wallpaper-engine/images/Hero_Banner_2026_Recap.webp',
    gallery_images: [
      '/media/wallpaper-engine/images/Hero_Banner_2026_Recap.webp',
      '/media/wallpaper-engine/images/airport_v2_amber.webp',
      '/media/wallpaper-engine/images/airport_v2_cyan.webp',
      '/media/wallpaper-engine/images/airport_v2_green.webp',
      '/media/wallpaper-engine/images/indorail_red.webp',
      '/media/wallpaper-engine/images/indorail_amber.webp',
      '/media/wallpaper-engine/images/indorail_green.webp',
      '/media/wallpaper-engine/images/indorail_cyan.webp',
    ],
    tools: ['Pure HTML5', 'CSS3 Hardware-Safe', 'Vanilla JS', 'Wallpaper Engine CEF'],
    metrics: [
      { label: 'Airport V2', value: 'Steam ID 3826096404' },
      { label: 'IndoRail PIDS', value: 'Steam ID 3826915513' },
    ],
    external_link: 'https://steamcommunity.com/sharedfiles/filedetails/?id=3826096404',
    status_label: 'Shipped (2026)',
    featured: true,
    sort_order: 5,
    video: '/media/wallpaper-engine/videos/LinkedIn_Showcase_16x9.mp4',
  },
];

async function main() {
  const pendingMedia = [];
  const sql = getSql();
  await ensureDatabaseReady(sql);

  for (const p of HIGHLIGHTS) {
    const contentMd = `
      <p>${p.summary}</p>
      <figure>
        <video controls preload="metadata" poster="${p.cover_image}">
          <source src="${p.video}" type="video/mp4" />
        </video>
        <figcaption>Screen Recording / Showcase — ${p.title}</figcaption>
      </figure>
    `.trim();

    const rows = await sql`
      INSERT INTO portfolio_projects (
        slug, title, category, summary, content_md, cover_image, gallery_images,
        tools, metrics, external_link, status_label, featured, sort_order, published
      )
      VALUES (
        ${p.slug}, ${p.title}, ${p.category}, ${p.summary}, ${contentMd},
        ${p.cover_image}, ${JSON.stringify(p.gallery_images)}::jsonb,
        ${p.tools}, ${JSON.stringify(p.metrics)}::jsonb,
        ${p.external_link}, ${p.status_label}, ${p.featured}, ${p.sort_order}, TRUE
      )
      ON CONFLICT (slug) DO UPDATE SET
        title = EXCLUDED.title,
        category = EXCLUDED.category,
        summary = EXCLUDED.summary,
        content_md = EXCLUDED.content_md,
        cover_image = EXCLUDED.cover_image,
        gallery_images = EXCLUDED.gallery_images,
        tools = EXCLUDED.tools,
        metrics = EXCLUDED.metrics,
        external_link = EXCLUDED.external_link,
        status_label = EXCLUDED.status_label,
        featured = TRUE,
        sort_order = EXCLUDED.sort_order,
        published = TRUE,
        updated_at = NOW()
      RETURNING id, slug
    `;
    console.log(`Highlight [${rows[0].id}] ${rows[0].slug}`);
  }
  console.log('All 5 portfolio highlights pushed to Neon Postgres!');

  // Register all WebP images and MP4 videos in media_assets so they appear in Admin Media Library
  const mediaRoots = [
    'public/media/articles',
    'public/media/wallpaper-engine/images',
    'public/media/wallpaper-engine/videos',
    'public/media/instagram-carousel',
  ];
  const MIME_MAP = {
    '.webp': 'image/webp',
    '.png': 'image/png',
    '.jpg': 'image/jpeg',
    '.jpeg': 'image/jpeg',
    '.mp4': 'video/mp4',
  };

  let mediaCount = 0;
  for (const root of mediaRoots) {
    const absRoot = path.resolve(root);
    if (!fs.existsSync(absRoot)) continue;
    const walk = (dir) => {
      for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
        const full = path.join(dir, entry.name);
        if (entry.isDirectory()) {
          walk(full);
        } else {
          const ext = path.extname(entry.name).toLowerCase();
          const mime = MIME_MAP[ext];
          if (!mime) continue;
          const relFromPublic = '/' + path.relative(path.resolve('public'), full).replace(/\\/g, '/');
          const pathname = relFromPublic.replace(/^\/+/, '');
          const sizeBytes = fs.statSync(full).size;
          mediaCount++;
          pendingMedia.push({ url: relFromPublic, pathname, mime, sizeBytes });
        }
      }
    };
    walk(absRoot);
  }

  for (const m of pendingMedia) {
    const existing = await sql`SELECT id FROM media_assets WHERE url = ${m.url} LIMIT 1`;
    if (existing.length === 0) {
      await sql`
        INSERT INTO media_assets (url, pathname, mime_type, size_bytes)
        VALUES (${m.url}, ${m.pathname}, ${m.mime}, ${m.sizeBytes})
      `;
    }
  }
  console.log(`Synced ${mediaCount} media files into Neon media_assets!`);
}

main().catch((err) => {
  console.error('Push highlights failed:', err.message);
  process.exit(1);
});
