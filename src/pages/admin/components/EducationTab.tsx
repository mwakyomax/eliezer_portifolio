import React from 'react';
import { GraduationCap, Plus, Edit, Trash2, Calendar } from 'lucide-react';
import { Education } from '../../../types';

interface EducationTabProps {
  education: Education[];
  onOpenNewEducation: () => void;
  onEditEducation: (edu: Education) => void;
  onDeleteEducation: (id: string) => void;
}

export const EducationTab: React.FC<EducationTabProps> = ({
  education,
  onOpenNewEducation,
  onEditEducation,
  onDeleteEducation,
}) => {
  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 bg-white p-6 rounded-2xl border border-[#EAE3E5]">
        <div>
          <div className="flex items-baseline space-x-2.5">
            <h2 className="text-lg font-extrabold text-[#18181B] tracking-tight">
              Academic Education & Degrees
            </h2>
            <span className="text-xs font-semibold text-[#761A30] tabular-nums">
              {education.length} records
            </span>
          </div>
          <p className="text-xs text-[#71717A] mt-0.5">
            Display university degrees, specialized coursework, honors, and academic achievements.
          </p>
        </div>

        <button
          type="button"
          onClick={onOpenNewEducation}
          className="inline-flex items-center justify-center space-x-2 px-5 py-2.5 rounded-full bg-[#761A30] hover:bg-[#5E1426] text-white font-bold text-xs transition-colors cursor-pointer shrink-0"
        >
          <Plus className="w-4 h-4" aria-hidden="true" />
          <span>Add Education</span>
        </button>
      </div>

      {education.length === 0 ? (
        <div className="bg-white p-12 rounded-2xl border border-[#EAE3E5] text-center space-y-3">
          <GraduationCap className="w-9 h-9 mx-auto text-[#C4B8BC]" aria-hidden="true" />
          <h3 className="text-sm font-bold text-[#18181B]">No academic records</h3>
          <p className="text-xs text-[#71717A] max-w-sm mx-auto">
            Add your degree and university background.
          </p>
          <button
            type="button"
            onClick={onOpenNewEducation}
            className="px-4 py-2 rounded-full bg-[#761A30] text-white text-xs font-bold hover:bg-[#5E1426] cursor-pointer"
          >
            Add Degree
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {education.map((edu) => {
            const id = edu._id || edu.id;
            return (
              <article
                key={id}
                className="p-6 rounded-2xl bg-white border border-[#EAE3E5] hover:border-[#761A30]/40 transition-colors flex flex-col justify-between space-y-4"
              >
                <div className="space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <span className="text-[11px] font-semibold text-[#761A30]">
                      Academic Degree
                    </span>
                    <div className="flex items-center space-x-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => onEditEducation(edu)}
                        className="p-1.5 rounded-lg bg-[#FAF3F5] text-[#761A30] hover:bg-[#761A30] hover:text-white transition-colors cursor-pointer"
                        title="Edit Education"
                        aria-label={`Edit ${edu.degree}`}
                      >
                        <Edit className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteEducation(id)}
                        className="p-1.5 rounded-lg bg-rose-50 text-rose-600 hover:bg-rose-600 hover:text-white transition-colors cursor-pointer"
                        title="Delete Education"
                        aria-label={`Delete ${edu.degree}`}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  <h3 className="font-serif font-bold text-base text-[#18181B]">
                    {edu.degree}
                  </h3>
                  <p className="text-xs font-bold text-[#761A30]">
                    {edu.institution}
                  </p>
                  {edu.fieldOfStudy && (
                    <p className="text-xs text-[#52525B]">
                      {edu.fieldOfStudy}
                    </p>
                  )}
                </div>

                <div className="pt-3 border-t border-[#F1EBEB] flex items-center justify-between text-xs text-[#71717A] gap-2">
                  <span className="inline-flex items-center space-x-1.5 font-medium tabular-nums">
                    <Calendar className="w-3.5 h-3.5 text-[#A1A1AA]" aria-hidden="true" />
                    <span>{edu.startDate} – {edu.endDate || 'Present'}</span>
                  </span>
                  {edu.grade && (
                    <span className="text-amber-700 font-semibold text-[11px] truncate">
                      {edu.grade}
                    </span>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
};
