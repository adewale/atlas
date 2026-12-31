import { useEffect } from 'react';

/**
 * Direct requests already have a complete head. Only load the metadata
 * builder and its reference datasets when the route changes or the server
 * didn't supply the right head (e.g. Vite's development fallback).
 */
export function useRouteMetadata(pathname: string, title?: string, description?: string) {
  useEffect(() => {
    const isCurrent = () =>
      document.head.querySelector('link[rel="canonical"]')?.getAttribute('data-atlas-seo') === pathname;
    if (isCurrent()) return;

    let cancelled = false;
    void import('../lib/seo').then(({ applySeoMetadata, getSeoMetadata, getNotFoundMetadata }) => {
      // The router and page may both request metadata, or the user may have
      // navigated again while the chunk was in flight.
      if (cancelled || isCurrent()) return;
      const metadata = getSeoMetadata(pathname);
      if (metadata) {
        applySeoMetadata(metadata);
        return;
      }

      const notFound = getNotFoundMetadata(pathname);
      if (title) notFound.title = `${title} — Atlas`;
      if (description) notFound.description = description;
      applySeoMetadata(notFound);
    }).catch((error: unknown) => {
      if (cancelled || isCurrent()) return;
      // A failed chunk must not leave the previous page's canonical URL
      // and social card attached to the new page.
      document.head.querySelectorAll('[data-atlas-seo]').forEach(node => node.remove());
      document.title = title ? `${title} — Atlas` : 'Atlas';
      console.error('Failed to update Atlas metadata', error);
    });
    return () => { cancelled = true; };
  }, [pathname, title, description]);
}

export function useDocumentTitle(title?: string, description?: string) {
  const pathname = typeof window === 'undefined' ? '/' : window.location.pathname;
  useRouteMetadata(pathname, title, description);
}
