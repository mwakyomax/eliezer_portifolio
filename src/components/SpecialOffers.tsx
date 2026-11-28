import React, { useState, useEffect } from 'react';
import { ArrowRight, Layers, CheckCircle2 } from 'lucide-react';
import { usePortfolio } from '../context/PortfolioContext';
import { resolveMediaUrl } from '../utils/imageUtils';

export const SpecialOffers: React.FC = () => {
  const { projects, isLoading, setIsSpecialHighlightOpen, setActiveProject } = usePortfolio();
  const [imgError, setImgError] = useState(false);

  const featuredProj = projects.find((p) => p.featured) || projects[0];
  const resolvedProjImage = resolveMediaUrl(featuredProj?.image);

  useEffect(() => {
    setImgError(false);
  }, [resolvedProjImage]);

  if (!featuredProj) {
    if (isLoading) {
      return (
        <section className="py-8 sm:py-12">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="rounded-[36px] h-72 bg-[#FAF3F5] animate-pulse border border-[#F1EBEB]" />
          </div>
        </section>
      );
    }
    return null;
  }

  const displayImage = imgError ? '' : resolvedProjImage;
  const displayTitle = featuredProj.title;
  const displayCategory = featuredProj.category;
  const techs = featuredProj.technologies || [];
  const displayTech = techs.slice(0, 3).join(', ');
  const highlightTags = techs.length > 0 ? techs.slice(0, 3) : [displayCategory];

  const handleOpenShowcase = () => {
    if (featuredProj) {
      setActiveProject(featuredProj);
    } else {
      setIsSpecialHighlightOpen(true);
    }
  };

  return (
    <section className="py-8 sm:py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

        {/* Banner Container */}
        <div className="relative rounded-[36px] overflow-hidden bg-gradient-to-r from-[#631427] via-[#761A30] to-[#450B19] text-white shadow-2xl p-8 sm:p-12 lg:p-16">

          {/* Subtle background circular glow */}
          <div className="absolute top-0 right-0 -translate-y-12 translate-x-12 w-96 h-96 bg-white/10 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute bottom-0 left-1/3 w-64 h-64 bg-amber-500/10 rounded-full blur-2xl pointer-events-none" />

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center relative z-10">

            {/* Left Column: Typography & Action */}
            <div className="lg:col-span-7 space-y-4 sm:space-y-6 text-left">

              <div className="font-serif italic text-2xl sm:text-3xl text-amber-200 font-normal">
                Featured Milestone
              </div>

              <h2 className="text-3xl sm:text-4xl lg:text-5xl font-black tracking-tight leading-tight">
                {displayTitle}
              </h2>

              <p className="text-sm sm:text-base text-white/80 max-w-xl leading-relaxed font-normal">
                {featuredProj.description}
              </p>

              {/* Key Highlights list sourced from live project tech stack */}
              <div className="flex flex-wrap items-center gap-3 text-xs font-semibold text-white/90 pt-1">
                {highlightTags.map((tag) => (
                  <span key={tag} className="flex items-center space-x-1.5 bg-white/10 px-3 py-1.5 rounded-full backdrop-blur-xs">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                    <span>{tag}</span>
                  </span>
                ))}
              </div>

              <div className="pt-2 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={handleOpenShowcase}
                  className="inline-flex items-center space-x-2 px-8 py-3.5 rounded-full bg-white hover:bg-[#FAF8F8] text-[#761A30] font-black text-xs sm:text-sm tracking-wider uppercase transition-all shadow-lg hover:shadow-xl hover:scale-105 active:scale-100 cursor-pointer"
                >
                  <span>View Project Case Study</span>
                  <ArrowRight className="w-4 h-4 text-[#761A30]" />
                </button>
                <button
                  type="button"
                  onClick={() => setIsSpecialHighlightOpen(true)}
                  className="inline-flex items-center space-x-2 px-5 py-3.5 rounded-full bg-white/10 hover:bg-white/20 text-white font-bold text-xs tracking-wider uppercase transition-all border border-white/20 cursor-pointer"
                >
                  <span>All Highlights</span>
                </button>
              </div>

            </div>

            {/* Right Column: Visual Showcase Preview */}
            <div className="lg:col-span-5 relative flex justify-center">
              <div
                onClick={handleOpenShowcase}
                className="relative w-full max-w-[360px] aspect-square rounded-3xl overflow-hidden shadow-2xl border-4 border-white/20 group cursor-pointer bg-[#450B19]"
              >
                {displayImage ? (
                  <img
                    src={displayImage}
                    alt={displayTitle}
                    loading="lazy"
                    decoding="async"
                    referrerPolicy="no-referrer"
                    onError={() => setImgError(true)}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center space-y-2 bg-gradient-to-br from-[#631427] to-[#450B19]">
                    <Layers className="w-12 h-12 text-amber-200" />
                    <span className="text-sm font-black text-white">{displayTitle}</span>
                  </div>
                )}

                {/* Floating pill inside image */}
                <div className="absolute bottom-3 left-3 right-3 bg-black/75 backdrop-blur-md rounded-2xl p-3 text-left border border-white/10">
                  <div className="flex items-center justify-between">
                    <div className="min-w-0 pr-2">
                      <p className="text-[11px] font-extrabold text-white truncate">{displayTitle}</p>
                      <p className="text-[10px] text-white/70 truncate">
                        {displayCategory}{displayTech ? ` • ${displayTech}` : ''}
                      </p>
                    </div>
                    <span className="bg-[#761A30] text-amber-200 text-[10px] font-bold px-2 py-0.5 rounded-full shrink-0">
                      Featured
                    </span>
                  </div>
                </div>
              </div>
            </div>

          </div>

        </div>

      </div>
    </section>
  );
};
