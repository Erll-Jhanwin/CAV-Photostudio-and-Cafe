import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import PAGE_METADATA from '../seoPages.json';

const SITE_URL = 'https://cavphotostudiocafe.com';
const DEFAULT_DESCRIPTION = PAGE_METADATA['/'].description;

function setMeta(selector, attributes, content) {
  let element = document.head.querySelector(selector);
  if (!element) {
    element = document.createElement('meta');
    Object.entries(attributes).forEach(([key, value]) => element.setAttribute(key, value));
    document.head.appendChild(element);
  }
  element.setAttribute('content', content);
}

export default function SeoMetadata() {
  const { pathname } = useLocation();

  useEffect(() => {
    const normalizedPath = pathname === '/' ? '/' : pathname.replace(/\/+$/, '');
    const metadata = PAGE_METADATA[normalizedPath];
    const isPrivatePath = /^\/(login|booking-feedback|customer|staff|admin)(\/|$)/.test(normalizedPath);
    const indexable = Boolean(metadata?.indexable) && !isPrivatePath;
    const title = metadata?.title || 'Page not found | CAV Photo Studio & Cafe';
    const description = metadata?.description || DEFAULT_DESCRIPTION;
    const canonicalUrl = `${SITE_URL}${normalizedPath}`;
    const imageUrl = `${SITE_URL}/assets/pics/business/main.jpg`;

    document.title = title;
    setMeta('meta[name="description"]', { name: 'description' }, description);
    setMeta('meta[name="robots"]', { name: 'robots' }, indexable ? 'index,follow,max-image-preview:large' : 'noindex,nofollow');
    setMeta('meta[property="og:type"]', { property: 'og:type' }, 'website');
    setMeta('meta[property="og:site_name"]', { property: 'og:site_name' }, 'CAV Photo Studio & Cafe');
    setMeta('meta[property="og:title"]', { property: 'og:title' }, title);
    setMeta('meta[property="og:description"]', { property: 'og:description' }, description);
    setMeta('meta[property="og:url"]', { property: 'og:url' }, canonicalUrl);
    setMeta('meta[property="og:image"]', { property: 'og:image' }, imageUrl);
    setMeta('meta[property="og:image:alt"]', { property: 'og:image:alt' }, 'CAV Photo Studio & Cafe in Lipa City, Batangas');
    setMeta('meta[name="twitter:card"]', { name: 'twitter:card' }, 'summary_large_image');
    setMeta('meta[name="twitter:title"]', { name: 'twitter:title' }, title);
    setMeta('meta[name="twitter:description"]', { name: 'twitter:description' }, description);

    let canonical = document.head.querySelector('link[rel="canonical"]');
    if (!canonical) {
      canonical = document.createElement('link');
      canonical.rel = 'canonical';
      document.head.appendChild(canonical);
    }
    canonical.href = canonicalUrl;

  }, [pathname]);

  return null;
}
