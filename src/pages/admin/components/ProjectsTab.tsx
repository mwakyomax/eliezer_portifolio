import React, { useState } from 'react';
import {
  FolderKanban, Plus, Search, Edit, Trash2,
  Github, Star, LayoutGrid, List, X
} from 'lucide-react';
import { Project } from '../../../types';
import { resolveMediaUrl } from '../../../utils/imageUtils';

interface ProjectsTabProps {
  projects: Project[];
  onOpenNewProject: () => void;
  onEditProject: (project: Project) => void;
  onDeleteProject: (id: string, title: string) => void;
}

export const ProjectsTab: React.FC<ProjectsTabProps> = ({
  projects,
  onOpenNewProject,
  onEditProject,
  onDeleteProject,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [viewMode, setViewMode] = useState<'grid' | 'table'>('grid');
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  const categories = [
    'All',
    'Backend Architecture',
    'Algorithms & Architecture',
    'Mobile Engineering',
    'Web Development',
    'Mobile Development',
    'Network & Systems',
    'Other'
  ];

  const filteredProjects = projects.filter((p) => {
    const cat = (p.category || '').toLowerCase();
    const sel = selectedCategory.toLowerCase();
    const matchesCategory = selectedCategory === 'All' ||
      p.category === selectedCategory ||
      cat === sel ||
      (sel === 'backend architecture' && (cat.includes('backend') || cat.includes('database') || cat.includes('server'))) ||
      (sel === 'algorithms & architecture' && (cat.includes('algorithm') || cat.includes('architecture'))) ||
      (sel === 'mobile engineering' && (cat.includes('mobile') || cat.includes('android')));
    const matchesSearch = searchQuery === '' ||
      p.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (Array.isArray(p.technologies) && p.technologies.some((t: string) => t.toLowerCase().includes(searchQuery.toLowerCase())));
    return matchesCategory && matchesSearch;
  });

  return (
    <div className="space-y-5">
      {/* Top Header & Quick Action */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 bg-white p-6 rounded-2xl border border-[#EAE3E5]">
        <div>
          <div className="flex items-baseline space-x-2.5">
            <h2 className="text-lg font-extrabold text-[#18181B] tracking-tight">
              Published Projects
            </h2>
            <span className="text-xs font-semibold text-[#761A30] tabular-nums">
              {projects.length} total
            </span>
          </div>
          <p className="text-xs text-[#71717A] mt-0.5">
            Showcase full-stack web applications, networking topologies, and mobile engineering work.
          </p>
        </div>

        <button
          type="button"
          onClick={onOpenNewProject}
          className="inline-flex items-center justify-center space-x-2 px-5 py-2.5 rounded-full bg-[#761A30] hover:bg-[#5E1426] text-white font-bold text-xs transition-colors cursor-pointer shrink-0"
        >
          <Plus className="w-4 h-4" aria-hidden="true" />
          <span>Publish Project</span>
        </button>
      </div>

      {/* Filter & View Controls */}
      <div className="bg-white p-4 rounded-2xl border border-[#EAE3E5] space-y-3">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-[#A1A1AA] absolute left-3.5 top-1/2 -translate-y-1/2" aria-hidden="true" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search projects by title, summary, or stack..."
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

          <div className="inline-flex items-center space-x-1 p-1 rounded-xl bg-[#FAF8F9] border border-[#EFE9EB] self-start md:self-auto">
            <button
              type="button"
              onClick={() => setViewMode('grid')}
              className={`inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                viewMode === 'grid'
                  ? 'bg-white text-[#761A30] shadow-2xs border border-[#EAE3E5]'
                  : 'text-[#71717A] hover:text-[#18181B]'
              }`}
            >
              <LayoutGrid className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Cards</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode('table')}
              className={`inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                viewMode === 'table'
                  ? 'bg-white text-[#761A30] shadow-2xs border border-[#EAE3E5]'
                  : 'text-[#71717A] hover:text-[#18181B]'
              }`}
            >
              <List className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Table</span>
            </button>
          </div>
        </div>

        {/* Category Filter Tabs */}
        <div className="flex items-center space-x-1.5 overflow-x-auto pb-0.5 no-scrollbar">
          {categories.map((cat) => {
            const count = cat === 'All'
              ? projects.length
              : projects.filter((p) => p.category === cat).length;
            const isSelected = selectedCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold shrink-0 transition-colors cursor-pointer inline-flex items-center space-x-1.5 ${
                  isSelected
                    ? 'bg-[#761A30] text-white'
                    : 'bg-[#FAF8F9] text-[#52525B] hover:bg-[#FAF3F5] hover:text-[#761A30] border border-[#EFE9EB]'
                }`}
              >
                <span>{cat}</span>
                <span className={`text-[11px] tabular-nums ${isSelected ? 'text-white/80' : 'text-[#8E8387]'}`}>
                  {count}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Content */}
      {filteredProjects.length === 0 ? (
        <div className="bg-white p-12 rounded-2xl border border-[#EAE3E5] text-center space-y-3">
          <FolderKanban className="w-9 h-9 mx-auto text-[#C4B8BC]" aria-hidden="true" />
          <h3 className="text-sm font-bold text-[#18181B]">No matching projects found</h3>
          <p className="text-xs text-[#71717A] max-w-sm mx-auto">
            Try adjusting your search query or category filter, or publish a new project case study.
          </p>
          <div className="pt-2 flex justify-center gap-2">
            {(searchQuery || selectedCategory !== 'All') && (
              <button
                type="button"
                onClick={() => { setSearchQuery(''); setSelectedCategory('All'); }}
                className="px-4 py-2 rounded-full bg-[#FAF8F9] border border-[#E4E4E7] text-xs font-semibold text-[#52525B] hover:bg-[#FAF3F5] cursor-pointer"
              >
                Clear Filters
              </button>
            )}
            <button
              type="button"
              onClick={onOpenNewProject}
              className="px-4 py-2 rounded-full bg-[#761A30] text-white text-xs font-bold hover:bg-[#5E1426] cursor-pointer"
            >
              Publish Project
            </button>
          </div>
        </div>
      ) : viewMode === 'grid' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredProjects.map((project) => {
            const id = project._id || project.id;
            const imgSrc = resolveMediaUrl(project.image);
            const hasImage = Boolean(imgSrc) && !failedImages[id];

            return (
              <article
                key={id}
                className="rounded-2xl bg-white border border-[#EAE3E5] overflow-hidden hover:border-[#761A30]/40 transition-colors flex flex-col justify-between group"
              >
                <div className="relative aspect-video bg-[#FAF8F9] overflow-hidden border-b border-[#EFE9EB]">
                  {hasImage ? (
                    <img
                      src={imgSrc}
                      alt={project.title}
                      referrerPolicy="no-referrer"
                      onError={() => setFailedImages((prev) => ({ ...prev, [id]: true }))}
                      className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-500"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-[#C4B8BC]">
                      <FolderKanban className="w-10 h-10 stroke-[1.2]" aria-hidden="true" />
                    </div>
                  )}

                  {project.featured && (
                    <span className="absolute top-3 right-3 px-2.5 py-0.5 rounded-full bg-amber-300/95 text-[#18181B] font-bold text-[10px] inline-flex items-center space-x-1 shadow-2xs">
                      <Star className="w-2.5 h-2.5 fill-current" aria-hidden="true" />
                      <span>Featured</span>
                    </span>
                  )}
                </div>

                <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                  <div className="space-y-1.5">
                    <div className="text-[11px] font-semibold text-[#761A30]">
                      {project.category}
                    </div>
                    <h3 className="font-serif font-bold text-base text-[#18181B] group-hover:text-[#761A30] transition-colors line-clamp-1">
                      {project.title}
                    </h3>
                    <p className="text-xs text-[#52525B] leading-relaxed line-clamp-2">
                      {project.description}
                    </p>
                  </div>

                  {Array.isArray(project.technologies) && project.technologies.length > 0 && (
                    <p className="text-[11px] text-[#71717A] truncate">
                      {project.technologies.slice(0, 4).join(' · ')}
                      {project.technologies.length > 4 ? ` · +${project.technologies.length - 4}` : ''}
                    </p>
                  )}

                  <div className="pt-3 border-t border-[#F1EBEB] flex items-center justify-between">
                    {project.githubUrl ? (
                      <a
                        href={project.githubUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center space-x-1.5 text-xs font-semibold text-[#52525B] hover:text-[#761A30]"
                      >
                        <Github className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Repository</span>
                      </a>
                    ) : (
                      <span className="text-[11px] text-[#A1A1AA]">No repository</span>
                    )}

                    <div className="flex items-center space-x-1.5">
                      <button
                        type="button"
                        onClick={() => onEditProject(project)}
                        className="p-2 rounded-xl bg-[#FAF3F5] text-[#761A30] hover:bg-[#761A30] hover:text-white transition-colors cursor-pointer"
                        title="Edit Project"
                        aria-label={`Edit ${project.title}`}
                      >
                        <Edit className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteProject(id, project.title)}
                        className="p-2 rounded-xl bg-rose-50 text-rose-600 hover:bg-rose-600 hover:text-white transition-colors cursor-pointer"
                        title="Delete Project"
                        aria-label={`Delete ${project.title}`}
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
      ) : (
        <div className="bg-white rounded-2xl border border-[#EAE3E5] overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#FAF8F9] text-[#71717A] text-[11px] font-semibold border-b border-[#EFE9EB]">
                <tr>
                  <th className="px-5 py-3.5">Project</th>
                  <th className="px-5 py-3.5">Category</th>
                  <th className="px-5 py-3.5">Stack</th>
                  <th className="px-5 py-3.5">Status</th>
                  <th className="px-5 py-3.5">Source</th>
                  <th className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F1EBEB]">
                {filteredProjects.map((project) => {
                  const id = project._id || project.id;
                  const imgSrc = resolveMediaUrl(project.image);
                  const hasImage = Boolean(imgSrc) && !failedImages[id];

                  return (
                    <tr key={id} className="hover:bg-[#FAF8F9] transition-colors">
                      <td className="px-5 py-3.5">
                        <div className="flex items-center space-x-3">
                          {hasImage ? (
                            <img
                              src={imgSrc}
                              alt={project.title}
                              referrerPolicy="no-referrer"
                              onError={() => setFailedImages((prev) => ({ ...prev, [id]: true }))}
                              className="w-11 h-11 rounded-xl object-cover border border-[#EAE3E5] shrink-0"
                            />
                          ) : (
                            <div className="w-11 h-11 rounded-xl bg-[#FAF8F9] border border-[#EFE9EB] flex items-center justify-center text-[#C4B8BC] shrink-0">
                              <FolderKanban className="w-4 h-4" aria-hidden="true" />
                            </div>
                          )}
                          <div className="min-w-0">
                            <p className="font-bold text-xs text-[#18181B] truncate max-w-xs">{project.title}</p>
                            <p className="text-[11px] text-[#71717A] truncate max-w-xs">{project.description}</p>
                          </div>
                        </div>
                      </td>

                      <td className="px-5 py-3.5 font-semibold text-[#761A30] whitespace-nowrap">
                        {project.category}
                      </td>

                      <td className="px-5 py-3.5 text-[#52525B] max-w-xs truncate">
                        {Array.isArray(project.technologies) && project.technologies.length > 0
                          ? project.technologies.slice(0, 3).join(', ')
                          : '—'}
                      </td>

                      <td className="px-5 py-3.5 whitespace-nowrap">
                        {project.featured ? (
                          <span className="inline-flex items-center space-x-1 text-amber-700 font-semibold">
                            <Star className="w-3 h-3 fill-current" aria-hidden="true" />
                            <span>Featured</span>
                          </span>
                        ) : (
                          <span className="text-[#A1A1AA]">Standard</span>
                        )}
                      </td>

                      <td className="px-5 py-3.5 whitespace-nowrap">
                        {project.githubUrl ? (
                          <a
                            href={project.githubUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center space-x-1 text-[#761A30] font-semibold hover:underline"
                          >
                            <Github className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>GitHub</span>
                          </a>
                        ) : (
                          <span className="text-[#A1A1AA]">—</span>
                        )}
                      </td>

                      <td className="px-5 py-3.5 text-right whitespace-nowrap">
                        <div className="inline-flex items-center space-x-1.5">
                          <button
                            type="button"
                            onClick={() => onEditProject(project)}
                            className="p-1.5 rounded-lg bg-[#FAF3F5] text-[#761A30] hover:bg-[#761A30] hover:text-white transition-colors cursor-pointer"
                            title="Edit Project"
                          >
                            <Edit className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => onDeleteProject(id, project.title)}
                            className="p-1.5 rounded-lg bg-rose-50 text-rose-600 hover:bg-rose-600 hover:text-white transition-colors cursor-pointer"
                            title="Delete Project"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
