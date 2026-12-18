import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { animate, onScroll } from 'animejs';
import { portfolioStore } from '../utils/adminStore';
import { useAnimeScope } from '../hooks/useAnimeScope';
import { usePageMeta } from '../hooks/usePageMeta';
import XpWindow from '../components/xp/XpWindow';

const renderDescription = (text) => {
  if (!text) return null;

  const lines = text.split('\n');
  const elements = [];
  let listBuffer = [];
  let key = 0;

  const flushList = () => {
    if (listBuffer.length > 0) {
      elements.push(
        <ul key={key++} className="list-disc pl-5 space-y-2 mb-6 text-muted">
          {listBuffer.map((item, i) => (
            <li key={i}>{item}</li>
          ))}
        </ul>
      );
      listBuffer = [];
    }
  };

  lines.forEach((line) => {
    const trimmed = line.trim();
    if (!trimmed) {
      flushList();
      return;
    }
    if (trimmed.startsWith('## ')) {
      flushList();
      elements.push(
        <h2 key={key++} className="font-display font-bold text-2xl text-ink mt-10 mb-4">
          {trimmed.slice(3)}
        </h2>
      );
      return;
    }
    if (trimmed.startsWith('### ')) {
      flushList();
      elements.push(
        <h3 key={key++} className="font-display font-bold text-lg text-accent mt-8 mb-3">
          {trimmed.slice(4)}
        </h3>
      );
      return;
    }
    if (trimmed.startsWith('- ') || trimmed.startsWith('* ')) {
      listBuffer.push(trimmed.slice(2));
      return;
    }

    flushList();
    const parts = trimmed.split(/(\*\*[^*]+\*\*)/g);
    elements.push(
      <p key={key++} className="text-muted mb-5 leading-relaxed">
        {parts.map((part, i) =>
          part.startsWith('**') && part.endsWith('**') ? (
            <strong key={i} className="text-ink font-semibold">
              {part.slice(2, -2)}
            </strong>
          ) : (
            part
          )
        )}
      </p>
    );
  });

  flushList();
  return elements;
};

const CATEGORY_LABELS = {
  'graphic-design': 'Graphic Design',
  'digital-marketing': 'Digital Marketing',
  'ui-ux': 'UI/UX & Systems',
  business: 'Business & Strategy',
  streetwear: 'Streetwear',
};

