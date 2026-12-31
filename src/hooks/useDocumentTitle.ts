import { useEffect } from 'react';
import type { ElementRecord } from '../lib/types';
import {
  applySeoMetadata,
  getNotFoundMetadata,
  getRouteMetadata,
} from '../lib/seo';

/**
 * Keep metadata correct after client-side navigation. Direct requests receive
 * the same data in their build-generated HTML, so crawlers do not need to run
 * JavaScript to see it.
 */
export function useRouteMetadata(pathname: string, element?: ElementRecord) {
  useEffect(() => {
    const metadata = getRouteMetadata(pathname, symbol => element?.symbol === symbol ? element : undefined);
    applySeoMetadata(metadata ?? getNotFoundMetadata(pathname));
  }, [pathname, element]);
}

export function useDocumentTitle(title?: string, description?: string) {
  const pathname = typeof window === 'undefined' ? '/' : window.location.pathname;
  useEffect(() => {
    const routeMetadata = getRouteMetadata(pathname);
    if (routeMetadata) {
      applySeoMetadata(routeMetadata);
      return;
    }

    const notFound = getNotFoundMetadata(pathname);
    if (title) notFound.title = `${title} — Atlas`;
    if (description) notFound.description = description;
    applySeoMetadata(notFound);
  }, [title, description, pathname]);
}
