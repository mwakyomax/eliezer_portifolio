import React from 'react';
import { Briefcase, Plus, Edit, Trash2, MapPin, Calendar } from 'lucide-react';
import { Experience } from '../../../types';

interface ExperienceTabProps {
  experience: Experience[];
  onOpenNewExperience: () => void;
  onEditExperience: (exp: Experience) => void;
  onDeleteExperience: (id: string) => void;
}

export const ExperienceTab: React.FC<ExperienceTabProps> = ({
  experience,
  onOpenNewExperience,
  onEditExperience,
  onDeleteExperience,
}) => {
  return (
    <div className="space-y-5">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 bg-white p-6 rounded-2xl border border-[#EAE3E5]">
        <div>
          <div className="flex items-baseline space-x-2.5">
            <h2 className="text-lg font-extrabold text-[#18181B] tracking-tight">
              Work Experience & Career Milestones
            </h2>
            <span className="text-xs font-semibold text-[#761A30] tabular-nums">
              {experience.length} roles
            </span>
          </div>
          <p className="text-xs text-[#71717A] mt-0.5">
            Chronicle industry roles, engineering responsibilities, leadership achievements, and network deployments.
          </p>
        </div>

        <button
          type="button"
          onClick={onOpenNewExperience}
          className="inline-flex items-center justify-center space-x-2 px-5 py-2.5 rounded-full bg-[#761A30] hover:bg-[#5E1426] text-white font-bold text-xs transition-colors cursor-pointer shrink-0"
        >
          <Plus className="w-4 h-4" aria-hidden="true" />
          <span>Add Experience</span>
        </button>
      </div>

      {/* Experience Timeline */}
      {experience.length === 0 ? (
        <div className="bg-white p-12 rounded-2xl border border-[#EAE3E5] text-center space-y-3">
          <Briefcase className="w-9 h-9 mx-auto text-[#C4B8BC]" aria-hidden="true" />
          <h3 className="text-sm font-bold text-[#18181B]">No work experience records</h3>
          <p className="text-xs text-[#71717A] max-w-sm mx-auto">
            Document your professional roles and technical contributions.
          </p>
          <button
            type="button"
            onClick={onOpenNewExperience}
            className="px-4 py-2 rounded-full bg-[#761A30] text-white text-xs font-bold hover:bg-[#5E1426] cursor-pointer"
          >
            Add First Role
          </button>
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-[#EAE3E5] overflow-hidden divide-y divide-[#F1EBEB]">
          {experience.map((exp) => {
            const id = exp._id || exp.id;
            return (
              <article key={id} className="p-6 hover:bg-[#FAF8F9]/70 transition-colors space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3">
                  <div className="space-y-1 min-w-0">
                    <div className="flex items-center space-x-2.5 flex-wrap gap-y-1">
                      <h3 className="font-serif font-bold text-base text-[#18181B]">
                        {exp.title}
                      </h3>
                      {exp.current && (
                        <span className="text-[11px] font-semibold text-emerald-700">
                          · Current Role
                        </span>
                      )}
                    </div>

                    <div className="flex items-center space-x-3 text-xs text-[#71717A] flex-wrap gap-y-1">
                      <span className="text-[#761A30] font-bold">{exp.company}</span>
                      {exp.location && (
                        <span className="inline-flex items-center space-x-1">
                          <MapPin className="w-3 h-3 text-[#A1A1AA]" aria-hidden="true" />
                          <span>{exp.location}</span>
                        </span>
                      )}
                      <span className="inline-flex items-center space-x-1 tabular-nums">
                        <Calendar className="w-3 h-3 text-[#A1A1AA]" aria-hidden="true" />
                        <span>{exp.startDate} – {exp.current ? 'Present' : exp.endDate}</span>
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center space-x-1.5 self-end sm:self-start shrink-0">
                    <button
                      type="button"
                      onClick={() => onEditExperience(exp)}
                      className="p-2 rounded-xl bg-[#FAF3F5] text-[#761A30] hover:bg-[#761A30] hover:text-white transition-colors cursor-pointer"
                      title="Edit Experience"
                      aria-label={`Edit ${exp.title}`}
                    >
                      <Edit className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteExperience(id)}
                      className="p-2 rounded-xl bg-rose-50 text-rose-600 hover:bg-rose-600 hover:text-white transition-colors cursor-pointer"
                      title="Delete Experience"
                      aria-label={`Delete ${exp.title}`}
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {Array.isArray(exp.description) && exp.description.length > 0 && (
                  <ul className="space-y-1 pt-2 border-t border-[#F1EBEB]/80">
                    {exp.description.map((desc: string, i: number) => (
                      <li key={i} className="flex items-start space-x-2 text-xs text-[#52525B]">
                        <span className="text-[#761A30] font-bold mt-0.5" aria-hidden="true">•</span>
                        <span className="leading-relaxed">{desc}</span>
                      </li>
                    ))}
                  </ul>
                )}

                {Array.isArray(exp.technologies) && exp.technologies.length > 0 && (
                  <p className="text-[11px] text-[#71717A] pt-1">
                    <span className="font-semibold text-[#52525B]">Stack:</span> {exp.technologies.join(' · ')}
                  </p>
                )}
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
};
