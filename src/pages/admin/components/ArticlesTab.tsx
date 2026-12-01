import React, { useState } from 'react';
import {
  BookOpen, Plus, Search, Edit, Trash2, Calendar,
  Clock, User, Image as ImageIcon, X
} from 'lucide-react';
import { BlogArticle } from '../../../types';
import { resolveMediaUrl } from '../../../utils/imageUtils';

interface ArticlesTabProps {
  articles: BlogArticle[];
  onOpenNewArticle: () => void;
  onEditArticle: (article: BlogArticle) => void;
  onDeleteArticle: (id: string, title: string) => void;
}

export const ArticlesTab: React.FC<ArticlesTabProps> = ({
  articles,
  onOpenNewArticle,
  onEditArticle,
  onDeleteArticle,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  const categories = [
    'All',
    'Backend Architecture',
    'Algorithms & Architecture',
    'Mobile Engineering'
  ];

  const filteredArticles = articles.filter((art) => {
    const cat = (art.category || '').toLowerCase();
    const sel = selectedCategory.toLowerCase();
    const matchesCategory = selectedCategory === 'All' ||
      art.category === selectedCategory ||
      cat === sel ||
      (sel === 'backend architecture' && (cat.includes('backend') || cat.includes('architecture'))) ||
      (sel === 'algorithms & architecture' && (cat.includes('algorithm') || cat.includes('architecture'))) ||
      (sel === 'mobile engineering' && (cat.includes('mobile') || cat.includes('android')));

    const matchesSearch = searchQuery === '' ||
      art.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      art.excerpt.toLowerCase().includes(searchQuery.toLowerCase()) ||
      art.content.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (art.category && art.category.toLowerCase().includes(searchQuery.toLowerCase()));

    return matchesCategory && matchesSearch;
  });

  return (
    <div className="space-y-5">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 bg-white p-6 rounded-2xl border border-[#EAE3E5]">
        <div>
          <div className="flex items-baseline space-x-2.5">
            <h2 className="text-lg font-extrabold text-[#18181B] tracking-tight">
              Tech Journal & Case Studies
            </h2>
            <span className="text-xs font-semibold text-[#761A30] tabular-nums">
              {articles.length} publications
            </span>
          </div>
          <p className="text-xs text-[#71717A] mt-0.5">
            Publish deep-dive engineering articles covering Backend Architecture, Algorithms, and Mobile Engineering.
          </p>
        </div>

        <button
          type="button"
          onClick={onOpenNewArticle}
          className="inline-flex items-center justify-center space-x-2 px-5 py-2.5 rounded-full bg-[#761A30] hover:bg-[#5E1426] text-white font-bold text-xs transition-colors cursor-pointer shrink-0"
        >
          <Plus className="w-4 h-4" aria-hidden="true" />
          <span>Publish Article</span>
        </button>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white p-4 rounded-2xl border border-[#EAE3E5] flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5 w-full md:w-auto">
          {categories.map((cat) => {
            const active = selectedCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#761A30] text-white'
                    : 'bg-[#FAF8F9] text-[#52525B] hover:text-[#761A30] hover:bg-[#FAF3F5] border border-[#EFE9EB]'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>

        <div className="relative w-full md:w-72">
          <Search className="w-3.5 h-3.5 absolute left-3.5 top-1/2 -translate-y-1/2 text-[#A1A1AA]" aria-hidden="true" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search articles & topics..."
            className="w-full pl-9 pr-8 py-2 rounded-xl bg-[#FAF8F9] border border-[#E4E4E7] text-xs text-[#18181B] placeholder-[#A1A1AA] focus:outline-none focus:border-[#761A30]"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-[#A1A1AA] hover:text-[#18181B] cursor-pointer"
              aria-label="Clear search"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Articles Grid */}
      {filteredArticles.length === 0 ? (
        <div className="bg-white p-12 rounded-2xl border border-[#EAE3E5] text-center space-y-3">
          <BookOpen className="w-9 h-9 mx-auto text-[#C4B8BC]" aria-hidden="true" />
          <h3 className="text-sm font-bold text-[#18181B]">No articles found</h3>
          <p className="text-xs text-[#71717A] max-w-sm mx-auto">
            {searchQuery || selectedCategory !== 'All'
              ? 'Try adjusting your filters or search keywords.'
              : 'Add your first technical article or architectural case study.'}
          </p>
          <button
            type="button"
            onClick={onOpenNewArticle}
            className="px-4 py-2 rounded-full bg-[#761A30] text-white text-xs font-bold hover:bg-[#5E1426] cursor-pointer"
          >
            Create Article
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredArticles.map((article) => {
            const id = article.id || (article as any)._id;
            const imgSrc = resolveMediaUrl(article.image);
            const hasImage = Boolean(imgSrc) && !failedImages[id];

            return (
              <article
                key={id}
                className="bg-white rounded-2xl border border-[#EAE3E5] hover:border-[#761A30]/40 transition-colors flex flex-col justify-between overflow-hidden group"
              >
                <div className="relative aspect-[16/10] bg-[#FAF8F9] overflow-hidden border-b border-[#EFE9EB]">
                  {hasImage ? (
                    <img
                      src={imgSrc}
                      alt={article.title}
                      referrerPolicy="no-referrer"
                      onError={() => setFailedImages((prev) => ({ ...prev, [id]: true }))}
                      className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-500"
                    />
                  ) : (
                    <div className="w-full h-full flex flex-col items-center justify-center text-[#A1A1AA]">
                      <ImageIcon className="w-7 h-7 mb-1" aria-hidden="true" />
                      <span className="text-[11px] font-medium">No cover image</span>
                    </div>
                  )}
                </div>

                <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2 text-[11px]">
                      <span className="font-semibold text-[#761A30] truncate">
                        {article.category || 'Engineering'}
                      </span>
                      <span className="text-[#71717A] tabular-nums shrink-0 inline-flex items-center space-x-1">
                        <Clock className="w-3 h-3" aria-hidden="true" />
                        <span>{article.readTime}</span>
                      </span>
                    </div>

                    <h3 className="font-serif font-bold text-base text-[#18181B] group-hover:text-[#761A30] transition-colors leading-snug line-clamp-2">
                      {article.title}
                    </h3>

                    <p className="text-xs text-[#52525B] leading-relaxed line-clamp-3">
                      {article.excerpt}
                    </p>
                  </div>

                  <div className="pt-3 border-t border-[#F1EBEB] flex items-center justify-between">
                    <div className="flex items-center space-x-2 text-[11px] text-[#71717A] min-w-0">
                      <span className="inline-flex items-center space-x-1 truncate">
                        <Calendar className="w-3 h-3 shrink-0" aria-hidden="true" />
                        <span className="truncate">{article.date}</span>
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="inline-flex items-center space-x-1 truncate">
                        <User className="w-3 h-3 shrink-0" aria-hidden="true" />
                        <span className="truncate max-w-[90px]">{article.author}</span>
                      </span>
                    </div>

                    <div className="flex items-center space-x-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => onEditArticle(article)}
                        className="p-2 rounded-xl bg-[#FAF3F5] text-[#761A30] hover:bg-[#761A30] hover:text-white transition-colors cursor-pointer"
                        title="Edit article"
                        aria-label={`Edit ${article.title}`}
                      >
                        <Edit className="w-3.5 h-3.5" />
                      </button>

                      <button
                        type="button"
                        onClick={() => onDeleteArticle(id, article.title)}
                        className="p-2 rounded-xl bg-rose-50 text-rose-600 hover:bg-rose-600 hover:text-white transition-colors cursor-pointer"
                        title="Delete article"
                        aria-label={`Delete ${article.title}`}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
};
