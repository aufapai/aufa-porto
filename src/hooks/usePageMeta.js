import { useEffect } from 'react';

const DEFAULT_SITE_URL = 'https://aufarafii.id';
const DEFAULT_IMAGE = `${DEFAULT_SITE_URL}/images/aufa-batik-laptop.jpg`;

function upsertMeta(selector, attrName, attrValue, content) {
  if (!content) return;
  let el = document.head.querySelector(selector);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attrName, attrValue);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

/**
 * Dynamic SEO & GEO metadata + JSON-LD updater for every portfolio project, blog article, and category page.
 */
export function usePageMeta({
  title,
  description,
  path = '/',
  image = DEFAULT_IMAGE,
  type = 'website',
  jsonLd = null,
}) {
  useEffect(() => {
    const fullTitle = title
      ? `${title} | Aufa Rafii Hadibrata`
      : 'Aufa Rafii Hadibrata | B2B Business Development, Systems & Brand Design';
    const canonicalUrl = `${DEFAULT_SITE_URL}${path.startsWith('/') ? path : `/${path}`}`;
    const resolvedImage = image && image.startsWith('http') ? image : `${DEFAULT_SITE_URL}${image || '/images/aufa-batik-laptop.jpg'}`;

    document.title = fullTitle;
    upsertMeta('meta[name="description"]', 'name', 'description', description);
    upsertMeta('meta[property="og:title"]', 'property', 'og:title', fullTitle);
    upsertMeta('meta[property="og:description"]', 'property', 'og:description', description);
    upsertMeta('meta[property="og:type"]', 'property', 'og:type', type);
    upsertMeta('meta[property="og:url"]', 'property', 'og:url', canonicalUrl);
    upsertMeta('meta[property="og:image"]', 'property', 'og:image', resolvedImage);
    upsertMeta('meta[name="twitter:title"]', 'name', 'twitter:title', fullTitle);
    upsertMeta('meta[name="twitter:description"]', 'name', 'twitter:description', description);
    upsertMeta('meta[name="twitter:image"]', 'name', 'twitter:image', resolvedImage);

    let canonical = document.head.querySelector('link[rel="canonical"]');
    if (!canonical) {
      canonical = document.createElement('link');
      canonical.setAttribute('rel', 'canonical');
      document.head.appendChild(canonical);
    }
    canonical.setAttribute('href', canonicalUrl);

    const existingScript = document.getElementById('dynamic-page-jsonld');
    if (jsonLd) {
      const script = existingScript || document.createElement('script');
      script.id = 'dynamic-page-jsonld';
      script.type = 'application/ld+json';
      script.textContent = JSON.stringify(jsonLd);
      if (!existingScript) document.head.appendChild(script);
    } else if (existingScript) {
      existingScript.remove();
    }
  }, [title, description, path, image, type, jsonLd]);
}
