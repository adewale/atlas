import { useParams, useLoaderData, Link } from 'react-router';
import { getElement } from '../lib/data';
import type { FolioBundle } from '../lib/types';
import Folio from '../components/Folio';
import { useViewTransitionNavigate } from '../hooks/useViewTransition';
import { BACK_LINK_STYLE } from '../lib/theme';
import { VT } from '../lib/transitions';
import PageShell from '../components/PageShell';

export default function Element() {
  const { symbol } = useParams();
  const gridEl = symbol ? getElement(symbol) : undefined;
  const loaderData = useLoaderData() as { folioBundle: FolioBundle } | undefined;
  const folioBundle = loaderData?.folioBundle;
  // The full ElementRecord comes from the folio bundle (loaded by route loader).
  const element = folioBundle?.element;

  const transitionNavigate = useViewTransitionNavigate();

  if (!gridEl || !element) {
    return (
      <PageShell>
        <h1>Element not found</h1>
        <p>
          No element with symbol &ldquo;{symbol}&rdquo;.{' '}
          <Link to="/">Back to periodic table</Link>
        </p>
      </PageShell>
    );
  }

  return (
    <PageShell>
      <Link
        to="/"
        onClick={(e) => { e.preventDefault(); transitionNavigate('/'); }}
        style={{ ...BACK_LINK_STYLE, viewTransitionName: VT.NAV_BACK } as React.CSSProperties}
      >
        ← Table
      </Link>
      <article>
        <Folio element={element} folioBundle={folioBundle} animate={true} />
      </article>
    </PageShell>
  );
}
