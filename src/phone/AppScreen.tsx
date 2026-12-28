/**
 * The chrome every phone app shares: a navigation bar (back, title, actions) and a large title over a
 * scrolling body. Exported through the plug-in API so a case's own app looks like the standard ones.
 */
import { useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { Art } from '../blocks/ui/Art';

interface HeaderProps {
  title?: ReactNode;
  /** Back button label; omit for no back button. */
  back?: string;
  onBack?: () => void;
  actions?: ReactNode;
  /** Header sits over content with a blur once it scrolls (default true). */
  glass?: boolean;
}

export function AppHeader({ title, back, onBack, actions, glass = true }: HeaderProps) {
  return (
    <header className={`appbar ${glass ? 'glass' : ''}`}>
      <div className="appbar-side">
        {back !== undefined && (
          <button className="navback" onClick={onBack} aria-label={`Back${back ? ` to ${back}` : ''}`}>
            <svg viewBox="0 0 12 20" aria-hidden="true">
              <path d="M10 2L2 10l8 8" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            <span>{back}</span>
          </button>
        )}
      </div>
      <div className="appbar-title">{title}</div>
      <div className="appbar-side right">{actions}</div>
    </header>
  );
}

interface ScreenProps extends HeaderProps {
  /** Big title at the top of the body (iOS large title). */
  large?: ReactNode;
  children: ReactNode;
  className?: string;
  /** Content pinned under the body (e.g. a composer or a toolbar). */
  footer?: ReactNode;
}

export function AppScreen({ large, children, className = '', footer, ...head }: ScreenProps) {
  // With a large title, the bar's small title fades in once the large one scrolls away (as on iOS).
  const [scrolled, setScrolled] = useState(false);
  return (
    <div className={`appscreen ${className} ${large ? (scrolled ? 'scrolled' : 'top') : ''}`}>
      <AppHeader {...head} title={head.title ?? (large ? undefined : head.title)} />
      <div className="appbody" onScroll={large ? (e) => setScrolled(e.currentTarget.scrollTop > 36) : undefined}>
        {large && <h1 className="largetitle">{large}</h1>}
        {children}
      </div>
      {footer}
    </div>
  );
}

/** Art that fills its box and crops (like object-fit: cover), for thumbnails and wallpapers. Works for inline SVG too. */
export function CoverArt({ src, className = '' }: { src: string | undefined; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  useLayoutEffect(() => {
    const svg = ref.current?.querySelector('svg');
    if (!svg) return;
    svg.setAttribute('preserveAspectRatio', 'xMidYMid slice');
    svg.setAttribute('width', '100%');
    svg.setAttribute('height', '100%');
  }, [src]);
  return (
    <span ref={ref} className={`coverart ${className}`}>
      <Art src={src} />
    </span>
  );
}
