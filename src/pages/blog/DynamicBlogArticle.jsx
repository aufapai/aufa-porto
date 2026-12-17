import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { blogStore } from '../../utils/adminStore';
import { usePageMeta } from '../../hooks/usePageMeta';
import WordDocumentShell from '../../components/xp/WordDocumentShell';
import XpWindow from '../../components/xp/XpWindow';

const renderMarkdown = (text) => {
  if (!text) return null;

  const lines = text.split('\n');
  const elements = [];
  let listBuffer = [];
  let key = 0;

  const flushList = () => {
    if (listBuffer.length > 0) {
      elements.push(
        <ul key={key++} className="list-disc pl-6 space-y-1.5 my-3 text-ink">
          {listBuffer.map((item, i) => (
            <li key={i} className="leading-relaxed">
              {item}
            </li>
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
    if (trimmed === '---') {
      flushList();
      elements.push(<hr key={key++} className="my-6 border-line" />);
      return;
    }
    const imgMatch = trimmed.match(/^!\[([^\]]*)\]\(([^)]+)\)$/);
    if (imgMatch) {
      flushList();
      elements.push(
        <figure key={key++} className="my-5 rounded overflow-hidden border border-line bg-elevated">
          <img
            src={imgMatch[2]}
            alt={imgMatch[1] || 'Ilustrasi artikel'}
            className="w-full max-h-[420px] object-contain bg-elevated"
          />
          {imgMatch[1] && (
            <figcaption className="px-3 py-1.5 text-xs font-mono text-muted border-t border-line">
              {imgMatch[1]}
            </figcaption>
          )}
        </figure>
      );
      return;
    }
    if (trimmed.startsWith('## ')) {
      flushList();
      elements.push(
        <h2 key={key++} className="font-display font-bold text-xl sm:text-2xl text-ink pt-4 pb-1 border-b border-line">
          {trimmed.slice(3)}
        </h2>
      );
      return;
    }
    if (trimmed.startsWith('### ')) {
      flushList();
      elements.push(
        <h3 key={key++} className="font-display font-bold text-lg text-accent pt-3">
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
      <p key={key++} className="text-ink leading-relaxed">
        {parts.map((part, i) =>
          part.startsWith('**') && part.endsWith('**') ? (
            <strong key={i} className="font-bold text-ink">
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

const DynamicBlogArticle = () => {
  const { slug } = useParams();
  const [blog, setBlog] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    blogStore
      .getBySlug(slug)
      .then((post) => {
        if (active) setBlog(post);
      })
      .catch(() => {
        if (active) setBlog(null);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [slug]);

  usePageMeta({
    title: blog?.title || 'Blog Article',
    description:
      blog?.excerpt ||
      'Catatan lapangan tentang B2B business development, CRM, SQL, ERP workflow, digital marketing, dan brand design oleh Aufa Rafii Hadibrata.',
    path: `/blog/${blog?.slug || slug}`,
    image: blog?.coverImage || blog?.cover_image || '/images/aufa-batik-laptop.jpg',
    type: 'article',
    jsonLd: blog
      ? {
          '@context': 'https://schema.org',
          '@type': 'BlogPosting',
          headline: blog.title,
          description: blog.excerpt,
          articleSection: blog.category || 'Business & Systems',
          author: { '@id': 'https://aufarafii.id/#person' },
          publisher: { '@id': 'https://aufarafii.id/#person' },
          image: blog.coverImage || blog.cover_image || 'https://aufarafii.id/images/aufa-batik-laptop.jpg',
          url: `https://aufarafii.id/blog/${blog.slug || slug}`,
        }
      : null,
  });

  if (loading) {
    return (
      <div className="pt-28 pb-20 min-h-screen px-4">
        <div className="max-w-xl mx-auto">
          <XpWindow title="Microsoft Word - Opening document..." collapsible={false} bodyClassName="p-8">
            <p className="font-mono text-sm text-muted">Membuka dokumen artikel dari database...</p>
          </XpWindow>
        </div>
      </div>
    );
  }

  if (!blog) {
    return (
      <div className="pt-28 pb-20 min-h-screen px-4">
        <div className="max-w-xl mx-auto">
          <XpWindow title="Microsoft Word - File Not Found" collapsible={false} bodyClassName="p-8 space-y-4">
            <h1 className="font-display font-bold text-2xl text-ink">Artikel Tidak Ditemukan</h1>
            <p className="text-sm text-muted">
              Dokumen yang kamu cari tidak ada atau sudah dihapus dari database.
            </p>
            <Link to="/blog" className="aero-btn min-h-[40px] inline-flex items-center px-5 py-2 text-xs font-bold">
              Kembali ke Daftar Blog
            </Link>
          </XpWindow>
        </div>
      </div>
    );
  }

  const coverImg = blog.coverImage || blog.cover_image || '';
  const readTime = blog.readTime || blog.read_time || '5 min read';
  const rawDate = blog.date || blog.created_at?.split(' ')[0] || blog.created_at?.split('T')[0] || '';
  let formattedDate = rawDate;
  try {
    if (rawDate) {
      formattedDate = new Date(rawDate).toLocaleDateString('id-ID', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
      });
    }
  } catch {
    formattedDate = rawDate;
  }

  return (
    <WordDocumentShell
      filename={`${blog.slug || slug}.doc`}
      category={blog.category || 'Article'}
      title={blog.title}
      date={formattedDate}
      readTime={readTime}
      author={blog.author || 'Aufa Rafii Hadibrata'}
      coverImage={coverImg}
      excerpt={blog.excerpt}
    >
      {renderMarkdown(blog.content || blog.content_md)}
    </WordDocumentShell>
  );
};

export default DynamicBlogArticle;
