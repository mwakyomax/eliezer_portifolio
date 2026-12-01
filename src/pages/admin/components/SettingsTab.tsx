import React, { useState } from 'react';
import {
  User, Camera, Upload, RotateCcw,
  Trash2, Sliders, CheckCircle, Save
} from 'lucide-react';
import { PortfolioSettings } from '../../../types';
import { resolveMediaUrl } from '../../../utils/imageUtils';

interface SettingsTabProps {
  settings: PortfolioSettings | null;
  onUpdateSettings: (newSettings: PortfolioSettings) => void;
  onSaveSettings: () => Promise<void>;
  onResetOriginalPhoto: () => void;
  onRemovePhoto: () => void;
  onFileSelect: (file: File) => void;
  profileInputRef: React.RefObject<HTMLInputElement>;
  isProcessingImage: boolean;
  imageMeta: { sizeKb?: number; width?: number; height?: number; name?: string } | null;
}

export const SettingsTab: React.FC<SettingsTabProps> = ({
  settings,
  onUpdateSettings,
  onSaveSettings,
  onResetOriginalPhoto,
  onRemovePhoto,
  onFileSelect,
  profileInputRef,
  isProcessingImage,
  imageMeta,
}) => {
  const [activeSection, setActiveSection] = useState<'portrait' | 'bio' | 'metrics'>('portrait');
  const [isDragging, setIsDragging] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [imgError, setImgError] = useState(false);
  const profileImgUrl = resolveMediaUrl(settings?.profileImage);

  React.useEffect(() => {
    setImgError(false);
  }, [settings?.profileImage, settings?.updatedAt]);

  if (!settings) return null;

  const handleSave = async () => {
    setIsSaving(true);
    try {
      await onSaveSettings();
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="space-y-5">
      {/* Header with Save Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 bg-white p-6 rounded-2xl border border-[#EAE3E5]">
        <div>
          <h2 className="text-lg font-extrabold text-[#18181B] tracking-tight">
            Profile & Settings
          </h2>
          <p className="text-xs text-[#71717A] mt-0.5">
            Update your profile photo, bio, contact links, and portfolio counters.
          </p>
        </div>

        <button
          type="button"
          onClick={handleSave}
          disabled={isSaving}
          className="inline-flex items-center justify-center space-x-2 px-5 py-2.5 rounded-full bg-[#761A30] hover:bg-[#5E1426] text-white font-bold text-xs transition-colors cursor-pointer shrink-0 disabled:opacity-50"
        >
          <Save className="w-4 h-4" aria-hidden="true" />
          <span>{isSaving ? 'Saving...' : 'Save Settings'}</span>
        </button>
      </div>

      {/* Sub-Tabs */}
      <div className="inline-flex items-center space-x-1 p-1 rounded-2xl bg-white border border-[#EAE3E5] overflow-x-auto max-w-full no-scrollbar">
        {[
          { id: 'portrait', label: 'Profile Photo', icon: Camera },
          { id: 'bio', label: 'Bio & Contact', icon: User },
          { id: 'metrics', label: 'Counters', icon: Sliders },
        ].map((sec) => {
          const Icon = sec.icon;
          const isActive = activeSection === sec.id;
          return (
            <button
              key={sec.id}
              type="button"
              onClick={() => setActiveSection(sec.id as any)}
              className={`inline-flex items-center space-x-2 px-3.5 py-2 rounded-xl text-xs font-semibold shrink-0 transition-colors cursor-pointer ${
                isActive
                  ? 'bg-[#761A30] text-white'
                  : 'text-[#52525B] hover:bg-[#FAF3F5] hover:text-[#761A30]'
              }`}
            >
              <Icon className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{sec.label}</span>
            </button>
          );
        })}
      </div>

      {/* SECTION 1: PROFILE PHOTO */}
      {activeSection === 'portrait' && (
        <div className="bg-white p-6 sm:p-8 rounded-2xl border border-[#EAE3E5] space-y-6">
          <div>
            <h3 className="font-serif font-bold text-lg text-[#18181B]">
              Profile Photo
            </h3>
            <p className="text-xs text-[#71717A] mt-0.5">
              Upload a portrait from your device or paste a direct image URL.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-5 flex flex-col items-center p-6 rounded-2xl bg-[#FAF8F9] border border-[#EFE9EB] space-y-4">
              <span className="text-[11px] font-semibold text-[#71717A]">
                Hero Portrait Preview
              </span>

              <div className="relative w-48 h-64 rounded-t-full rounded-b-2xl overflow-hidden border-[3px] border-[#761A30] shadow-sm bg-white">
                {profileImgUrl && !imgError ? (
                  <img
                    src={profileImgUrl}
                    alt="Hero Arch Preview"
                    referrerPolicy="no-referrer"
                    onError={() => setImgError(true)}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-center text-[#71717A] space-y-2 px-4 text-center">
                    <Camera className="w-7 h-7 text-[#C4B8BC]" aria-hidden="true" />
                    <span className="text-xs font-semibold">
                      {imgError ? 'Image failed to load' : 'No Photo'}
                    </span>
                  </div>
                )}
              </div>

              {imageMeta && (
                <div className="w-full p-3 rounded-xl bg-white border border-emerald-200 text-xs text-emerald-800 space-y-0.5">
                  <div className="flex items-center space-x-1.5 font-semibold">
                    <CheckCircle className="w-3.5 h-3.5 text-emerald-600" aria-hidden="true" />
                    <span>Uploaded</span>
                  </div>
                  <p className="text-[11px] text-emerald-700 tabular-nums">
                    {imageMeta.name && <span className="font-medium">{imageMeta.name} · </span>}
                    {imageMeta.sizeKb} KB · {imageMeta.width}×{imageMeta.height}px
                  </p>
                </div>
              )}
            </div>

            <div className="lg:col-span-7 space-y-5">
              <div
                onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
                onDragLeave={() => setIsDragging(false)}
                onDrop={(e) => {
                  e.preventDefault();
                  setIsDragging(false);
                  if (e.dataTransfer.files && e.dataTransfer.files[0]) {
                    onFileSelect(e.dataTransfer.files[0]);
                  }
                }}
                onClick={() => profileInputRef.current?.click()}
                className={`p-8 rounded-2xl border-2 border-dashed text-center cursor-pointer transition-colors space-y-3 ${
                  isDragging
                    ? 'border-[#761A30] bg-[#FAF3F5]'
                    : 'border-[#E4E4E7] hover:border-[#761A30] bg-[#FAF8F9]'
                }`}
              >
                <input
                  type="file"
                  ref={profileInputRef}
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => {
                    if (e.target.files && e.target.files[0]) {
                      onFileSelect(e.target.files[0]);
                    }
                    e.target.value = '';
                  }}
                />
                <div className="w-11 h-11 rounded-xl bg-[#FAF3F5] text-[#761A30] flex items-center justify-center mx-auto">
                  <Upload className={`w-5 h-5 ${isProcessingImage ? 'animate-bounce' : ''}`} aria-hidden="true" />
                </div>
                <div>
                  <p className="font-bold text-sm text-[#18181B]">
                    {isProcessingImage ? 'Uploading...' : 'Click or drag a photo from your computer'}
                  </p>
                  <p className="text-xs text-[#71717A] mt-1">
                    JPG, PNG, or WEBP. Saved automatically to your public profile.
                  </p>
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-[#18181B]">
                  Image URL
                </label>
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={settings.profileImage || ''}
                    onChange={(e) => onUpdateSettings({ ...settings, profileImage: e.target.value })}
                    placeholder="https://..."
                    className="flex-1 p-3 rounded-xl bg-[#FAF8F9] border border-[#E4E4E7] text-xs text-[#18181B] focus:outline-none focus:border-[#761A30]"
                  />
                  <button
                    type="button"
                    onClick={handleSave}
                    disabled={isSaving}
                    className="px-4 py-3 rounded-xl bg-[#761A30] hover:bg-[#5E1426] text-white text-xs font-bold transition-colors cursor-pointer shrink-0 disabled:opacity-50"
                  >
                    {isSaving ? 'Saving...' : 'Apply URL'}
                  </button>
                </div>
              </div>

              <div className="flex flex-wrap gap-2.5 pt-1">
                <button
                  type="button"
                  onClick={onResetOriginalPhoto}
                  className="px-4 py-2 rounded-full bg-[#FAF8F9] border border-[#E4E4E7] hover:bg-[#FAF3F5] text-[#52525B] text-xs font-semibold inline-flex items-center space-x-1.5 transition-colors cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Use Monogram Avatar</span>
                </button>

                <button
                  type="button"
                  onClick={onRemovePhoto}
                  className="px-4 py-2 rounded-full bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-semibold inline-flex items-center space-x-1.5 transition-colors cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Remove Photo</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* SECTION 2: BIO & CONTACT */}
      {activeSection === 'bio' && (
        <div className="bg-white p-6 sm:p-8 rounded-2xl border border-[#EAE3E5] space-y-6">
          <div>
            <h3 className="font-serif font-bold text-lg text-[#18181B]">
              Bio & Contact Information
            </h3>
            <p className="text-xs text-[#71717A] mt-0.5">
              Displayed in your hero header, about section, and contact footer.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-[#18181B]">Full Name</label>
              <input
                type="text"
                value={settings.fullName || ''}
                onChange={(e) => onUpdateSettings({ ...settings, fullName: e.target.value })}
                className="w-full p-3 rounded-xl bg-[#FAF8F9] border border-[#E4E4E7] text-xs text-[#18181B] focus:outline-none focus:border-[#761A30]"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-[#18181B]">Headline / Role</label>
              <input
                type="text"
                value={settings.title || ''}
                onChange={(e) => onUpdateSettings({ ...settings, title: e.target.value })}
                className="w-full p-3 rounded-xl bg-[#FAF8F9] border border-[#E4E4E7] text-xs text-[#18181B] focus:outline-none focus:border-[#761A30]"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-bold text-[#18181B]">Bio</label>
            <textarea
              rows={4}
              value={settings.bio || ''}
              onChange={(e) => onUpdateSettings({ ...settings, bio: e.target.value })}
              className="w-full p-3 rounded-xl bg-[#FAF8F9] border border-[#E4E4E7] text-xs text-[#18181B] focus:outline-none focus:border-[#761A30] leading-relaxed"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-[#18181B]">Location</label>
              <input
                type="text"
                value={settings.location || ''}
                onChange={(e) => onUpdateSettings({ ...settings, location: e.target.value })}
                className="w-full p-3 rounded-xl bg-[#FAF8F9] border border-[#E4E4E7] text-xs text-[#18181B] focus:outline-none focus:border-[#761A30]"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-[#18181B]">Contact Email</label>
              <input
                type="email"
                value={settings.email || ''}
                onChange={(e) => onUpdateSettings({ ...settings, email: e.target.value })}
                className="w-full p-3 rounded-xl bg-[#FAF8F9] border border-[#E4E4E7] text-xs text-[#18181B] focus:outline-none focus:border-[#761A30]"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-[#18181B]">Phone Number</label>
              <input
                type="text"
                value={settings.phone || ''}
                onChange={(e) => onUpdateSettings({ ...settings, phone: e.target.value })}
                className="w-full p-3 rounded-xl bg-[#FAF8F9] border border-[#E4E4E7] text-xs text-[#18181B] focus:outline-none focus:border-[#761A30]"
              />
            </div>
          </div>

          <div className="pt-4 border-t border-[#F1EBEB] space-y-4">
            <h4 className="text-xs font-bold text-[#18181B]">
              Social Links
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-[#18181B]">GitHub URL</label>
                <input
                  type="text"
                  value={settings.socialLinks?.github || ''}
                  onChange={(e) => onUpdateSettings({
                    ...settings,
                    socialLinks: { ...settings.socialLinks, github: e.target.value }
                  })}
                  placeholder="https://github.com/eliezamwakyoma"
                  className="w-full p-3 rounded-xl bg-[#FAF8F9] border border-[#E4E4E7] text-xs text-[#18181B] focus:outline-none focus:border-[#761A30]"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-[#18181B]">LinkedIn URL</label>
                <input
                  type="text"
                  value={settings.socialLinks?.linkedin || ''}
                  onChange={(e) => onUpdateSettings({
                    ...settings,
                    socialLinks: { ...settings.socialLinks, linkedin: e.target.value }
                  })}
                  placeholder="https://linkedin.com/in/elieza-mwakyoma"
                  className="w-full p-3 rounded-xl bg-[#FAF8F9] border border-[#E4E4E7] text-xs text-[#18181B] focus:outline-none focus:border-[#761A30]"
                />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* SECTION 3: COUNTERS */}
      {activeSection === 'metrics' && (
        <div className="bg-white p-6 sm:p-8 rounded-2xl border border-[#EAE3E5] space-y-6">
          <div>
            <h3 className="font-serif font-bold text-lg text-[#18181B]">
              Portfolio Counters
            </h3>
            <p className="text-xs text-[#71717A] mt-0.5">
              Numbers displayed in the hero statistics bar.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="p-4 rounded-xl bg-[#FAF8F9] border border-[#EFE9EB] space-y-2">
              <label className="text-xs font-semibold text-[#52525B]">Projects Completed</label>
              <input
                type="number"
                min={0}
                value={settings.stats?.projectsCompleted ?? ''}
                onChange={(e) => {
                  const val = e.target.value === '' ? 0 : Math.max(0, Number(e.target.value));
                  const nextStats = { ...settings.stats, projectsCompleted: val };
                  onUpdateSettings({ ...settings, stats: nextStats, statistics: { ...settings.statistics, ...nextStats } });
                }}
                placeholder="0"
                className="w-full p-2.5 rounded-xl bg-white border border-[#E4E4E7] text-sm font-bold text-[#18181B] tabular-nums focus:outline-none focus:border-[#761A30]"
              />
            </div>

            <div className="p-4 rounded-xl bg-[#FAF8F9] border border-[#EFE9EB] space-y-2">
              <label className="text-xs font-semibold text-[#52525B]">Years Experience</label>
              <input
                type="number"
                min={0}
                value={settings.stats?.yearsExperience ?? ''}
                onChange={(e) => {
                  const val = e.target.value === '' ? 0 : Math.max(0, Number(e.target.value));
                  const nextStats = { ...settings.stats, yearsExperience: val };
                  onUpdateSettings({ ...settings, stats: nextStats, statistics: { ...settings.statistics, ...nextStats } });
                }}
                placeholder="0"
                className="w-full p-2.5 rounded-xl bg-white border border-[#E4E4E7] text-sm font-bold text-[#18181B] tabular-nums focus:outline-none focus:border-[#761A30]"
              />
            </div>

            <div className="p-4 rounded-xl bg-[#FAF8F9] border border-[#EFE9EB] space-y-2">
              <label className="text-xs font-semibold text-[#52525B]">Technologies Mastered</label>
              <input
                type="number"
                min={0}
                value={settings.stats?.technologiesMastered ?? ''}
                onChange={(e) => {
                  const val = e.target.value === '' ? 0 : Math.max(0, Number(e.target.value));
                  const nextStats = { ...settings.stats, technologiesMastered: val };
                  onUpdateSettings({ ...settings, stats: nextStats, statistics: { ...settings.statistics, ...nextStats } });
                }}
                placeholder="0"
                className="w-full p-2.5 rounded-xl bg-white border border-[#E4E4E7] text-sm font-bold text-[#18181B] tabular-nums focus:outline-none focus:border-[#761A30]"
              />
            </div>

            <div className="p-4 rounded-xl bg-[#FAF8F9] border border-[#EFE9EB] space-y-2">
              <label className="text-xs font-semibold text-[#52525B]">Certifications</label>
              <input
                type="number"
                min={0}
                value={settings.stats?.certificationsCount ?? ''}
                onChange={(e) => {
                  const val = e.target.value === '' ? 0 : Math.max(0, Number(e.target.value));
                  const nextStats = { ...settings.stats, certificationsCount: val };
                  onUpdateSettings({ ...settings, stats: nextStats, statistics: { ...settings.statistics, ...nextStats } });
                }}
                placeholder="0"
                className="w-full p-2.5 rounded-xl bg-white border border-[#E4E4E7] text-sm font-bold text-[#18181B] tabular-nums focus:outline-none focus:border-[#761A30]"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
