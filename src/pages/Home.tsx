import React, { Suspense, lazy } from 'react';
import { usePortfolio } from '../context/PortfolioContext';
import { SEO } from '../components/SEO';
import { Navbar } from '../components/Navbar';
import { Hero } from '../components/Hero';
import { Toast } from '../components/Toast';

// Lazy-load below-the-fold sections to minimize initial JS parse & speed up FCP/LCP
const PopularCategory = lazy(() => import('../components/PopularCategory').then(m => ({ default: m.PopularCategory })));
const SpecialOffers = lazy(() => import('../components/SpecialOffers').then(m => ({ default: m.SpecialOffers })));
const FeaturedItems = lazy(() => import('../components/FeaturedItems').then(m => ({ default: m.FeaturedItems })));
const TechnicalStack = lazy(() => import('../components/TechnicalStack').then(m => ({ default: m.TechnicalStack })));
const BlogSection = lazy(() => import('../components/BlogSection').then(m => ({ default: m.BlogSection })));
const Footer = lazy(() => import('../components/Footer').then(m => ({ default: m.Footer })));

// On-demand modal chunks (only downloaded when opened)
const ProductQuickViewModal = lazy(() => import('../components/ProductQuickViewModal').then(m => ({ default: m.ProductQuickViewModal })));
const SearchModal = lazy(() => import('../components/SearchModal').then(m => ({ default: m.SearchModal })));
const BlogModal = lazy(() => import('../components/BlogModal').then(m => ({ default: m.BlogModal })));
const SpecialOffersModal = lazy(() => import('../components/SpecialOffersModal').then(m => ({ default: m.SpecialOffersModal })));
const ContactModal = lazy(() => import('../components/ContactModal').then(m => ({ default: m.ContactModal })));

const SectionFallback = () => (
  <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12" aria-hidden="true">
    <div className="h-40 rounded-3xl bg-[#FAF8F8] border border-[#F1EBEB] animate-pulse" />
  </div>
);

export const Home: React.FC = () => {
  const {
    settings,
    activeProject,
    activeArticle,
    isSearchOpen,
    isSpecialHighlightOpen,
    isContactOpen,
    setIsContactOpen,
  } = usePortfolio();

  const seoTitle = settings?.fullName && settings?.title
    ? `${settings.fullName} - ${settings.title}`
    : 'Elieza Mwakyoma - Software Developer & Networker';

  const seoDescription = settings?.bio || 'Professional developer & networking portfolio for Elieza Mwakyoma, featuring full-stack web, mobile Android, networking systems, and database engineering.';

  return (
    <div className="min-h-screen bg-[#FDFBFB] text-[#1E1E24] flex flex-col selection:bg-[#761A30] selection:text-white">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:px-4 focus:py-2 focus:rounded-full focus:bg-[#761A30] focus:text-white focus:text-xs focus:font-bold focus:shadow-lg"
      >
        Skip to main content
      </a>

      <SEO title={seoTitle} description={seoDescription} canonicalPath="/" />
      <Navbar onOpenContact={() => setIsContactOpen(true)} />

      <div className="flex-1 flex flex-col min-w-0">
        <main id="main-content" className="flex-1">
          {/* 1. Above-the-fold Hero */}
          <Hero />

          {/* 2-6. Below-the-fold Sections (code-split + content-visibility: auto) */}
          <Suspense fallback={<SectionFallback />}>
            <div className="cv-auto">
              <PopularCategory />
            </div>
            <div className="cv-auto">
              <SpecialOffers />
            </div>
            <div className="cv-auto">
              <FeaturedItems />
            </div>
            <div className="cv-auto">
              <TechnicalStack />
            </div>
            <div className="cv-auto">
              <BlogSection />
            </div>
          </Suspense>
        </main>

        <Suspense fallback={null}>
          <div className="cv-auto">
            <Footer />
          </div>
        </Suspense>
      </div>

      {/* Interactive Modals (Fetched & mounted strictly on demand) */}
      <Suspense fallback={null}>
        {activeProject && <ProductQuickViewModal />}
        {isSearchOpen && <SearchModal />}
        {activeArticle && <BlogModal />}
        {isSpecialHighlightOpen && <SpecialOffersModal />}
        {isContactOpen && (
          <ContactModal isOpen={isContactOpen} onClose={() => setIsContactOpen(false)} />
        )}
      </Suspense>
      <Toast />
    </div>
  );
};
