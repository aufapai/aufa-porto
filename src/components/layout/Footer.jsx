import React from 'react';
import { Link } from 'react-router-dom';

const Footer = () => {
  return (
    <footer className="pb-16 pt-6 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto xp-window px-4 py-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="space-y-0.5">
          <div className="font-display font-bold text-sm text-ink">
            Aufa Rafii&apos; Hadibrata / Aufa_OS v2
          </div>
          <p className="text-xs text-muted font-mono">
            Bogor, Indonesia | Powered by Neon Postgres + Anime.js v4
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs font-semibold">
          <Link to="/about" className="text-muted hover:text-accent transition-colors">
            About &amp; CV
          </Link>
          <Link to="/business" className="text-muted hover:text-accent transition-colors">
            Portfolio
          </Link>
          <Link to="/blog" className="text-muted hover:text-accent transition-colors">
            Blog
          </Link>
          <a
            href="https://www.linkedin.com/in/aufa-hadibrata/"
            target="_blank"
            rel="noopener noreferrer"
            className="text-muted hover:text-accent transition-colors"
          >
            LinkedIn
          </a>
          <a
            href="mailto:aufatea1@gmail.com"
            className="text-muted hover:text-accent transition-colors"
          >
            Email
          </a>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
