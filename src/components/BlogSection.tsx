import React from 'react';
import { Calendar, Clock, ArrowRight, BookOpen } from 'lucide-react';
import { usePortfolio } from '../context/PortfolioContext';
import { resolveMediaUrl } from '../utils/imageUtils';

export const BlogSection: React.FC = () => {
  const { articles, setActiveArticle, isLoading } = usePortfolio();

  return (
    <section id="tech-journal" className="py-12 sm:py-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

        {/* Section Header */}
        <div className="text-center space-y-2 mb-10 sm:mb-12">
          <p className="font-serif italic text-lg sm:text-xl text-[#761A30] font-normal">
            Publications & Insights
          </p>
          <h2 className="text-2xl sm:text-3xl lg:text-4xl font-black text-[#18181B] tracking-tight">
            Our Tech Journal
          </h2>
          <p className="text-xs sm:text-sm text-[#71717A] max-w-xl mx-auto">
            Deep architectural analyses, algorithm benchmarks, and software engineering methodologies by Elieza Mwakyoma.
          </p>
        </div>

        {/* Articles Grid or Empty State */}
        {isLoading && articles.length === 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[1, 2, 3].map((n) => (
              <div key={n} className="bg-white rounded-3xl overflow-hidden border border-[#F1EBEB] p-6 animate-pulse space-y-4">
                <div className="aspect-[16/10] bg-[#FAF3F5] rounded-2xl" />
                <div className="h-4 w-3/4 bg-[#FAF3F5] rounded" />
                <div className="h-3 w-full bg-[#FAF3F5] rounded" />
              </div>
            ))}
          </div>
        ) : articles.length === 0 ? (
          <div className="bg-white rounded-3xl p-12 border border-[#F1EBEB] text-center space-y-2">
            <BookOpen className="w-8 h-8 text-[#761A30] mx-auto" />
            <p className="text-sm font-bold text-[#18181B]">No journal articles published yet.</p>
            <p className="text-xs text-[#71717A]">Articles created in the Admin Console will appear here.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {articles.map((art) => {
              const artImg = resolveMediaUrl(art.image);
              return (
              <article
                key={art.id || art._id}
                role="button"
                tabIndex={0}
                onClick={() => setActiveArticle(art)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    setActiveArticle(art);
                  }
                }}
                className="group bg-white rounded-3xl overflow-hidden border border-[#F1EBEB] shadow-xs hover:shadow-xl hover:border-[#761A30]/40 transition-all duration-300 flex flex-col justify-between cursor-pointer text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#761A30]"
              >
                {/* Image Preview */}
                <div className="relative aspect-[16/10] overflow-hidden bg-[#FAF3F5] flex items-center justify-center">
                  {artImg ? (
                    <img
                      src={artImg}
                      alt={art.title}
                      loading="lazy"
                      decoding="async"
                      referrerPolicy="no-referrer"
                      onError={(e) => {
                        (e.currentTarget as HTMLImageElement).style.display = 'none';
                        const fallback = e.currentTarget.nextElementSibling as HTMLElement;
                        if (fallback) fallback.style.display = 'flex';
                      }}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                  ) : null}
                  <div
                    style={{ display: artImg ? 'none' : 'flex' }}
                    className="w-full h-full items-center justify-center"
                  >
                    <BookOpen className="w-10 h-10 text-[#761A30]" />
                  </div>
                  <div className="absolute top-3 left-3 bg-white/95 backdrop-blur-xs text-[#761A30] text-[10px] font-black uppercase tracking-wider px-3 py-1 rounded-full shadow-xs">
                    {art.category}
                  </div>
                </div>

                {/* Body */}
                <div className="p-6 space-y-3 flex-1 flex flex-col justify-between">
                  <div className="space-y-2">
                    <div className="flex items-center space-x-3 text-[11px] text-[#71717A]">
                      <span className="flex items-center space-x-1">
                        <Calendar className="w-3.5 h-3.5" />
                        <span>{art.date}</span>
                      </span>
                      <span>•</span>
                      <span className="flex items-center space-x-1">
                        <Clock className="w-3.5 h-3.5" />
                        <span>{art.readTime}</span>
                      </span>
                    </div>

                    <h3 className="text-base font-black text-[#18181B] group-hover:text-[#761A30] transition-colors leading-snug line-clamp-2">
                      {art.title}
                    </h3>

                    <p className="text-xs text-[#52525B] leading-relaxed line-clamp-3">
                      {art.excerpt}
                    </p>
                  </div>

                  {/* Footer read link */}
                  <div className="pt-4 border-t border-[#F1EBEB] flex items-center justify-between">
                    <span className="text-xs font-bold text-[#18181B] group-hover:text-[#761A30] transition-colors flex items-center space-x-1">
                      <span>Read Article</span>
                      <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                    </span>
                    <span className="text-[11px] font-medium text-[#A1A1AA]">{art.author}</span>
                  </div>
                </div>
              </article>
              );
            })}
          </div>
        )}

      </div>
    </section>
  );
};