const ProjectDetail = () => {
  const { id } = useParams();
  const [project, setProject] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    portfolioStore
      .getById(id)
      .then((data) => {
        if (active) setProject(data);
      })
      .catch(() => {
        if (active) setProject(null);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [id]);

  const articleRef = useAnimeScope(() => {
    if (loading || !project) return;
    animate('.reading-progress', {
      scaleX: [0, 1],
      ease: 'linear',
      autoplay: onScroll({
        target: '#project-body',
        enter: 'top top',
        leave: 'bottom bottom',
        sync: true,
      }),
    });
  }, [loading, project]);

  const projectTitle = project?.title || 'Portfolio Case Study';
  const projectDesc = (project?.summary || project?.description || '')
    .replace(/[#*_`>-]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 160);

  usePageMeta({
    title: projectTitle,
    description:
      projectDesc ||
      'Studi kasus B2B Business Development, Systems & Operations (CRM, SQL, ERP), Digital Marketing, dan Brand Design oleh Aufa Rafii Hadibrata.',
    path: `/portfolio/${project?.slug || id}`,
    image: project?.cover_image || project?.image_url || '/images/aufa-batik-laptop.jpg',
    type: 'article',
    jsonLd: project
      ? {
          '@context': 'https://schema.org',
          '@type': 'CreativeWork',
          name: project.title,
          description: projectDesc,
          genre: project.category,
          keywords: Array.isArray(project.tools) ? project.tools.join(', ') : project.category,
          image: project.cover_image || project.image_url || 'https://aufarafii.id/images/aufa-batik-laptop.jpg',
          author: { '@id': 'https://aufarafii.id/#person' },
          url: `https://aufarafii.id/portfolio/${project.slug || id}`,
        }
      : null,
  });

  if (loading) {
    return (
      <div className="min-h-screen bg-canvas flex items-center justify-center pt-16">
        <p className="font-mono text-sm text-muted">Memuat detail studi kasus...</p>
      </div>
    );
  }

  if (!project) {
    return (
      <div className="pt-32 pb-20 min-h-screen bg-canvas text-ink">
        <div className="max-w-xl mx-auto px-4 space-y-4">
          <div className="font-mono text-xs text-muted">404 / NOT FOUND</div>
          <h1 className="font-display font-extrabold text-3xl">Proyek tidak ditemukan</h1>
          <p className="text-sm text-muted">
            Studi kasus yang kamu cari tidak tersedia atau sudah dihapus dari database.
          </p>
          <Link
            to="/"
            className="min-h-[44px] inline-flex items-center px-5 py-2.5 bg-accent text-accent-ink font-mono text-xs font-semibold"
          >
            Kembali ke Beranda
          </Link>
        </div>
      </div>
    );
  }

  const categoryLabel = CATEGORY_LABELS[project.category] || project.category || 'Project';
  const coverImg = project.cover_image || project.image_url;
  const bodyContent = project.content_md || project.description || project.summary;

  return (
    <article ref={articleRef} className="pt-20 pb-20 min-h-screen px-4 sm:px-6 lg:px-8 relative">
      {/* Scroll-linked reading progress bar */}
      <div className="fixed top-14 left-0 right-0 h-1 bg-line/60 z-30">
        <div className="reading-progress h-full bg-accent origin-left scale-x-0" />
      </div>

      <div id="project-body" className="max-w-4xl mx-auto">
        <XpWindow
          title={`${project.title} - Case Study Viewer`}
          subtitle={`C:\\Aufa\\Portfolio\\${project.category || 'project'}`}
          windowKey="portfolio"
          menuItems={['File', 'Edit', 'View', 'Help']}
          statusLeft={project.status_label || 'Verified Case Study'}
          statusRight={categoryLabel}
          bodyClassName="p-6 sm:p-10"
        >
          <div className="mb-6 flex items-center justify-between gap-4">
            <Link
              to={`/${project.category || 'business'}`}
              className="aero-btn-secondary min-h-[40px] inline-flex items-center px-4 py-2 text-xs font-bold"
            >
              Kembali ke {categoryLabel}
            </Link>
            {project.status_label && (
              <span className="font-mono text-xs text-accent font-semibold">{project.status_label}</span>
            )}
          </div>

          <header className="pb-6 border-b border-line space-y-3">
            <div className="font-mono text-xs text-accent font-semibold uppercase">{categoryLabel}</div>
            <h1 className="font-display font-extrabold text-3xl sm:text-4xl leading-tight tracking-tight text-ink">
              {project.title}
            </h1>
            {Array.isArray(project.tools) && project.tools.length > 0 && (
              <div className="flex flex-wrap gap-2 pt-1">
                {project.tools.map((tool) => (
                  <span key={tool} className="px-2.5 py-1 rounded text-xs font-mono border border-line bg-elevated text-ink">
                    {tool}
                  </span>
                ))}
              </div>
            )}
          </header>

          {coverImg && (
            <div className="my-8 aspect-[16/9] w-full rounded overflow-hidden border border-line bg-elevated">
              <img src={coverImg} alt={project.title} className="w-full h-full object-cover" />
            </div>
          )}

          <div className="max-w-none">{renderDescription(bodyContent)}</div>

          {project.external_link && (
            <div className="mt-8 pt-6 border-t border-line flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h3 className="font-display font-bold text-lg text-ink">Tautan Proyek</h3>
                <p className="text-sm text-muted">Lihat demo langsung atau referensi eksternal proyek ini.</p>
              </div>
              <a
                href={project.external_link}
                target="_blank"
                rel="noopener noreferrer"
                className="aero-btn min-h-[42px] inline-flex items-center justify-center px-6 py-2.5 text-xs font-bold"
              >
                Buka Tautan
              </a>
            </div>
          )}
        </XpWindow>
      </div>
    </article>
  );
};

export default ProjectDetail;
