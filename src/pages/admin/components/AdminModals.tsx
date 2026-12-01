import React from 'react';
import { X, Upload, Trash2 } from 'lucide-react';
import { resolveMediaUrl } from '../../../utils/imageUtils';

interface AdminModalsProps {
  modalType: string | null;
  setModalType: (type: string | null) => void;
  editingItem: any;
  setEditingItem: (item: any) => void;
  isNew: boolean;
  tempTechInput: string;
  setTempTechInput: (val: string) => void;
  tempDescInput: string;
  setTempDescInput: (val: string) => void;
  tempFeatureInput: string;
  setTempFeatureInput: (val: string) => void;
  projectImageInputRef: React.RefObject<HTMLInputElement>;
  certImageInputRef: React.RefObject<HTMLInputElement>;
  serviceImageInputRef?: React.RefObject<HTMLInputElement>;
  articleImageInputRef?: React.RefObject<HTMLInputElement>;
  handleProjectImageFile: (file: File) => void;
  handleCertImageFile: (file: File) => void;
  handleServiceImageFile?: (file: File) => void;
  handleArticleImageFile?: (file: File) => void;
  handleSaveProject: (e: React.FormEvent) => void;
  handleSaveSkill: (e: React.FormEvent) => void;
  handleSaveExperience: (e: React.FormEvent) => void;
  handleSaveEducation: (e: React.FormEvent) => void;
  handleSaveCertification: (e: React.FormEvent) => void;
  handleSaveService: (e: React.FormEvent) => void;
  handleSaveArticle?: (e: React.FormEvent) => void;
}

