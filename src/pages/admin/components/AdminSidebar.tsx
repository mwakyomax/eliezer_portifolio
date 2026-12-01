import React from 'react';
import { Link } from 'react-router-dom';
import {
  LayoutDashboard,
  FolderKanban,
  Code2,
  Briefcase,
  GraduationCap,
  Award,
  Layers,
  Mail,
  Settings,
  LogOut,
  RefreshCw,
  Globe,
  ArrowUpRight,
  X,
  BookOpen,
  Zap
} from 'lucide-react';
import { PortfolioSettings } from '../../../types';
import { resolveMediaUrl } from '../../../utils/imageUtils';

interface NavItem {
  id: string;
  label: string;
  icon: React.ElementType;
  count?: number;
  badge?: number;
}

interface NavSection {
  title: string;
  items: NavItem[];
}

interface AdminSidebarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  closeMobileMenu?: () => void;
  projectsCount: number;
  articlesCount?: number;
  skillsCount: number;
  experienceCount: number;
  educationCount: number;
  certificationsCount: number;
  servicesCount: number;
  messagesCount: number;
  unreadMessagesCount: number;
  settings: PortfolioSettings | null;
  isSeeding: boolean;
  onSeedDatabase: () => void;
  onLogout: () => void;
}

export const AdminSidebar: React.FC<AdminSidebarProps> = ({
  activeTab,
  setActiveTab,
  closeMobileMenu,
  projectsCount,
  articlesCount = 0,
  skillsCount,
  experienceCount,
  educationCount,
  certificationsCount,
  servicesCount,
  messagesCount,
  unreadMessagesCount,
  settings,
  isSeeding,
  onSeedDatabase,
  onLogout,
}) => {
  const [imgError, setImgError] = React.useState(false);
  const profileImgUrl = resolveMediaUrl(settings?.profileImage);

  React.useEffect(() => {
    setImgError(false);
  }, [settings?.profileImage, settings?.updatedAt]);

  const fullName = settings?.fullName || 'Elieza Mwakyoma';
  const brandFirstName = fullName.split(' ')[0] || 'Elieza';
  const brandInitial = brandFirstName.charAt(0).toUpperCase() || 'E';

  const navSections: NavSection[] = [
    {
      title: 'Workspace',
      items: [
        { id: 'dashboard', label: 'Overview', icon: LayoutDashboard },
        { id: 'projects', label: 'Projects', icon: FolderKanban, count: projectsCount },
        { id: 'articles', label: 'Tech Journal', icon: BookOpen, count: articlesCount },
        { id: 'skills', label: 'Technical Stack', icon: Code2, count: skillsCount },
        { id: 'services', label: 'Services', icon: Layers, count: servicesCount },
      ],
    },
    {
      title: 'Career & Credentials',
      items: [
        { id: 'experience', label: 'Experience', icon: Briefcase, count: experienceCount },
        { id: 'education', label: 'Education', icon: GraduationCap, count: educationCount },
        { id: 'certifications', label: 'Certifications', icon: Award, count: certificationsCount },
      ],
    },
    {
      title: 'Inbox & System',
      items: [
        {
          id: 'messages',
          label: 'Inquiries Inbox',
          icon: Mail,
          count: messagesCount,
          badge: unreadMessagesCount,
        },
        { id: 'settings', label: 'Profile & Settings', icon: Settings },
        { id: 'optimization', label: 'System Health', icon: Zap },
      ],
    },
  ];

  return (
    <div className="h-full flex flex-col justify-between bg-white text-[#18181B] select-none">
      {/* Brand Header */}
      <div className="px-5 py-4 border-b border-[#EFE9EB] flex items-center justify-between gap-2">
        <Link
          to="/"
          className="flex items-center space-x-3 group min-w-0 focus-visible:outline-2 focus-visible:outline-[#761A30] rounded-xl"
          onClick={closeMobileMenu}
        >
          {profileImgUrl && !imgError ? (
            <img
              src={profileImgUrl}
              alt={fullName}
              width={40}
              height={40}
              referrerPolicy="no-referrer"
              onError={() => setImgError(true)}
              className="w-10 h-10 rounded-xl object-cover border border-[#EAE3E5] shrink-0"
            />
          ) : (
            <div className="w-10 h-10 rounded-xl bg-[#761A30] flex items-center justify-center text-white font-serif font-black text-lg shrink-0">
              {brandInitial}
            </div>
          )}

          <div className="min-w-0">
            <p className="font-serif font-bold text-base text-[#18181B] group-hover:text-[#761A30] transition-colors truncate">
              {brandFirstName}
            </p>
            <p className="text-[11px] font-medium text-[#71717A] truncate">
              Admin Console
            </p>
          </div>
        </Link>

        {closeMobileMenu && (
          <button
            type="button"
            onClick={closeMobileMenu}
            aria-label="Close navigation menu"
            className="lg:hidden p-2 rounded-xl text-[#71717A] hover:bg-[#FAF3F5] hover:text-[#761A30] transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Navigation Sections */}
      <nav aria-label="Admin navigation" className="flex-1 overflow-y-auto px-3.5 py-5 space-y-6">
        {navSections.map((section) => (
          <div key={section.title} className="space-y-1">
            <p className="px-3 text-[11px] font-semibold text-[#8E8387]">
              {section.title}
            </p>
            <div className="space-y-0.5 pt-1">
              {section.items.map((item) => {
                const Icon = item.icon;
                const isActive = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setActiveTab(item.id);
                      if (closeMobileMenu) closeMobileMenu();
                    }}
                    className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-[13px] transition-colors cursor-pointer whitespace-nowrap focus-visible:outline-2 focus-visible:outline-[#761A30] ${
                      isActive
                        ? 'bg-[#761A30] text-white font-semibold shadow-2xs'
                        : 'text-[#52525B] font-medium hover:text-[#761A30] hover:bg-[#FAF3F5]/80'
                    }`}
                  >
                    <span className="flex items-center space-x-2.5 min-w-0">
                      <Icon className={`w-4 h-4 shrink-0 ${isActive ? 'text-white' : 'text-[#761A30]'}`} aria-hidden="true" />
                      <span className="truncate">{item.label}</span>
                    </span>

                    <span className="shrink-0 pl-2 tabular-nums">
                      {item.badge && item.badge > 0 ? (
                        <span
                          className={`text-[11px] font-bold px-2 py-0.5 rounded-md ${
                            isActive ? 'bg-white text-[#761A30]' : 'bg-amber-100 text-amber-800'
                          }`}
                        >
                          {item.badge} new
                        </span>
                      ) : item.count !== undefined ? (
                        <span className={`text-xs font-mono tabular-nums ${isActive ? 'text-white/85' : 'text-[#8E8387]'}`}>
                          {item.count}
                        </span>
                      ) : null}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      {/* Clean Footer Actions */}
      <div className="p-3.5 border-t border-[#EFE9EB] space-y-1.5 bg-[#FAF8F9]">
        <button
          type="button"
          onClick={onSeedDatabase}
          disabled={isSeeding}
          className="w-full flex items-center justify-between px-3 py-2 rounded-xl bg-white hover:bg-emerald-50 text-[#18181B] hover:text-emerald-800 border border-[#EAE3E5] hover:border-emerald-200 text-xs font-semibold transition-colors cursor-pointer disabled:opacity-50"
          title="Synchronize database records"
        >
          <span className="flex items-center space-x-2">
            <RefreshCw className={`w-3.5 h-3.5 text-emerald-600 ${isSeeding ? 'animate-spin' : ''}`} aria-hidden="true" />
            <span>{isSeeding ? 'Syncing DB...' : 'Sync Database'}</span>
          </span>
        </button>

        <Link
          to="/"
          onClick={closeMobileMenu}
          className="w-full flex items-center justify-between px-3 py-2 rounded-xl bg-white hover:bg-[#FAF3F5] text-[#52525B] hover:text-[#761A30] border border-[#EAE3E5] text-xs font-semibold transition-colors"
          title="Open public portfolio site"
        >
          <span className="flex items-center space-x-2">
            <Globe className="w-3.5 h-3.5 text-[#761A30]" aria-hidden="true" />
            <span>Public Portfolio</span>
          </span>
          <ArrowUpRight className="w-3.5 h-3.5 text-[#A1A1AA]" aria-hidden="true" />
        </Link>

        <button
          type="button"
          onClick={onLogout}
          className="w-full flex items-center space-x-2 px-3 py-2 rounded-xl text-rose-700 hover:bg-rose-50 text-xs font-semibold transition-colors cursor-pointer"
        >
          <LogOut className="w-3.5 h-3.5 text-rose-600" aria-hidden="true" />
          <span>Sign Out</span>
        </button>
      </div>
    </div>
  );
};
