import React, { useState } from 'react';
import { Code2, Plus, Search, Edit, Trash2, X } from 'lucide-react';
import { Skill } from '../../../types';

interface SkillsTabProps {
  skills: Skill[];
  onOpenNewSkill: () => void;
  onEditSkill: (skill: Skill) => void;
  onDeleteSkill: (id: string) => void;
}

export const SkillsTab: React.FC<SkillsTabProps> = ({
  skills,
  onOpenNewSkill,
  onEditSkill,
  onDeleteSkill,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState<string>('');

  const categories = ['All', 'Languages', 'Frontend', 'Backend', 'Databases', 'DevOps & Tools', 'Network & Systems'];

  const filteredSkills = skills.filter((s) => {
    const matchesCategory = selectedCategory === 'All' || s.category === selectedCategory;
    const matchesSearch = searchQuery === '' || s.name.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  return (
    <div className="space-y-5">
      {/* Top Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 bg-white p-6 rounded-2xl border border-[#EAE3E5]">
        <div>
          <div className="flex items-baseline space-x-2.5">
            <h2 className="text-lg font-extrabold text-[#18181B] tracking-tight">
              Technical Skills & Proficiencies
            </h2>
            <span className="text-xs font-semibold text-[#761A30] tabular-nums">
              {skills.length} total
            </span>
          </div>
          <p className="text-xs text-[#71717A] mt-0.5">
            Maintain competencies across programming languages, backend systems, databases, and network infrastructure.
          </p>
        </div>

        <button
          type="button"
          onClick={onOpenNewSkill}
          className="inline-flex items-center justify-center space-x-2 px-5 py-2.5 rounded-full bg-[#761A30] hover:bg-[#5E1426] text-white font-bold text-xs transition-colors cursor-pointer shrink-0"
        >
          <Plus className="w-4 h-4" aria-hidden="true" />
          <span>Add Skill</span>
        </button>
      </div>

      {/* Filter & Search Bar */}
      <div className="bg-white p-4 rounded-2xl border border-[#EAE3E5] space-y-3">
        <div className="relative">
          <Search className="w-4 h-4 text-[#A1A1AA] absolute left-3.5 top-1/2 -translate-y-1/2" aria-hidden="true" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search skills (e.g. TypeScript, Cisco, React, Docker)..."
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

        <div className="flex items-center space-x-1.5 overflow-x-auto pb-0.5 no-scrollbar">
          {categories.map((cat) => {
            const count = cat === 'All'
              ? skills.length
              : skills.filter((s) => s.category === cat).length;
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

      {/* Skills Grid */}
      {filteredSkills.length === 0 ? (
        <div className="bg-white p-12 rounded-2xl border border-[#EAE3E5] text-center space-y-3">
          <Code2 className="w-9 h-9 mx-auto text-[#C4B8BC]" aria-hidden="true" />
          <h3 className="text-sm font-bold text-[#18181B]">No skills found</h3>
          <p className="text-xs text-[#71717A] max-w-sm mx-auto">
            Try adjusting your search criteria or add a new technical skill.
          </p>
          <button
            type="button"
            onClick={onOpenNewSkill}
            className="px-4 py-2 rounded-full bg-[#761A30] text-white text-xs font-bold hover:bg-[#5E1426] cursor-pointer"
          >
            Add Skill
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredSkills.map((skill) => {
            const id = skill._id || skill.id;
            const proficiency = skill.proficiency || 80;
            return (
              <div
                key={id}
                className="p-5 rounded-2xl bg-white border border-[#EAE3E5] hover:border-[#761A30]/40 transition-colors flex flex-col justify-between space-y-4 group"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <span className="text-[11px] font-semibold text-[#761A30]">
                      {skill.category || 'Engineering'}
                    </span>
                    <h3 className="font-bold text-sm text-[#18181B] mt-0.5 group-hover:text-[#761A30] transition-colors truncate">
                      {skill.name}
                    </h3>
                  </div>

                  <div className="flex items-center space-x-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => onEditSkill(skill)}
                      className="p-1.5 rounded-lg bg-[#FAF3F5] text-[#761A30] hover:bg-[#761A30] hover:text-white transition-colors cursor-pointer"
                      title="Edit Skill"
                      aria-label={`Edit ${skill.name}`}
                    >
                      <Edit className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteSkill(id)}
                      className="p-1.5 rounded-lg bg-rose-50 text-rose-600 hover:bg-rose-600 hover:text-white transition-colors cursor-pointer"
                      title="Delete Skill"
                      aria-label={`Delete ${skill.name}`}
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <div className="flex justify-between text-[11px] font-semibold">
                    <span className="text-[#71717A]">Proficiency</span>
                    <span className="text-[#761A30] tabular-nums">{proficiency}%</span>
                  </div>
                  <div className="w-full h-1.5 rounded-full bg-[#F4ECEE] overflow-hidden">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-[#761A30] to-[#9C2746] transition-all duration-500"
                      style={{ width: `${proficiency}%` }}
                    />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