export const AdminModals: React.FC<AdminModalsProps> = ({
  modalType,
  setModalType,
  editingItem,
  setEditingItem,
  isNew,
  tempTechInput,
  setTempTechInput,
  tempDescInput,
  setTempDescInput,
  tempFeatureInput,
  setTempFeatureInput,
  projectImageInputRef,
  certImageInputRef,
  serviceImageInputRef,
  articleImageInputRef,
  handleProjectImageFile,
  handleCertImageFile,
  handleServiceImageFile,
  handleArticleImageFile,
  handleSaveProject,
  handleSaveSkill,
  handleSaveExperience,
  handleSaveEducation,
  handleSaveCertification,
  handleSaveService,
  handleSaveArticle,
}) => {
  if (!modalType || !editingItem) return null;

  const closeModal = () => {
    setModalType(null);
    setEditingItem(null);
  };

  const inputClass =
    'w-full p-3 rounded-xl bg-[#FAF8F9] border border-[#E4E4E7] text-xs text-[#18181B] focus:outline-none focus:border-[#761A30]';

  return (
    <div className="fixed inset-0 z-50 bg-black/55 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
      {/* 1. PROJECT MODAL */}
      {modalType === 'project' && (
        <div className="animate-hero-reveal bg-white w-full max-w-2xl rounded-2xl border border-[#EAE3E5] shadow-2xl p-6 sm:p-8 space-y-5 my-8 max-h-[90vh] overflow-y-auto">
          <div className="flex items-center justify-between border-b border-[#EFE9EB] pb-4">
            <div>
              <h2 className="text-lg font-extrabold text-[#18181B] tracking-tight">
                {isNew ? 'Publish New Project' : 'Edit Project Details'}
              </h2>
              <p className="text-xs text-[#71717A]">Configure project case study, screenshots, repository link, and tags</p>
            </div>
            <button
              type="button"
              onClick={closeModal}
              className="w-8 h-8 rounded-full bg-[#FAF8F9] hover:bg-[#FAF3F5] text-[#52525B] hover:text-[#761A30] flex items-center justify-center transition-colors cursor-pointer"
              aria-label="Close dialog"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <form onSubmit={handleSaveProject} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-[#18181B]">Project Title *</label>
                <input
                  type="text"
                  required
                  value={editingItem.title || ''}
                  onChange={(e) => setEditingItem({ ...editingItem, title: e.target.value })}
                  placeholder="e.g. Smart Hospital Queue System"
                  className={inputClass}
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-[#18181B]">Domain Category *</label>
                <select
                  value={editingItem.category || 'Backend Architecture'}
                  onChange={(e) => setEditingItem({ ...editingItem, category: e.target.value })}
                  className={inputClass}
                >
                  {[
                    'Backend Architecture',
                    'Algorithms & Architecture',
                    'Mobile Engineering',
                    'Web Development',
                    'Mobile Development',
                    'Network & Systems',
                    'Database',
                    'Algorithms',
                    'DevOps',
                    'UI/UX',
                    'Other'
                  ].map((cat) => (
                    <option key={cat} value={cat}>{cat}</option>
                  ))}
                  {editingItem.category && ![
                    'Backend Architecture',
                    'Algorithms & Architecture',
                    'Mobile Engineering',
                    'Web Development',
                    'Mobile Development',
                    'Network & Systems',
                    'Database',
                    'Algorithms',
                    'DevOps',
                    'UI/UX',
                    'Other'
                  ].includes(editingItem.category) && (
                    <option value={editingItem.category}>{editingItem.category}</option>
                  )}
                </select>
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-[#18181B]">Short Description / Executive Summary *</label>
              <textarea
                rows={3}
                required
                value={editingItem.description || ''}
                onChange={(e) => setEditingItem({ ...editingItem, description: e.target.value })}
                placeholder="Overview of the system, problem it solves, and technical architecture..."
                className={inputClass}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold text-[#18181B]">Screenshot / Cover Image</label>
                  <button
                    type="button"
                    onClick={() => projectImageInputRef.current?.click()}
                    className="text-[11px] font-bold text-[#761A30] hover:underline inline-flex items-center space-x-1 cursor-pointer"
                  >
                    <Upload className="w-3 h-3" aria-hidden="true" />
                    <span>Upload File</span>
                  </button>
                </div>
                <input
                  type="file"
                  ref={projectImageInputRef}
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => {
                    if (e.target.files && e.target.files[0]) {
                      handleProjectImageFile(e.target.files[0]);
                    }
                  }}
                />
                <div className="flex space-x-2">
                  <input
                    type="text"
                    value={editingItem.image || ''}
                    onChange={(e) => setEditingItem({ ...editingItem, image: e.target.value })}
                    placeholder="https://... or upload"
                    className={inputClass}
                  />
                  {editingItem.image && (
                    <img
                      src={resolveMediaUrl(editingItem.image)}
                      alt="Preview"
                      referrerPolicy="no-referrer"
                      className="w-10 h-10 rounded-xl object-cover border border-[#EAE3E5] shrink-0"
                    />
                  )}
                </div>
              </div>

              <div className="space-y-1.5 flex flex-col justify-end">
                <label className="flex items-center space-x-2 p-3 rounded-xl bg-[#FAF3F5] border border-[#F4ECEE] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={!!editingItem.featured}
                    onChange={(e) => setEditingItem({ ...editingItem, featured: e.target.checked })}
                    className="w-4 h-4 accent-[#761A30] rounded"
                  />
                  <span className="text-xs font-bold text-[#761A30]">Highlight as Featured Project</span>
                </label>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-[#18181B]">GitHub Repository URL</label>
                <input
                  type="text"
                  value={editingItem.githubUrl || ''}
                  onChange={(e) => setEditingItem({ ...editingItem, githubUrl: e.target.value })}
                  placeholder="https://github.com/..."
                  className={inputClass}
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-[#18181B]">Live Demo URL (Optional)</label>
                <input
                  type="text"
                  value={editingItem.liveUrl || ''}
                  onChange={(e) => setEditingItem({ ...editingItem, liveUrl: e.target.value })}
                  placeholder="https://..."
                  className={inputClass}
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-bold text-[#18181B]">Technologies & Frameworks</label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={tempTechInput}
                  onChange={(e) => setTempTechInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      if (tempTechInput.trim()) {
                        const current = Array.isArray(editingItem.technologies) ? editingItem.technologies : [];
                        setEditingItem({ ...editingItem, technologies: [...current, tempTechInput.trim()] });
                        setTempTechInput('');
                      }
                    }
                  }}
                  placeholder="Type tech and press Add (e.g. React, PostgreSQL, Cisco IOS)"
                  className="flex-1 p-2.5 rounded-xl bg-[#FAF8F9] border border-[#E4E4E7] text-xs focus:outline-none focus:border-[#761A30]"
                />
                <button
                  type="button"
                  onClick={() => {
                    if (tempTechInput.trim()) {
                      const current = Array.isArray(editingItem.technologies) ? editingItem.technologies : [];
                      setEditingItem({ ...editingItem, technologies: [...current, tempTechInput.trim()] });
                      setTempTechInput('');
                    }
                  }}
                  className="px-4 py-2 rounded-xl bg-[#FAF3F5] text-[#761A30] font-bold text-xs hover:bg-[#761A30] hover:text-white border border-[#F4ECEE] transition-colors cursor-pointer"
                >
                  Add Tag
                </button>
              </div>

              <div className="flex flex-wrap gap-1.5 pt-1">
                {Array.isArray(editingItem.technologies) && editingItem.technologies.map((t: string, idx: number) => (
                  <span key={idx} className="inline-flex items-center space-x-1 px-3 py-1 rounded-full bg-[#FAF3F5] text-[#761A30] text-xs font-semibold border border-[#F4ECEE]">
                    <span>{t}</span>
                    <button
                      type="button"
                      onClick={() => {
                        const updated = editingItem.technologies.filter((_: any, i: number) => i !== idx);
                        setEditingItem({ ...editingItem, technologies: updated });
                      }}
                      className="hover:text-rose-600 cursor-pointer"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                ))}
              </div>
            </div>

            <div className="pt-4 border-t border-[#EFE9EB] flex items-center justify-end space-x-2.5">
              <button
                type="button"
                onClick={closeModal}
                className="px-5 py-2.5 rounded-full text-xs font-semibold text-[#52525B] hover:bg-[#FAF8F9] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-6 py-2.5 rounded-full bg-[#761A30] hover:bg-[#5E1426] text-white font-bold text-xs transition-colors cursor-pointer"
              >
                {isNew ? 'Publish Project' : 'Save Changes'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* 2. SKILL MODAL */}
      {modalType === 'skill' && (
        <div className="animate-hero-reveal bg-white w-full max-w-md rounded-2xl border border-[#EAE3E5] shadow-2xl p-6 sm:p-8 space-y-5">
          <div className="flex items-center justify-between border-b border-[#EFE9EB] pb-3">
            <h3 className="font-extrabold text-base text-[#18181B]">{isNew ? 'Add Technical Skill' : 'Edit Skill'}</h3>
            <button type="button" onClick={closeModal} className="cursor-pointer p-1 rounded-lg hover:bg-[#FAF3F5]" aria-label="Close dialog"><X className="w-4 h-4 text-[#71717A]" /></button>
          </div>

          <form onSubmit={handleSaveSkill} className="space-y-4">
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-[#18181B]">Skill Name *</label>
              <input
                type="text"
                required
                value={editingItem.name || ''}
                onChange={(e) => setEditingItem({ ...editingItem, name: e.target.value })}
                placeholder="e.g. TypeScript, Cisco Networking, PostgreSQL"
                className={inputClass}
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-[#18181B]">Category</label>
              <select
                value={editingItem.category || 'Frontend'}
                onChange={(e) => setEditingItem({ ...editingItem, category: e.target.value })}
                className={inputClass}
              >
                {['Languages', 'Frontend', 'Backend', 'Databases', 'DevOps & Tools', 'Network & Systems', 'Other Areas'].map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <div className="flex justify-between text-xs font-bold">
                <span>Proficiency Level</span>
                <span className="text-[#761A30] tabular-nums">{editingItem.proficiency || 80}%</span>
              </div>
              <input
                type="range"
                min="30"
                max="100"
                value={editingItem.proficiency || 80}
                onChange={(e) => setEditingItem({ ...editingItem, proficiency: Number(e.target.value) })}
                className="w-full accent-[#761A30]"
              />
            </div>

            <div className="pt-3 border-t border-[#EFE9EB] flex justify-end space-x-2">
              <button type="button" onClick={closeModal} className="px-4 py-2 text-xs font-semibold text-[#71717A] cursor-pointer">
                Cancel
              </button>
              <button type="submit" className="px-6 py-2.5 rounded-full bg-[#761A30] hover:bg-[#5E1426] text-white text-xs font-bold transition-colors cursor-pointer">
                Save Skill
              </button>
            </div>
          </form>
        </div>
      )}

      {/* 3. EXPERIENCE MODAL */}
      {modalType === 'experience' && (
        <div className="animate-hero-reveal bg-white w-full max-w-2xl rounded-2xl border border-[#EAE3E5] shadow-2xl p-6 sm:p-8 space-y-5 my-8 max-h-[90vh] overflow-y-auto">
          <div className="flex items-center justify-between border-b border-[#EFE9EB] pb-4">
            <div>
              <h2 className="text-lg font-extrabold text-[#18181B] tracking-tight">
                {isNew ? 'Add Work Experience' : 'Edit Experience Record'}
              </h2>
              <p className="text-xs text-[#71717A]">Document roles, technical responsibilities, and achievements</p>
            </div>
            <button
              type="button"
              onClick={closeModal}
              className="w-8 h-8 rounded-full bg-[#FAF8F9] hover:bg-[#FAF3F5] text-[#52525B] hover:text-[#761A30] flex items-center justify-center transition-colors cursor-pointer"
              aria-label="Close dialog"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <form onSubmit={handleSaveExperience} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-[#18181B]">Job Title / Role *</label>
                <input
                  type="text"
                  required
                  value={editingItem.title || ''}
                  onChange={(e) => setEditingItem({ ...editingItem, title: e.target.value })}
                  placeholder="e.g. Full-Stack Developer & Network Specialist"
                  className={inputClass}
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-[#18181B]">Company / Organization *</label>
                <input
                  type="text"
                  required
                  value={editingItem.company || ''}
                  onChange={(e) => setEditingItem({ ...editingItem, company: e.target.value })}
                  placeholder="e.g. St. Joseph Technology Lab"
                  className={inputClass}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-[#18181B]">Location</label>
                <input
                  type="text"
                  value={editingItem.location || ''}
                  onChange={(e) => setEditingItem({ ...editingItem, location: e.target.value })}
                  placeholder="Dar es Salaam, Tanzania"
                  className={inputClass}
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-[#18181B]">Start Date *</label>
                <input
                  type="text"
                  required
                  value={editingItem.startDate || ''}
                  onChange={(e) => setEditingItem({ ...editingItem, startDate: e.target.value })}
                  placeholder="e.g. Jan 2023 or 2023"
                  className={inputClass}
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-[#18181B]">End Date</label>
                <input
                  type="text"
                  disabled={!!editingItem.current}
                  value={editingItem.current ? 'Present' : (editingItem.endDate || '')}
                  onChange={(e) => setEditingItem({ ...editingItem, endDate: e.target.value })}
                  placeholder="e.g. Dec 2024 or Present"
                  className={`w-full p-3 rounded-xl border text-xs focus:outline-none focus:border-[#761A30] ${
                    editingItem.current ? 'bg-[#F4F4F5] text-[#71717A] border-[#E4E4E7]' : 'bg-[#FAF8F9] border-[#E4E4E7]'
                  }`}
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="flex items-center space-x-2 p-3 rounded-xl bg-[#FAF3F5] border border-[#F4ECEE] cursor-pointer">
                <input
                  type="checkbox"
                  checked={!!editingItem.current}
                  onChange={(e) => setEditingItem({
                    ...editingItem,
                    current: e.target.checked,
                    endDate: e.target.checked ? 'Present' : ''
                  })}
                  className="w-4 h-4 accent-[#761A30] rounded"
                />
                <span className="text-xs font-bold text-[#761A30]">I am currently working in this role</span>
              </label>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-bold text-[#18181B]">Key Responsibilities & Achievements</label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={tempDescInput}
                  onChange={(e) => setTempDescInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      if (tempDescInput.trim()) {
                        const current = Array.isArray(editingItem.description) ? editingItem.description : [];
                        setEditingItem({ ...editingItem, description: [...current, tempDescInput.trim()] });
                        setTempDescInput('');
                      }
                    }
                  }}
                  placeholder="Add a bullet point (e.g. Designed secure VLAN subnets for campus laboratories)"
                  className="flex-1 p-2.5 rounded-xl bg-[#FAF8F9] border border-[#E4E4E7] text-xs focus:outline-none focus:border-[#761A30]"
                />
                <button
                  type="button"
                  onClick={() => {
                    if (tempDescInput.trim()) {
                      const current = Array.isArray(editingItem.description) ? editingItem.description : [];
                      setEditingItem({ ...editingItem, description: [...current, tempDescInput.trim()] });
                      setTempDescInput('');
                    }
                  }}
                  className="px-4 py-2 rounded-xl bg-[#FAF3F5] text-[#761A30] font-bold text-xs hover:bg-[#761A30] hover:text-white border border-[#F4ECEE] transition-colors cursor-pointer"
                >
                  Add Point
                </button>
              </div>

              <div className="space-y-1.5 pt-1">
                {Array.isArray(editingItem.description) && editingItem.description.map((desc: string, idx: number) => (
                  <div key={idx} className="flex items-start justify-between p-2.5 rounded-xl bg-[#FAF8F9] border border-[#E4E4E7] text-xs text-[#52525B]">
                    <span className="flex-1 pr-2 leading-relaxed">• {desc}</span>
                    <button
                      type="button"
                      onClick={() => {
                        const updated = editingItem.description.filter((_: any, i: number) => i !== idx);
                        setEditingItem({ ...editingItem, description: updated });
                      }}
                      className="text-rose-500 hover:text-rose-700 p-0.5 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-bold text-[#18181B]">Technologies & Tools Used</label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={tempTechInput}
                  onChange={(e) => setTempTechInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      if (tempTechInput.trim()) {
                        const current = Array.isArray(editingItem.technologies) ? editingItem.technologies : [];
                        setEditingItem({ ...editingItem, technologies: [...current, tempTechInput.trim()] });
                        setTempTechInput('');
                      }
                    }
                  }}
                  placeholder="Type tech and press Enter (e.g. React, Docker, Cisco Packet Tracer)"
                  className="flex-1 p-2.5 rounded-xl bg-[#FAF8F9] border border-[#E4E4E7] text-xs focus:outline-none focus:border-[#761A30]"
                />
                <button
                  type="button"
                  onClick={() => {
                    if (tempTechInput.trim()) {
                      const current = Array.isArray(editingItem.technologies) ? editingItem.technologies : [];
                      setEditingItem({ ...editingItem, technologies: [...current, tempTechInput.trim()] });
                      setTempTechInput('');
                    }
                  }}
                  className="px-4 py-2 rounded-xl bg-[#FAF3F5] text-[#761A30] font-bold text-xs hover:bg-[#761A30] hover:text-white border border-[#F4ECEE] transition-colors cursor-pointer"
                >
                  Add
                </button>
              </div>

              <div className="flex flex-wrap gap-1.5 pt-1">
                {Array.isArray(editingItem.technologies) && editingItem.technologies.map((t: string, idx: number) => (
                  <span key={idx} className="inline-flex items-center space-x-1 px-3 py-1 rounded-full bg-[#FAF3F5] text-[#761A30] text-xs font-semibold border border-[#F4ECEE]">
                    <span>{t}</span>
                    <button
                      type="button"
                      onClick={() => {
                        const updated = editingItem.technologies.filter((_: any, i: number) => i !== idx);
                        setEditingItem({ ...editingItem, technologies: updated });
                      }}
                      className="hover:text-rose-600 cursor-pointer"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                ))}
              </div>
            </div>

            <div className="pt-4 border-t border-[#EFE9EB] flex items-center justify-end space-x-2.5">
              <button
                type="button"
                onClick={closeModal}
                className="px-5 py-2.5 rounded-full text-xs font-semibold text-[#52525B] hover:bg-[#FAF8F9] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-6 py-2.5 rounded-full bg-[#761A30] hover:bg-[#5E1426] text-white font-bold text-xs transition-colors cursor-pointer"
              >
                {isNew ? 'Save Experience' : 'Update Experience'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* 4. EDUCATION MODAL */}
      {modalType === 'education' && (
        <div className="animate-hero-reveal bg-white w-full max-w-lg rounded-2xl border border-[#EAE3E5] shadow-2xl p-6 sm:p-8 space-y-5">
          <div className="flex items-center justify-between border-b border-[#EFE9EB] pb-3">
            <h3 className="font-extrabold text-base text-[#18181B]">{isNew ? 'Add Academic Education' : 'Edit Education'}</h3>
            <button type="button" onClick={closeModal} className="cursor-pointer p-1 rounded-lg hover:bg-[#FAF3F5]" aria-label="Close dialog"><X className="w-4 h-4 text-[#71717A]" /></button>
          </div>

          <form onSubmit={handleSaveEducation} className="space-y-4">
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-[#18181B]">Degree Title *</label>
              <input
                type="text"
                required
                value={editingItem.degree || ''}
                onChange={(e) => setEditingItem({ ...editingItem, degree: e.target.value })}
                placeholder="e.g. B.Sc. in Computer Science"
                className={inputClass}
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-[#18181B]">Institution / University *</label>
              <input
                type="text"
                required
                value={editingItem.institution || ''}
                onChange={(e) => setEditingItem({ ...editingItem, institution: e.target.value })}
                placeholder="e.g. St. Joseph University in Tanzania"
                className={inputClass}
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-[#18181B]">Start Year *</label>
                <input
                  type="text"
                  required
                  value={editingItem.startDate || ''}
                  onChange={(e) => setEditingItem({ ...editingItem, startDate: e.target.value })}
                  placeholder="2021"
                  className={inputClass}
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-[#18181B]">End Year / Expected</label>
                <input
                  type="text"
                  value={editingItem.endDate || ''}
                  onChange={(e) => setEditingItem({ ...editingItem, endDate: e.target.value })}
                  placeholder="2024"
                  className={inputClass}
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-[#18181B]">Field of Study</label>
              <input
                type="text"
                value={editingItem.fieldOfStudy || ''}
                onChange={(e) => setEditingItem({ ...editingItem, fieldOfStudy: e.target.value })}
                placeholder="e.g. Software Systems & Network Engineering"
                className={inputClass}
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-[#18181B]">Grade / Honors</label>
              <input
                type="text"
                value={editingItem.grade || ''}
                onChange={(e) => setEditingItem({ ...editingItem, grade: e.target.value })}
                placeholder="e.g. First Class Honours / Distinction"
                className={inputClass}
              />
            </div>

            <div className="pt-3 border-t border-[#EFE9EB] flex justify-end space-x-2">
              <button type="button" onClick={closeModal} className="px-4 py-2 text-xs font-semibold text-[#71717A] cursor-pointer">
                Cancel
              </button>
              <button type="submit" className="px-6 py-2.5 rounded-full bg-[#761A30] hover:bg-[#5E1426] text-white text-xs font-bold transition-colors cursor-pointer">
                Save Education
              </button>
            </div>
          </form>
        </div>
      )}

      {/* 5. CERTIFICATION MODAL */}
      {modalType === 'certification' && (
        <div className="animate-hero-reveal bg-white w-full max-w-lg rounded-2xl border border-[#EAE3E5] shadow-2xl p-6 sm:p-8 space-y-5">
          <div className="flex items-center justify-between border-b border-[#EFE9EB] pb-3">
            <h3 className="font-extrabold text-base text-[#18181B]">{isNew ? 'Add Technical Certification' : 'Edit Certification'}</h3>
            <button type="button" onClick={closeModal} className="cursor-pointer p-1 rounded-lg hover:bg-[#FAF3F5]" aria-label="Close dialog"><X className="w-4 h-4 text-[#71717A]" /></button>
          </div>

          <form onSubmit={handleSaveCertification} className="space-y-4">
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-[#18181B]">Certification Name *</label>
              <input
                type="text"
                required
                value={editingItem.name || ''}
                onChange={(e) => setEditingItem({ ...editingItem, name: e.target.value })}
                placeholder="e.g. CCNA Routing and Switching / AWS Cloud"
                className={inputClass}
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-[#18181B]">Issuing Organization *</label>
              <input
                type="text"
                required
                value={editingItem.issuer || ''}
                onChange={(e) => setEditingItem({ ...editingItem, issuer: e.target.value })}
                placeholder="e.g. Cisco Systems, Google, Oracle"
                className={inputClass}
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-[#18181B]">Issue Date / Year *</label>
                <input
                  type="text"
                  required
                  value={editingItem.issueDate || ''}
                  onChange={(e) => setEditingItem({ ...editingItem, issueDate: e.target.value })}
                  placeholder="2024"
                  className={inputClass}
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-[#18181B]">Expiration Date</label>
                <input
                  type="text"
                  value={editingItem.expirationDate || ''}
                  onChange={(e) => setEditingItem({ ...editingItem, expirationDate: e.target.value })}
                  placeholder="No Expiration or 2027"
                  className={inputClass}
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label className="text-xs font-bold text-[#18181B]">Certificate Badge / Seal Image (Optional)</label>
                <button
                  type="button"
                  onClick={() => certImageInputRef.current?.click()}
                  className="text-[11px] font-bold text-[#761A30] hover:underline inline-flex items-center space-x-1 cursor-pointer"
                >
                  <Upload className="w-3 h-3" aria-hidden="true" />
                  <span>Upload File</span>
                </button>
              </div>
              <input
                type="file"
                ref={certImageInputRef}
                accept="image/*"
                className="hidden"
                onChange={(e) => {
                  if (e.target.files && e.target.files[0]) {
                    handleCertImageFile(e.target.files[0]);
                  }
                }}
              />
              <div className="flex space-x-2">
                <input
                  type="text"
                  value={editingItem.image || ''}
                  onChange={(e) => setEditingItem({ ...editingItem, image: e.target.value })}
                  placeholder="https://... or upload from gallery"
                  className={inputClass}
                />
                {editingItem.image && (
                  <img
                    src={resolveMediaUrl(editingItem.image)}
                    alt="Badge"
                    referrerPolicy="no-referrer"
                    className="w-10 h-10 rounded-xl object-cover border border-[#EAE3E5] shrink-0"
                  />
                )}
              </div>
            </div>

            <div className="pt-3 border-t border-[#EFE9EB] flex justify-end space-x-2">
              <button type="button" onClick={closeModal} className="px-4 py-2 text-xs font-semibold text-[#71717A] cursor-pointer">
                Cancel
              </button>
              <button type="submit" className="px-6 py-2.5 rounded-full bg-[#761A30] hover:bg-[#5E1426] text-white text-xs font-bold transition-colors cursor-pointer">
                Save Certification
              </button>
            </div>
          </form>
        </div>
      )}

      {/* 6. SERVICE MODAL */}
      {modalType === 'service' && (
        <div className="animate-hero-reveal bg-white w-full max-w-lg rounded-2xl border border-[#EAE3E5] shadow-2xl p-6 sm:p-8 space-y-5">
          <div className="flex items-center justify-between border-b border-[#EFE9EB] pb-3">
            <h3 className="font-extrabold text-base text-[#18181B]">{isNew ? 'Add Service Offering' : 'Edit Service'}</h3>
            <button type="button" onClick={closeModal} className="cursor-pointer p-1 rounded-lg hover:bg-[#FAF3F5]" aria-label="Close dialog"><X className="w-4 h-4 text-[#71717A]" /></button>
          </div>

          <form onSubmit={handleSaveService} className="space-y-4">
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-[#18181B]">Service Title *</label>
              <input
                type="text"
                required
                value={editingItem.title || ''}
                onChange={(e) => setEditingItem({ ...editingItem, title: e.target.value })}
                placeholder="e.g. Enterprise Full-Stack Web Development"
                className={inputClass}
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-[#18181B]">Description *</label>
              <textarea
                rows={3}
                required
                value={editingItem.description || ''}
                onChange={(e) => setEditingItem({ ...editingItem, description: e.target.value })}
                placeholder="Describe your capabilities, workflow, and deliverables..."
                className={inputClass}
              />
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label className="text-xs font-bold text-[#18181B]">Architecture Diagram / Visual (Optional)</label>
                {serviceImageInputRef && (
                  <button
                    type="button"
                    onClick={() => serviceImageInputRef.current?.click()}
                    className="text-[11px] font-bold text-[#761A30] hover:underline inline-flex items-center space-x-1 cursor-pointer"
                  >
                    <Upload className="w-3 h-3" aria-hidden="true" />
                    <span>Upload File</span>
                  </button>
                )}
              </div>
              {serviceImageInputRef && (
                <input
                  type="file"
                  ref={serviceImageInputRef}
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => {
                    if (e.target.files && e.target.files[0] && handleServiceImageFile) {
                      handleServiceImageFile(e.target.files[0]);
                    }
                  }}
                />
              )}
              <div className="flex space-x-2">
                <input
                  type="text"
                  value={editingItem.image || ''}
                  onChange={(e) => setEditingItem({ ...editingItem, image: e.target.value })}
                  placeholder="https://... or upload architecture diagram"
                  className={inputClass}
                />
                {editingItem.image && (
                  <img
                    src={resolveMediaUrl(editingItem.image)}
                    alt="Diagram Preview"
                    referrerPolicy="no-referrer"
                    className="w-10 h-10 rounded-xl object-cover border border-[#EAE3E5] shrink-0"
                  />
                )}
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-bold text-[#18181B]">Key Deliverables / Features</label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={tempFeatureInput}
                  onChange={(e) => setTempFeatureInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      if (tempFeatureInput.trim()) {
                        const current = Array.isArray(editingItem.features) ? editingItem.features : [];
                        setEditingItem({ ...editingItem, features: [...current, tempFeatureInput.trim()] });
                        setTempFeatureInput('');
                      }
                    }
                  }}
                  placeholder="e.g. Responsive UI, REST API, Database Integration"
                  className="flex-1 p-2.5 rounded-xl bg-[#FAF8F9] border border-[#E4E4E7] text-xs focus:outline-none focus:border-[#761A30]"
                />
                <button
                  type="button"
                  onClick={() => {
                    if (tempFeatureInput.trim()) {
                      const current = Array.isArray(editingItem.features) ? editingItem.features : [];
                      setEditingItem({ ...editingItem, features: [...current, tempFeatureInput.trim()] });
                      setTempFeatureInput('');
                    }
                  }}
                  className="px-4 py-2 rounded-xl bg-[#FAF3F5] text-[#761A30] font-bold text-xs hover:bg-[#761A30] hover:text-white border border-[#F4ECEE] transition-colors cursor-pointer"
                >
                  Add
                </button>
              </div>

              <div className="flex flex-wrap gap-1.5 pt-1">
                {Array.isArray(editingItem.features) && editingItem.features.map((feat: string, idx: number) => (
                  <span key={idx} className="inline-flex items-center space-x-1 px-3 py-1 rounded-full bg-[#FAF3F5] text-[#761A30] text-xs font-semibold border border-[#F4ECEE]">
                    <span>{feat}</span>
                    <button
                      type="button"
                      onClick={() => {
                        const updated = editingItem.features.filter((_: any, i: number) => i !== idx);
                        setEditingItem({ ...editingItem, features: updated });
                      }}
                      className="hover:text-rose-600 cursor-pointer"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                ))}
              </div>
            </div>

            <div className="pt-3 border-t border-[#EFE9EB] flex justify-end space-x-2">
              <button type="button" onClick={closeModal} className="px-4 py-2 text-xs font-semibold text-[#71717A] cursor-pointer">
                Cancel
              </button>
              <button type="submit" className="px-6 py-2.5 rounded-full bg-[#761A30] hover:bg-[#5E1426] text-white text-xs font-bold transition-colors cursor-pointer">
                Save Service
              </button>
            </div>
          </form>
        </div>
      )}

      {/* 7. ARTICLE / TECHNICAL CASE STUDY MODAL */}
      {modalType === 'article' && (
        <div className="animate-hero-reveal bg-white w-full max-w-2xl rounded-2xl border border-[#EAE3E5] shadow-2xl p-6 sm:p-8 space-y-5 max-h-[90vh] overflow-y-auto">
          <div className="flex items-center justify-between border-b border-[#EFE9EB] pb-3">
            <div>
              <h3 className="font-extrabold text-base text-[#18181B]">
                {isNew ? 'Publish Technical Article & Case Study' : 'Edit Technical Article Details & Image'}
              </h3>
              <p className="text-[11px] text-[#71717A]">
                Publish architectural analyses and algorithmic breakdowns in Backend, Algorithms & Mobile engineering.
              </p>
            </div>
            <button type="button" onClick={closeModal} className="cursor-pointer p-1 rounded-lg hover:bg-[#FAF3F5]" aria-label="Close dialog">
              <X className="w-4 h-4 text-[#71717A]" />
            </button>
          </div>

          <form onSubmit={handleSaveArticle} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="sm:col-span-2 space-y-1.5">
                <label className="text-xs font-bold text-[#18181B]">Article Title *</label>
                <input
                  type="text"
                  required
                  value={editingItem.title || ''}
                  onChange={(e) => setEditingItem({ ...editingItem, title: e.target.value })}
                  placeholder="e.g. Architecting Scalable Microservices with Node.js & Redis"
                  className={inputClass}
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-[#18181B]">Technical Category *</label>
                <select
                  value={editingItem.category || 'Backend Architecture'}
                  onChange={(e) => setEditingItem({ ...editingItem, category: e.target.value })}
                  className={inputClass}
                >
                  {[
                    'Backend Architecture',
                    'Algorithms & Architecture',
                    'Mobile Engineering',
                    'Full-Stack Web',
                    'Cloud & DevOps',
                    'Networking & Systems',
                    'Other'
                  ].map((cat) => (
                    <option key={cat} value={cat}>{cat}</option>
                  ))}
                  {editingItem.category && ![
                    'Backend Architecture',
                    'Algorithms & Architecture',
                    'Mobile Engineering',
                    'Full-Stack Web',
                    'Cloud & DevOps',
                    'Networking & Systems',
                    'Other'
                  ].includes(editingItem.category) && (
                    <option value={editingItem.category}>{editingItem.category}</option>
                  )}
                </select>
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label className="text-xs font-bold text-[#18181B]">Cover Image / Architecture Diagram *</label>
                {articleImageInputRef && (
                  <button
                    type="button"
                    onClick={() => articleImageInputRef.current?.click()}
                    className="text-[11px] font-bold text-[#761A30] hover:underline inline-flex items-center space-x-1 cursor-pointer"
                  >
                    <Upload className="w-3 h-3" aria-hidden="true" />
                    <span>Upload Image</span>
                  </button>
                )}
              </div>
              {articleImageInputRef && (
                <input
                  type="file"
                  ref={articleImageInputRef}
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => {
                    if (e.target.files && e.target.files[0] && handleArticleImageFile) {
                      handleArticleImageFile(e.target.files[0]);
                    }
                  }}
                />
              )}
              <div className="flex space-x-2">
                <input
                  type="text"
                  required
                  value={editingItem.image || ''}
                  onChange={(e) => setEditingItem({ ...editingItem, image: e.target.value })}
                  placeholder="https://... or click Upload Image"
                  className={inputClass}
                />
                {editingItem.image && (
                  <img
                    src={resolveMediaUrl(editingItem.image)}
                    alt="Article Cover"
                    referrerPolicy="no-referrer"
                    className="w-12 h-10 rounded-xl object-cover border border-[#EAE3E5] shrink-0"
                  />
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-[#18181B]">Publication Date</label>
                <input
                  type="text"
                  value={editingItem.date || ''}
                  onChange={(e) => setEditingItem({ ...editingItem, date: e.target.value })}
                  placeholder="e.g. February 20, 2026"
                  className={inputClass}
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-[#18181B]">Reading Duration</label>
                <input
                  type="text"
                  value={editingItem.readTime || ''}
                  onChange={(e) => setEditingItem({ ...editingItem, readTime: e.target.value })}
                  placeholder="e.g. 6 min read"
                  className={inputClass}
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-[#18181B]">Author</label>
                <input
                  type="text"
                  value={editingItem.author ?? ''}
                  onChange={(e) => setEditingItem({ ...editingItem, author: e.target.value })}
                  placeholder="Elieza Mwakyoma"
                  className={inputClass}
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-[#18181B]">Excerpt / Abstract *</label>
              <textarea
                rows={2}
                required
                value={editingItem.excerpt || ''}
                onChange={(e) => setEditingItem({ ...editingItem, excerpt: e.target.value })}
                placeholder="Short summary highlighting the core problem, solution, and key metrics..."
                className={inputClass}
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-[#18181B]">Full Technical Content / Case Study *</label>
              <textarea
                rows={6}
                required
                value={editingItem.content || ''}
                onChange={(e) => setEditingItem({ ...editingItem, content: e.target.value })}
                placeholder="Deep dive explanation, architecture diagrams breakdown, algorithm complexities, benchmarks, and outcomes..."
                className={`${inputClass} font-mono`}
              />
            </div>

            <div className="pt-3 border-t border-[#EFE9EB] flex justify-end space-x-2">
              <button type="button" onClick={closeModal} className="px-4 py-2 text-xs font-semibold text-[#71717A] cursor-pointer">
                Cancel
              </button>
              <button type="submit" className="px-6 py-2.5 rounded-full bg-[#761A30] hover:bg-[#5E1426] text-white text-xs font-bold transition-colors cursor-pointer">
                Save Article
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
