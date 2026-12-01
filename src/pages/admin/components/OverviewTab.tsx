import React from 'react';
import {
  FolderKanban,
  Code2,
  Briefcase,
  Mail,
  Plus,
  Clock,
  Send,
  ArrowRight,
  MapPin,
  Settings
} from 'lucide-react';
import { Project, Skill, Experience, Message, PortfolioSettings } from '../../../types';
import { resolveMediaUrl } from '../../../utils/imageUtils';

interface OverviewTabProps {
  projects: Project[];
  skills: Skill[];
  experience: Experience[];
  messages: Message[];
  settings: PortfolioSettings | null;
  onNavigateTab: (tab: string) => void;
  onOpenNewProject: () => void;
  onOpenNewExperience: () => void;
  onToggleMessageRead: (id: string, currentRead: boolean) => void;
}

const isMsgRead = (m: Message) => Boolean(m.isRead ?? m.read);

export const OverviewTab: React.FC<OverviewTabProps> = ({
  projects,
  skills,
  experience,
  messages,
  settings,
  onNavigateTab,
  onOpenNewProject,
  onToggleMessageRead,
}) => {
  const [imgError, setImgError] = React.useState(false);
  const profileImgUrl = resolveMediaUrl(settings?.profileImage);

  React.useEffect(() => {
    setImgError(false);
  }, [settings?.profileImage, settings?.updatedAt]);

  const unreadMessages = messages.filter((m) => !isMsgRead(m));
  const recentMessages = messages.slice(0, 5);

  const featuredProjectsCount = projects.filter((p) => p.featured).length;
  const avgProficiency = skills.length > 0
    ? Math.round(skills.reduce((acc, s) => acc + (s.proficiency || 80), 0) / skills.length)
    : 0;

  const fullName = settings?.fullName || 'Elieza Mwakyoma';
  const brandInitial = fullName.trim().charAt(0).toUpperCase() || 'E';

  return (
    <div className="space-y-6">
      {/* 4 Summary Cards */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4" aria-label="Portfolio summary">
        <button
          type="button"
          onClick={() => onNavigateTab('projects')}
          className="text-left p-5 rounded-2xl bg-white border border-[#EAE3E5] hover:border-[#761A30]/40 transition-colors cursor-pointer group flex flex-col justify-between"
        >
          <div className="flex items-center justify-between w-full">
            <span className="text-xs font-semibold text-[#71717A]">Projects</span>
            <span className="w-8 h-8 rounded-xl bg-[#FAF3F5] text-[#761A30] flex items-center justify-center group-hover:bg-[#761A30] group-hover:text-white transition-colors">
              <FolderKanban className="w-4 h-4" aria-hidden="true" />
            </span>
          </div>
          <div className="mt-4 space-y-1">
            <div className="text-3xl font-extrabold text-[#18181B] tracking-tight tabular-nums">
              {projects.length}
            </div>
            <div className="flex items-center justify-between text-xs text-[#71717A]">
              <span className="tabular-nums">{featuredProjectsCount} featured</span>
              <span className="text-[#761A30] font-semibold inline-flex items-center">
                Open <ArrowRight className="w-3 h-3 ml-1" aria-hidden="true" />
              </span>
            </div>
          </div>
        </button>

        <button
          type="button"
          onClick={() => onNavigateTab('skills')}
          className="text-left p-5 rounded-2xl bg-white border border-[#EAE3E5] hover:border-[#761A30]/40 transition-colors cursor-pointer group flex flex-col justify-between"
        >
          <div className="flex items-center justify-between w-full">
            <span className="text-xs font-semibold text-[#71717A]">Skills</span>
            <span className="w-8 h-8 rounded-xl bg-[#FAF3F5] text-[#761A30] flex items-center justify-center group-hover:bg-[#761A30] group-hover:text-white transition-colors">
              <Code2 className="w-4 h-4" aria-hidden="true" />
            </span>
          </div>
          <div className="mt-4 space-y-1">
            <div className="text-3xl font-extrabold text-[#18181B] tracking-tight tabular-nums">
              {skills.length}
            </div>
            <div className="flex items-center justify-between text-xs text-[#71717A]">
              <span className="tabular-nums">{avgProficiency}% avg</span>
              <span className="text-[#761A30] font-semibold inline-flex items-center">
                Open <ArrowRight className="w-3 h-3 ml-1" aria-hidden="true" />
              </span>
            </div>
          </div>
        </button>

        <button
          type="button"
          onClick={() => onNavigateTab('experience')}
          className="text-left p-5 rounded-2xl bg-white border border-[#EAE3E5] hover:border-[#761A30]/40 transition-colors cursor-pointer group flex flex-col justify-between"
        >
          <div className="flex items-center justify-between w-full">
            <span className="text-xs font-semibold text-[#71717A]">Experience</span>
            <span className="w-8 h-8 rounded-xl bg-[#FAF3F5] text-[#761A30] flex items-center justify-center group-hover:bg-[#761A30] group-hover:text-white transition-colors">
              <Briefcase className="w-4 h-4" aria-hidden="true" />
            </span>
          </div>
          <div className="mt-4 space-y-1">
            <div className="text-3xl font-extrabold text-[#18181B] tracking-tight tabular-nums">
              {experience.length}
            </div>
            <div className="flex items-center justify-between text-xs text-[#71717A]">
              <span>Work history</span>
              <span className="text-[#761A30] font-semibold inline-flex items-center">
                Open <ArrowRight className="w-3 h-3 ml-1" aria-hidden="true" />
              </span>
            </div>
          </div>
        </button>

        <button
          type="button"
          onClick={() => onNavigateTab('messages')}
          className="text-left p-5 rounded-2xl bg-white border border-[#EAE3E5] hover:border-[#761A30]/40 transition-colors cursor-pointer group flex flex-col justify-between"
        >
          <div className="flex items-center justify-between w-full">
            <span className="text-xs font-semibold text-[#71717A]">Messages</span>
            <span className="w-8 h-8 rounded-xl bg-[#FAF3F5] text-[#761A30] flex items-center justify-center group-hover:bg-[#761A30] group-hover:text-white transition-colors">
              <Mail className="w-4 h-4" aria-hidden="true" />
            </span>
          </div>
          <div className="mt-4 space-y-1">
            <div className="flex items-baseline space-x-2">
              <span className="text-3xl font-extrabold text-[#18181B] tracking-tight tabular-nums">
                {messages.length}
              </span>
              {unreadMessages.length > 0 && (
                <span className="text-xs font-bold text-amber-700 tabular-nums">
                  · {unreadMessages.length} unread
                </span>
              )}
            </div>
            <div className="flex items-center justify-between text-xs text-[#71717A]">
              <span>Contact inbox</span>
              <span className="text-[#761A30] font-semibold inline-flex items-center">
                Open <ArrowRight className="w-3 h-3 ml-1" aria-hidden="true" />
              </span>
            </div>
          </div>
        </button>
      </section>

      {/* Main Split Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Recent Messages */}
        <section className="lg:col-span-8 rounded-2xl bg-white border border-[#EAE3E5] overflow-hidden">
          <div className="px-6 py-4 border-b border-[#EFE9EB] flex items-center justify-between">
            <h2 className="text-sm font-bold text-[#18181B]">
              Recent Messages
            </h2>
            <button
              type="button"
              onClick={() => onNavigateTab('messages')}
              className="text-xs font-semibold text-[#761A30] hover:underline inline-flex items-center space-x-1 cursor-pointer"
            >
              <span>All messages ({messages.length})</span>
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>

          {recentMessages.length === 0 ? (
            <div className="py-12 px-6 text-center space-y-2 text-[#71717A]">
              <Mail className="w-8 h-8 mx-auto text-[#C4B8BC]" aria-hidden="true" />
              <p className="text-sm font-semibold text-[#18181B]">No messages yet</p>
              <p className="text-xs max-w-sm mx-auto">
                Messages from your portfolio contact form will appear here.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-[#F1EBEB]">
              {recentMessages.map((msg) => {
                const id = msg._id || msg.id || '';
                const read = isMsgRead(msg);
                return (
                  <div
                    key={id}
                    className={`px-6 py-4 transition-colors ${read ? 'bg-white hover:bg-[#FAF8F9]' : 'bg-[#FAF3F5]/45 hover:bg-[#FAF3F5]/70'}`}
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                      <div className="flex items-center space-x-2 min-w-0 text-sm">
                        <span className={`font-bold truncate ${read ? 'text-[#18181B]' : 'text-[#761A30]'}`}>
                          {msg.name}
                        </span>
                        <span className="text-xs text-[#71717A] truncate">· {msg.email}</span>
                      </div>

                      <div className="flex items-center space-x-2 shrink-0">
                        <span className="text-[11px] text-[#8E8387] font-mono tabular-nums flex items-center space-x-1">
                          <Clock className="w-3 h-3" aria-hidden="true" />
                          <span>{new Date(msg.createdAt).toLocaleDateString()}</span>
                        </span>
                        <button
                          type="button"
                          onClick={() => onToggleMessageRead(id, read)}
                          className={`text-[11px] font-semibold px-2.5 py-1 rounded-lg transition-colors cursor-pointer ${
                            read
                              ? 'bg-[#F4F4F5] text-[#52525B] hover:bg-[#E4E4E7]'
                              : 'bg-[#761A30] text-white hover:bg-[#5E1426]'
                          }`}
                        >
                          {read ? 'Unread' : 'Mark read'}
                        </button>
                        <a
                          href={`mailto:${msg.email}?subject=Re: ${encodeURIComponent(msg.subject || 'Portfolio Inquiry')}`}
                          className="p-1.5 rounded-lg border border-[#EAE3E5] text-[#761A30] hover:bg-[#FAF3F5] transition-colors"
                          title="Reply via email"
                        >
                          <Send className="w-3.5 h-3.5" aria-hidden="true" />
                        </a>
                      </div>
                    </div>

                    <p className="text-xs font-semibold text-[#18181B] mt-1.5">
                      {msg.subject || 'Portfolio Inquiry'}
                    </p>
                    <p className="text-xs text-[#52525B] mt-0.5 line-clamp-2 leading-relaxed">
                      {msg.message}
                    </p>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* Profile Card */}
        <aside className="lg:col-span-4 rounded-2xl bg-white border border-[#EAE3E5] p-6 space-y-5">
          <div className="flex items-center justify-between pb-3 border-b border-[#EFE9EB]">
            <h2 className="text-sm font-bold text-[#18181B]">Profile</h2>
            <button
              type="button"
              onClick={() => onNavigateTab('settings')}
              className="text-xs font-semibold text-[#761A30] hover:underline cursor-pointer"
            >
              Edit
            </button>
          </div>

          <div className="flex items-center space-x-3.5">
            {profileImgUrl && !imgError ? (
              <img
                src={profileImgUrl}
                alt={fullName}
                width={52}
                height={52}
                referrerPolicy="no-referrer"
                onError={() => setImgError(true)}
                className="w-13 h-13 rounded-2xl object-cover border border-[#EAE3E5] shrink-0"
              />
            ) : (
              <div className="w-13 h-13 rounded-2xl bg-[#761A30] text-white flex items-center justify-center font-serif font-black text-xl shrink-0">
                {brandInitial}
              </div>
            )}

            <div className="min-w-0">
              <h3 className="font-bold text-sm text-[#18181B] truncate">{fullName}</h3>
              <p className="text-xs text-[#761A30] font-medium truncate">
                {settings?.title || 'Software Developer & Network Specialist'}
              </p>
              <p className="text-[11px] text-[#71717A] flex items-center space-x-1 mt-0.5 truncate">
                <MapPin className="w-3 h-3 shrink-0" aria-hidden="true" />
                <span>{settings?.location || 'Dar es Salaam, Tanzania'}</span>
              </p>
            </div>
          </div>

          <dl className="pt-3 border-t border-[#EFE9EB] space-y-2.5 text-xs">
            <div className="flex items-center justify-between gap-2">
              <dt className="text-[#71717A]">Email</dt>
              <dd className="font-semibold text-[#18181B] truncate max-w-[175px]">
                {settings?.email || 'Not set'}
              </dd>
            </div>
            <div className="flex items-center justify-between gap-2">
              <dt className="text-[#71717A]">Phone</dt>
              <dd className="font-semibold text-[#18181B] truncate max-w-[175px] tabular-nums">
                {settings?.phone || 'Not set'}
              </dd>
            </div>
          </dl>

          <div className="pt-2 space-y-2">
            <button
              type="button"
              onClick={onOpenNewProject}
              className="w-full py-2.5 px-4 rounded-xl bg-[#761A30] hover:bg-[#5E1426] text-white font-semibold text-xs transition-colors flex items-center justify-center space-x-1.5 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Add Project</span>
            </button>

            <button
              type="button"
              onClick={() => onNavigateTab('settings')}
              className="w-full py-2.5 px-4 rounded-xl bg-[#FAF3F5] text-[#761A30] hover:bg-[#761A30] hover:text-white font-semibold text-xs transition-colors flex items-center justify-center space-x-1.5 cursor-pointer"
            >
              <Settings className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Update Photo & Bio</span>
            </button>
          </div>
        </aside>
      </div>
    </div>
  );
};
