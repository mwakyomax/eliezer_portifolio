import React, { useState, useMemo, useEffect } from 'react';
import { ArrowRight, Sparkles } from 'lucide-react';
import { usePortfolio } from '../context/PortfolioContext';
import { resolveMediaUrl } from '../utils/imageUtils';

export const Hero: React.FC = () => {
  const { settings, projects, experiences, isLoading, setIsSpecialHighlightOpen } = usePortfolio();
  const [imgError, setImgError] = useState(false);

  // Reset img error if admin updates profile picture or settings reload
  useEffect(() => {
    setImgError(false);
  }, [settings?.profileImage, settings?.updatedAt]);

  // Safely resolve the display image uploaded by admin
  const displayImage = useMemo(() => {
    if (imgError) return '';
    return resolveMediaUrl(settings?.profileImage);
  }, [settings?.profileImage, imgError]);

  const scrollToProjects = () => {
    window.dispatchEvent(new CustomEvent('portfolio:reveal-section', { detail: { id: 'featured-projects' } }));
    const target = document.getElementById('featured-projects');
    if (target) {
      target.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const fullName = settings?.fullName || 'Elieza Mwakyoma';
  const initials = useMemo(
    () =>
      fullName
        .split(' ')
        .filter(Boolean)
        .slice(0, 2)
        .map((p) => p.charAt(0).toUpperCase())
        .join('') || 'EM',
    [fullName]
  );

  const shippedCount = settings?.stats?.projectsCompleted
    ? `${settings.stats.projectsCompleted}+`
    : isLoading && projects.length === 0
    ? '—'
    : `${projects.length}`;

  const expValue = settings?.stats?.yearsExperience
    ? `${settings.stats.yearsExperience}+ Yrs`
    : isLoading && experiences.length === 0
    ? '—'
    : `${experiences.length} ${experiences.length === 1 ? 'Role' : 'Roles'}`;

  return (
    <section id="hero" className="relative overflow-hidden pt-8 pb-16 lg:pt-16 lg:pb-24">
      {/* Subtle background decorative accent */}
      <div
        aria-hidden="true"
        className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[700px] bg-gradient-to-tr from-[#FAF3F5] via-[#FFF8F9] to-transparent rounded-full -z-10 blur-3xl opacity-60 pointer-events-none"
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8 items-center">

          {/* Left Column: Typography & CTAs */}
          <div className="lg:col-span-7 space-y-6 text-left">

            {/* Sub-eyebrow */}
            <div className="inline-flex items-center space-x-2 px-3.5 py-1.5 rounded-full bg-[#FAF3F5] border border-[#F4ECEE] text-[#761A30] text-xs font-bold tracking-wide">
              <span className="w-2 h-2 rounded-full bg-[#761A30]" aria-hidden="true" />
              <span>{settings?.title || 'Software Developer & Network Specialist'}</span>
            </div>

            {/* Main Headline */}
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black text-[#18181B] tracking-tight leading-[1.12]">
              {settings?.tagline || 'Engineering Scalable Systems, Full-Stack Software & Networks'}
            </h1>

            {/* Descriptive Body */}
            <p className="text-base sm:text-lg text-[#52525B] leading-relaxed max-w-2xl font-normal">
              {settings?.bio ? (
                <span>{settings.bio}</span>
              ) : (
                <>
                  Hi, I'm <strong className="text-[#18181B] font-bold">{fullName}</strong>, a software developer and network specialist building resilient full-stack web platforms, high-throughput network architectures, and offline-first applications.
                </>
              )}
            </p>

            {/* Action Buttons */}
            <div className="flex flex-wrap items-center gap-4 pt-2">
              <button
                type="button"
                onClick={scrollToProjects}
                className="inline-flex items-center space-x-2 px-8 py-4 rounded-full bg-[#761A30] hover:bg-[#5E1426] text-white font-bold text-sm tracking-wider uppercase transition-all shadow-lg hover:shadow-xl hover:-translate-y-0.5 active:translate-y-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#761A30]"
              >
                <span>Explore Projects</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>

              <button
                type="button"
                onClick={() => setIsSpecialHighlightOpen(true)}
                className="inline-flex items-center space-x-2 px-7 py-4 rounded-full bg-white hover:bg-[#FAF8F8] text-[#18181B] font-bold text-sm border border-[#E4E4E7] transition-all shadow-xs hover:border-[#761A30] hover:text-[#761A30] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#761A30]"
              >
                <Sparkles className="w-4 h-4 text-[#761A30]" aria-hidden="true" />
                <span>Featured Milestone</span>
              </button>
            </div>

            {/* Credibility & Production Highlights */}
            <div className="pt-6 border-t border-[#F1EBEB] grid grid-cols-2 sm:grid-cols-3 gap-4">
              <div className="space-y-0.5">
                <span className="text-xl sm:text-2xl font-black text-[#18181B] font-mono tabular-nums">
                  {shippedCount}
                </span>
                <p className="text-xs font-semibold text-[#71717A]">
                  Shipped Systems
                </p>
              </div>

              <div className="space-y-0.5">
                <span className="text-xl sm:text-2xl font-black text-[#761A30] font-mono tabular-nums">
                  {expValue}
                </span>
                <p className="text-xs font-semibold text-[#71717A]">
                  Experience & Focus
                </p>
              </div>

              <div className="col-span-2 sm:col-span-1 space-y-0.5">
                <span className="text-xs font-black text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-1 rounded-full inline-block">
                  Available Now
                </span>
                <p className="text-xs font-semibold text-[#71717A]">
                  Full-time & Contracts
                </p>
              </div>
            </div>

          </div>

          {/* Right Column: Arched LCP Visual */}
          <div className="lg:col-span-5 relative flex justify-center">
            <div className="animate-hero-reveal relative w-full max-w-[380px] sm:max-w-[420px] aspect-[4/5] rounded-t-[140px] sm:rounded-t-[180px] rounded-b-[44px] bg-gradient-to-b from-[#761A30] via-[#651528] to-[#450B19] shadow-2xl p-3 flex flex-col justify-end overflow-hidden group">
              <div className="absolute inset-0 rounded-t-[140px] sm:rounded-t-[180px] rounded-b-[44px] border-4 border-white/15 pointer-events-none" />

              {displayImage ? (
                <img
                  src={displayImage}
                  alt={fullName}
                  width={420}
                  height={525}
                  loading="eager"
                  referrerPolicy="no-referrer"
                  fetchPriority="high"
                  decoding="async"
                  onError={() => setImgError(true)}
                  className="w-full h-full object-cover rounded-t-[130px] sm:rounded-t-[170px] rounded-b-[38px] group-hover:scale-105 transition-transform duration-700"
                />
              ) : (
                <div className="w-full h-full rounded-t-[130px] sm:rounded-t-[170px] rounded-b-[38px] bg-gradient-to-b from-[#2B0811] via-[#1E0911] to-[#120408] flex flex-col items-center justify-center p-6 text-center relative overflow-hidden">
                  <div className="w-36 h-36 rounded-full bg-[#761A30]/30 blur-2xl absolute" />

                  <div className="relative w-24 h-24 sm:w-28 sm:h-28 rounded-3xl bg-gradient-to-br from-[#761A30] to-[#3B0C18] border-2 border-white/20 shadow-2xl flex items-center justify-center mb-4 group-hover:scale-105 transition-transform">
                    <span className="text-white font-serif font-black text-3xl sm:text-4xl tracking-wider">
                      {initials}
                    </span>
                  </div>

                  <h3 className="text-white font-black text-lg sm:text-xl tracking-tight">
                    {fullName}
                  </h3>
                  <p className="text-white/70 text-xs mt-1 font-medium max-w-[200px]">
                    {settings?.title || 'Software Developer & Network Specialist'}
                  </p>

                  <div className="mt-4 px-3 py-1 rounded-full bg-white/10 border border-white/15 text-white/90 text-[11px] font-bold tracking-wider uppercase">
                    B.Sc. Computer Science
                  </div>
                </div>
              )}
            </div>
          </div>

        </div>
      </div>
    </section>
  );
};
