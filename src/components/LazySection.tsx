import React, { Suspense, useEffect, useRef, useState } from 'react';

interface LazySectionProps {
  sectionId?: string;
  minHeight?: string;
  rootMargin?: string;
  children: React.ReactNode;
}

const SectionSkeleton: React.FC<{ minHeight: string }> = ({ minHeight }) => (
  <div
    className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10"
    style={{ minHeight }}
    aria-hidden="true"
  >
    <div className="h-36 rounded-3xl bg-[#FAF8F8] border border-[#F1EBEB] animate-pulse" />
  </div>
);

export const LazySection: React.FC<LazySectionProps> = ({
  sectionId,
  minHeight = '220px',
  rootMargin = '350px 0px',
  children,
}) => {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const [shouldRender, setShouldRender] = useState<boolean>(() => {
    if (typeof window === 'undefined') return true;
    if (sectionId && window.location.hash === `#${sectionId}`) return true;
    return !('IntersectionObserver' in window);
  });

  useEffect(() => {
    if (shouldRender) return;

    const handleReveal = (event: Event) => {
      const custom = event as CustomEvent<{ id?: string }>;
      if (!custom.detail?.id || custom.detail.id === sectionId) {
        setShouldRender(true);
      }
    };

    const handleHashChange = () => {
      if (sectionId && window.location.hash === `#${sectionId}`) {
        setShouldRender(true);
      }
    };

    window.addEventListener('portfolio:reveal-section', handleReveal);
    window.addEventListener('hashchange', handleHashChange);

    const node = hostRef.current;
    let observer: IntersectionObserver | null = null;

    if (node && 'IntersectionObserver' in window) {
      observer = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            if (entry.isIntersecting) {
              setShouldRender(true);
              observer?.disconnect();
              break;
            }
          }
        },
        { rootMargin, threshold: 0.01 }
      );
      observer.observe(node);
    }

    return () => {
      window.removeEventListener('portfolio:reveal-section', handleReveal);
      window.removeEventListener('hashchange', handleHashChange);
      observer?.disconnect();
    };
  }, [shouldRender, sectionId, rootMargin]);

  return (
    <div
      ref={hostRef}
      id={!shouldRender && sectionId ? sectionId : undefined}
      className="cv-auto"
    >
      {shouldRender ? (
        <Suspense fallback={<SectionSkeleton minHeight={minHeight} />}>
          {children}
        </Suspense>
      ) : (
        <SectionSkeleton minHeight={minHeight} />
      )}
    </div>
  );
};
