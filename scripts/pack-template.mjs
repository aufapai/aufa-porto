import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

const ROOT = process.cwd();
const OUT_DIR = path.join(ROOT, 'dist-template');
const STAGE_DIR = path.join(OUT_DIR, 'winxp-aero-portfolio-starter');
const ZIP_PATH = path.join(OUT_DIR, 'winxp-aero-portfolio-starter.zip');

const INCLUDE_PATHS = [
  'api',
  'db',
  'public/audio',
  'public/icons',
  'public/images/xp-logo.png',
  'public/robots.txt',
  'public/favicon.ico',
  'public/favicon.png',
  'scripts',
  'src',
  '.env.example',
  '.gitignore',
  'CONTRIBUTING.md',
  'DESIGN.md',
  'eslint.config.js',
  'index.html',
  'LICENSE',
  'OPEN-SOURCE-BOOTSTRAP-SPEC.md',
  'package.json',
  'postcss.config.cjs',
  'README.md',
  'tailwind.config.cjs',
  'template.config.json',
  'vercel.json',
  'vite.config.js',
];

function copyRecursive(src, dest) {
  const stat = fs.statSync(src);
  if (stat.isDirectory()) {
    fs.mkdirSync(dest, { recursive: true });
    for (const entry of fs.readdirSync(src)) {
      copyRecursive(path.join(src, entry), path.join(dest, entry));
    }
  } else {
    fs.mkdirSync(path.dirname(dest), { recursive: true });
    fs.copyFileSync(src, dest);
  }
}

if (fs.existsSync(STAGE_DIR)) fs.rmSync(STAGE_DIR, { recursive: true, force: true });
if (fs.existsSync(ZIP_PATH)) fs.rmSync(ZIP_PATH, { force: true });
fs.mkdirSync(STAGE_DIR, { recursive: true });

for (const rel of INCLUDE_PATHS) {
  const src = path.join(ROOT, rel);
  if (fs.existsSync(src)) {
    copyRecursive(src, path.join(STAGE_DIR, rel));
  }
}

// Write a neutral starter template.config.json inside the downloadable package
const starterConfig = {
  branding: {
    siteName: 'MyPortfolio_OS',
    ownerName: 'Your Name',
    ownerRole: 'Product Builder, Designer & Strategist',
    tagline: 'Turning complex ideas into clear systems and memorable brands.',
    heroTitle: "Hi, I'm Your Name",
    heroDescription: 'Customize this headline, your portraits, portfolio case studies, and icons directly from /admin (Windows XP Control Panel CMS).',
    welcomeLogoUrl: '/images/xp-logo.png',
    avatarUrl: '/icons/xp/User Accounts.png',
    cutoutPortraitUrl: '/icons/xp/My Computer.png',
    casualPortraitUrl: '/icons/xp/My Pictures.png',
    locationLabel: 'Your City, Country',
    footerNote: 'WinXP Aero Portfolio Bootstrap (MIT)',
  },
  theme: { defaultMode: 'light' },
  welcomeScreen: {
    enabled: true,
    title: 'MyPortfolio_OS',
    adminTitle: 'Control Panel CMS',
    promptText: 'To begin, click your user name',
    adminPromptText: 'Type your password to open Control Panel CMS',
    soundEnabled: true,
    soundUrl: '/audio/xp-startup.mp3',
  },
  panelIcons: {
    hero: '/icons/xp/My Computer.png',
    systemDialog: '/icons/xp/Help and Support.png',
    pictureViewer: '/icons/xp/My Pictures.png',
    nowPlaying: '/icons/xp/Media Center.png',
    portfolio: '/icons/xp/Folder Opened.png',
    about: '/icons/xp/User Accounts.png',
    blog: '/icons/xp/My Documents.png',
    wordDoc: '/icons/xp/Notepad.png',
    contact: '/icons/xp/OE Create Mail.png',
    startMenu: '/icons/xp/Control Panel.png',
  },
  seoGeo: {
    canonicalUrl: 'https://your-domain.com',
    metaTitle: 'Your Name | Portfolio & Case Studies',
    metaDescription: 'Personal portfolio, case studies, and blog powered by WinXP Aero Portfolio Bootstrap.',
    email: 'hello@your-domain.com',
    linkedinUrl: 'https://linkedin.com',
    instagramUrl: 'https://instagram.com',
    linktreeUrl: '',
  },
};

fs.writeFileSync(
  path.join(STAGE_DIR, 'template.config.json'),
  JSON.stringify(starterConfig, null, 2),
  'utf8'
);

// Compress using PowerShell on Windows or zip on POSIX
if (process.platform === 'win32') {
  execFileSync('powershell', [
    '-NoProfile',
    '-Command',
    `Compress-Archive -Path '${STAGE_DIR}\\*' -DestinationPath '${ZIP_PATH}' -Force`,
  ]);
} else {
  execFileSync('zip', ['-r', ZIP_PATH, '.'], { cwd: STAGE_DIR });
}

fs.rmSync(STAGE_DIR, { recursive: true, force: true });
const sizeKb = Math.round(fs.statSync(ZIP_PATH).size / 1024);
console.log(`Created bootstrap template package: ${ZIP_PATH} (${sizeKb} KB)`);
