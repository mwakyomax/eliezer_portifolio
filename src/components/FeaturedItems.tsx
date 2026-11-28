import React, { useState, useMemo } from 'react';
import {
  Bookmark,
  Eye,
  Github,
  ExternalLink,
  Layers,
  X,
  Search
} from 'lucide-react';
import { usePortfolio } from '../context/PortfolioContext';
import { resolveMediaUrl } from '../utils/imageUtils';

export const FeaturedItems: React.FC = () => {
  const {
    projects,
    isLoading,
    selectedCategory,
    setSelectedCategory,
    searchQuery,
    setSearchQuery,
    setActiveProject,
    toggleBookmark,
    isBookmarked
  } = usePortfolio();

  const [visibleCount, setVisibleCount] = useState<number>(8);

  const categories = [
    'All',
    'Backend Architecture',
    'Algorithms & Architecture',
    'Mobile Engineering',
    'Web Development',
    'Mobile',
    'Networking',
    'Algorithms',
    'Database',
    'DevOps',
    'UI/UX'
  ];

  const normalizedQuery = searchQuery.trim().toLowerCase();

  // Filter projects by active category and search query
  const filteredProjects = useMemo(
    () =>
      projects.filter((p) => {
        const matchesCategory =
          selectedCategory === 'All' ||
          (() => {
            const cat = (p.category || '').toLowerCase();
            const sel = selectedCategory.toLowerCase();
            if (cat === sel || cat.includes(sel) || sel.includes(cat)) return true;
            if (sel === 'backend architecture' && (cat.includes('backend') || cat.includes('database') || cat.includes('server'))) return true;
            if (sel === 'algorithms & architecture' && (cat.includes('algorithm') || cat.includes('architecture'))) return true;
            if (sel === 'mobile engineering' && (cat.includes('mobile') || cat.includes('android'))) return true;
            return false;
          })();

        const matchesSearch =
          !normalizedQuery ||
          (p.title || '').toLowerCase().includes(normalizedQuery) ||
          (p.description || '').toLowerCase().includes(normalizedQuery) ||
          (p.category || '').toLowerCase().includes(normalizedQuery) ||
          (p.technologies || []).some((t) => t.toLowerCase().includes(normalizedQuery));

        return matchesCategory && matchesSearch;
      }),
    [projects, selectedCategory, normalizedQuery]
  );

  const displayedProjects = useMemo(
    () => filteredProjects.slice(0, visibleCount),
    [filteredProjects, visibleCount]
  );
  const hasActiveFilters = selectedCategory !== 'All' || normalizedQuery.length > 0;

  return (
    <section id="featured-projects" className="py-12 sm:py-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

        {/* Section Header */}
        <div className="text-center space-y-2 mb-8 sm:mb-12">
          <p className="font-serif italic text-lg sm:text-xl text-[#761A30] font-normal">
            Portfolio Showcase
          </p>
          <h2 className="text-2xl sm:text-3xl lg:text-4xl font-black text-[#18181B] tracking-tight">
            Featured Projects & Implementations
          </h2>
          <p className="text-xs sm:text-sm text-[#71717A] max-w-xl mx-auto">
            Practical software applications, algorithmic solutions, and production web systems engineered by Elieza.
          </p>

          {/* Filter Pills */}
          <div className="flex flex-wrap items-center justify-center gap-2 pt-4">
            {categories.map((cat) => {
              const active = selectedCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  aria-pressed={active}
                  onClick={() => {
                    setSelectedCategory(cat);
                    setVisibleCount(8);
                  }}
                  className={`px-4 py-2 rounded-full text-xs font-bold transition-all cursor-pointer ${
                    active
                      ? 'bg-[#761A30] text-white shadow-md'
                      : 'bg-white text-[#52525B] hover:bg-[#FAF3F5] hover:text-[#761A30] border border-[#E4E4E7]'
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>

          {/* Active Search Filter Chip */}
          {normalizedQuery && (
            <div className="pt-3 flex items-center justify-center">
              <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#FAF3F5] border border-[#F4ECEE] text-xs font-bold text-[#761A30]">
                <Search className="w-3.5 h-3.5" />
                <span>Searching: &ldquo;{searchQuery}&rdquo; ({filteredProjects.length})</span>
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="p-0.5 rounded-full hover:bg-[#761A30] hover:text-white transition-colors"
                  title="Clear search query"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Loading State */}
        {isLoading && projects.length === 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {[1, 2, 3, 4].map((n) => (
              <div key={n} className="bg-[#FAF8F8] rounded-3xl p-4 border border-[#F1EBEB] animate-pulse space-y-4">
                <div className="aspect-[4/3] rounded-2xl bg-[#F4ECEE]" />
                <div className="h-4 w-3/4 bg-[#F4ECEE] rounded" />
                <div className="h-3 w-1/2 bg-[#F4ECEE] rounded" />
              </div>
            ))}
          </div>
        ) : displayedProjects.length === 0 ? (
          <div className="bg-[#FAF8F8] rounded-3xl p-12 border border-[#F1EBEB] text-center space-y-3">
            <div className="w-12 h-12 rounded-2xl bg-[#FAF3F5] text-[#761A30] flex items-center justify-center mx-auto">
              <Layers className="w-6 h-6" />
            </div>
            <h3 className="text-base font-black text-[#18181B]">
              {hasActiveFilters ? 'No projects match the active filter' : 'No projects published yet'}
            </h3>
            <p className="text-xs text-[#71717A] max-w-md mx-auto">
              {hasActiveFilters
                ? 'Try resetting your category or search query to explore all available implementations.'
                : 'Projects added in the Admin Console will appear here live.'}
            </p>
            {hasActiveFilters && (
              <button
                type="button"
                onClick={() => {
                  setSelectedCategory('All');
                  setSearchQuery('');
                  setVisibleCount(8);
                }}
                className="px-6 py-2.5 rounded-full bg-[#761A30] text-white text-xs font-bold hover:bg-[#5E1426] transition-colors"
              >
                Reset Filters
              </button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {displayedProjects.map((project) => {
              const projId = project.id || project._id || '';
              const bookmarked = isBookmarked(projId);
              const techs = project.technologies || [];
              const projImg = resolveMediaUrl(project.image);

              return (
                <div
                  key={projId || project.title}
                  role="button"
                  tabIndex={0}
                  onClick={() => setActiveProject(project)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      setActiveProject(project);
                    }
                  }}
                  className="group relative bg-[#FAF8F8] rounded-3xl p-4 border border-[#F1EBEB] hover:border-[#761A30]/50 hover:shadow-xl transition-all duration-300 flex flex-col justify-between cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#761A30]"
                >
                  {/* Image Container with Top Badges */}
                  <div className="relative aspect-[4/3] rounded-2xl overflow-hidden bg-[#FAF3F5] mb-4">
                    {projImg ? (
                      <img
                        src={projImg}
                        alt={project.title}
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
                      style={{ display: projImg ? 'none' : 'flex' }}
                      className="w-full h-full bg-gradient-to-br from-[#FAF3F5] via-white to-[#F4ECEE] flex-col items-center justify-center p-4 text-center space-y-1"
                    >
                      <div className="w-10 h-10 rounded-xl bg-[#FAF3F5] text-[#761A30] flex items-center justify-center font-bold shadow-2xs">
                        <Layers className="w-5 h-5" />
                      </div>
                      <span className="text-xs font-black text-[#18181B] line-clamp-1">{project.title}</span>
                      <span className="text-[10px] font-bold text-[#761A30]">{project.category}</span>
                    </div>

                    {/* Top-Left Category Badge */}
                    <div className="absolute top-2.5 left-2.5 bg-white/90 backdrop-blur-md px-2.5 py-1 rounded-full text-[10px] font-black tracking-wide text-[#761A30] shadow-xs">
                      {project.category}
                    </div>

                    {/* Top-Right Bookmark Save Button */}
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleBookmark(projId);
                      }}
                      className={`absolute top-2.5 right-2.5 p-2 rounded-full backdrop-blur-md transition-all shadow-xs ${
                        bookmarked
                          ? 'bg-[#761A30] text-white'
                          : 'bg-white/90 text-[#71717A] hover:text-[#761A30] hover:bg-white'
                      }`}
                      title={bookmarked ? 'Remove from saved dock' : 'Save to project dock'}
                    >
                      <Bookmark className={`w-3.5 h-3.5 ${bookmarked ? 'fill-current' : ''}`} />
                    </button>

                    {/* Quick Action Overlay Hint */}
                    <div className="absolute inset-0 bg-black/30 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center space-x-2">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setActiveProject(project);
                        }}
                        className="px-3 py-1.5 rounded-full bg-white text-[#18181B] font-bold text-xs shadow-lg flex items-center space-x-1 hover:bg-[#FAF3F5] hover:text-[#761A30]"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        <span>Quick View</span>
                      </button>
                    </div>
                  </div>

                  {/* Card Information Body */}
                  <div className="space-y-2 text-left">
                    <div className="flex items-center justify-between text-[11px] font-bold text-[#71717A]">
                      <span className="truncate">{project.category}</span>
                      <span className="inline-flex items-center text-[10px] font-mono text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-100">
                        Active
                      </span>
                    </div>

                    {/* Title */}
                    <h3 className="text-sm sm:text-base font-black text-[#18181B] group-hover:text-[#761A30] transition-colors line-clamp-1">
                      {project.title}
                    </h3>

                    {/* Tech stack badge pills */}
                    <div className="flex flex-wrap gap-1 pt-0.5">
                      {techs.slice(0, 3).map((tech, idx) => (
                        <span
                          key={idx}
                          className="text-[9px] font-bold bg-white px-2 py-0.5 rounded-md text-[#52525B] border border-[#E4E4E7]"
                        >
                          {tech}
                        </span>
                      ))}
                      {techs.length > 3 && (
                        <span className="text-[9px] font-bold text-[#71717A] py-0.5">
                          +{techs.length - 3}
                        </span>
                      )}
                    </div>

                    {/* Footer Row: Code & Live Link Actions */}
                    <div className="flex items-center justify-between pt-3 border-t border-[#E4E4E7] mt-2">
                      <span className="text-[11px] font-extrabold text-[#761A30] tracking-wide uppercase">
                        Case Study
                      </span>

                      <div className="flex items-center space-x-1.5">
                        {project.liveUrl && (
                          <a
                            href={project.liveUrl}
                            target="_blank"
                            rel="noreferrer"
                            onClick={(e) => e.stopPropagation()}
                            className="p-1.5 rounded-lg bg-white text-[#52525B] hover:text-[#761A30] hover:bg-[#FAF3F5] border border-[#E4E4E7] transition-colors cursor-pointer"
                            title="Live Deployment"
                          >
                            <ExternalLink className="w-3.5 h-3.5" />
                          </a>
                        )}
                        {project.githubUrl && (
                          <a
                            href={project.githubUrl}
                            target="_blank"
                            rel="noreferrer"
                            onClick={(e) => e.stopPropagation()}
                            className="p-1.5 rounded-lg bg-white text-[#52525B] hover:text-[#761A30] hover:bg-[#FAF3F5] border border-[#E4E4E7] transition-colors cursor-pointer"
                            title="GitHub Repository"
                          >
                            <Github className="w-3.5 h-3.5" />
                          </a>
                        )}
                      </div>
                    </div>

                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Load More Button */}
        {filteredProjects.length > visibleCount && (
          <div className="text-center mt-12">
            <button
              type="button"
              onClick={() => setVisibleCount((prev) => prev + 4)}
              className="px-8 py-3.5 rounded-full bg-[#FAF3F5] hover:bg-[#761A30] text-[#761A30] hover:text-white font-black text-xs tracking-wider uppercase transition-all border border-[#F4ECEE] shadow-xs"
            >
              Load More Projects ({filteredProjects.length - visibleCount} remaining)
            </button>
          </div>
        )}

      </div>
    </section>
  );
};
