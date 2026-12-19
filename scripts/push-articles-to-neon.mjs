import fs from 'node:fs';
import path from 'node:path';
import { getSql } from '../api/_lib/db.js';
import { ensureDatabaseReady } from '../api/_lib/bootstrap.js';

// Load .env.local, .env, or admin/env.local if present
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

const ARTICLES = [
  {
    file: 'articles/01-next-step-networks.html',
    slug: 'next-step-networks-sistem-dan-brand-digital',
    title: 'Di Balik Next Step Networks: Kenapa Masalah Marketing Sering Berawal dari Sistem yang Terpecah',
    category: 'Business Strategy',
    excerpt: 'Catatan sebagai SYS-01 ERP & Business Consultant di Next Step Networks: menjembatani sistem operasional, proses bisnis, dan eksekusi brand digital.',
    cover_image: '/media/articles/nextstep/nextstep-hero.webp',
    read_time: '5 min read',
  },
  {
    file: 'articles/02-febriantina-ux-hotel.html',
    slug: 'platform-eksperimen-ux-booking-hotel-feb-ui',
    title: 'Membangun Platform Eksperimen Perilaku Booking Hotel untuk Riset Doktoral FEB UI',
    category: 'Systems & UX',
    excerpt: 'Studi kasus pengembangan platform eksperimen 2x2x2 untuk riset doktoral FEB UI: 3 desain UI harga OTA, auto 50-50 cell balancing, dan analitik Pareto durasi.',
    cover_image: '/media/articles/febriantina-hotel/hotel-admin-stats.webp',
    read_time: '6 min read',
  },
  {
    file: 'articles/03-phelas-v3-unified.html',
    slug: 'phelas-v3-unified-portal-spmb-smp-pgri-12',
    title: 'Phelas v3 Unified: Menyatukan Portal SPMB Publik dan Sistem Tata Usaha SMP PGRI 12 Kota Bogor',
    category: 'Systems & ERP',
    excerpt: 'Pembaruan Phelas v3 Unified: portal SPMB 2026/2027, triangulasi 473 data murid, persuratan resmi 7 jenis, dan sinkronisasi Neon PostgreSQL.',
    cover_image: '/media/articles/phelas/phelas-public.webp',
    read_time: '6 min read',
  },
  {
    file: 'articles/04-interactive-hotel-menu-ai-automation.html',
    slug: 'buku-menu-katalog-pintar-hotel-bintang-5-ai-automation',
    title: 'Buku Menu & Katalog Pintar: Menjinakkan Ratusan Variasi Menu Hotel Bintang 5 dengan AI Automation',
    category: 'Practical AI',
    excerpt: 'Dari 500+ variasi menu Google Flow hingga 717 hidangan terstruktur lengkap dengan matriks bahan halal MUI dan ekspor PDF/Excel di Google AI Studio.',
    cover_image: '/media/articles/hotel-menu-ai/hotel-menu-katalog.webp',
    read_time: '5 min read',
  },
  {
    file: 'articles/Wallpaper Engine Portoffolio.html',
    slug: '2026-recap-wallpaper-engine-aviation-transit-displays',
    title: '2026 Recap: Memindahkan Papan Informasi Publik ke Desktop Tanpa Membebani Mesin',
    category: 'UI/UX & Engineering',
    excerpt: 'Catatan teknis di balik Airport Departure Board V2 dan IndoRail PIDS Station Clock untuk Wallpaper Engine: Pure HTML5/JS tanpa beban GPU 3D.',
    cover_image: '/media/wallpaper-engine/images/Hero_Banner_2026_Recap.webp',
    read_time: '5 min read',
  },
];

function extractSanitizedArticleHtml(htmlPath) {
  const raw = fs.readFileSync(path.resolve(htmlPath), 'utf8');
  const articleMatch = raw.match(/<article[^>]*>([\s\S]*?)<\/article>/i);
  let body = articleMatch ? articleMatch[1] : '';

  if (!body) {
    // Fallback for Wallpaper Engine showcase which uses <section class="project-card"> inside <main>
    const mainMatch = raw.match(/<main[^>]*>([\s\S]*?)<\/main>/i);
    body = mainMatch ? mainMatch[1] : raw;
    body = body
      .replace(/<div class="meta-bar">[\s\S]*?<\/div>\s*<\/div>/i, '')
      .replace(/<footer[\s\S]*?<\/footer>/i, '');
  }

  // Convert interactive switchGallery / switchVideo tab groups into clean <figure> blocks
  // so every screenshot and video renders in WordDocumentShell (which strips onclick handlers).
  body = body.replace(/<div class="theme-tabs"[\s\S]*?<\/div>/gi, (block) => {
    const figures = [];
    const imgRe = /switchGallery\('[^']*',\s*'([^']+)',\s*'([^']+)'/g;
    let m;
    while ((m = imgRe.exec(block)) !== null) {
      figures.push(`<figure><img src="${m[1]}" alt="${m[2]}" /><figcaption>${m[2]}</figcaption></figure>`);
    }
    const vidRe = /switchVideo\('([^']+)',\s*'([^']+)',\s*'([^']*)'/g;
    let v;
    while ((v = vidRe.exec(block)) !== null) {
      const posterAttr = v[3] ? ` poster="${v[3]}"` : '';
      figures.push(`<figure><video controls preload="metadata"${posterAttr}><source src="${v[1]}" type="video/mp4" /></video><figcaption>${v[2]}</figcaption></figure>`);
    }
    return figures.join('\n');
  });

  body = body
    .replace(/<script[\s\S]*?<\/script>/gi, '')
    .replace(/<style[\s\S]*?<\/style>/gi, '')
    .trim();

  return body;
}

async function main() {
  const sql = getSql();
  await ensureDatabaseReady(sql);

  for (const item of ARTICLES) {
    const contentHtml = extractSanitizedArticleHtml(item.file);
    const rows = await sql`
      INSERT INTO blog_posts (slug, title, category, excerpt, content_md, cover_image, author, read_time, published)
      VALUES (
        ${item.slug},
        ${item.title},
        ${item.category},
        ${item.excerpt},
        ${contentHtml},
        ${item.cover_image},
        'Aufa Rafii Hadibrata',
        ${item.read_time},
        TRUE
      )
      ON CONFLICT (slug) DO UPDATE SET
        title = EXCLUDED.title,
        category = EXCLUDED.category,
        excerpt = EXCLUDED.excerpt,
        content_md = EXCLUDED.content_md,
        cover_image = EXCLUDED.cover_image,
        read_time = EXCLUDED.read_time,
        published = TRUE,
        updated_at = NOW()
      RETURNING id, slug, title
    `;
    console.log(`Synced [${rows[0].id}] ${rows[0].slug}`);
  }

  console.log('All 5 articles pushed to Neon Postgres blog_posts!');
}

main().catch((err) => {
  console.error('Push failed:', err.message);
  process.exit(1);
});
