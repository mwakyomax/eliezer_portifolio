import React from 'react';
import { Link } from 'react-router-dom';
import { Menu, ArrowUpRight, Plus, Bell } from 'lucide-react';
import { PortfolioSettings } from '../../../types';
import { resolveMediaUrl } from '../../../utils/imageUtils';

interface AdminHeaderProps {
  activeTab: string;
  onOpenMobileMenu: () => void;
  unreadMessagesCount: number;
  onSelectTab: (tab: string) => void;
  onOpenNewProject: () => void;
  isSeeding: boolean;
  onSeedDatabase: () => void;
  settings: PortfolioSettings | null;
}

export const AdminHeader: React.FC<AdminHeaderProps> = ({
  activeTab,
  onOpenMobileMenu,
  unreadMessagesCount,
  onSelectTab,
  onOpenNewProject,
  settings,
}) => {
  const [imgError, setImgError] = React.useState(false);
  const profileImgUrl = resolveMediaUrl(settings?.profileImage);

  React.useEffect(() => {
    setImgError(false);
  }, [settings?.profileImage, settings?.updatedAt]);

  const getTabTitle = (tab: string) => {
    switch (tab) {
      case 'dashboard': return { category: 'Console', title: 'Executive Overview' };
      case 'projects': return { category: 'Workspace', title: 'Projects Management' };
      case 'articles': return { category: 'Workspace', title: 'Tech Journal & Case Studies' };
      case 'skills': return { category: 'Workspace', title: 'Technical Stack' };
      case 'services': return { category: 'Workspace', title: 'Services & Solutions' };
      case 'experience': return { category: 'Career', title: 'Work Experience' };
      case 'education': return { category: 'Credentials', title: 'Education & Academics' };
      case 'certifications': return { category: 'Credentials', title: 'Certifications' };
      case 'messages': return { category: 'Inbox', title: 'Inquiries Inbox' };
      case 'settings': return { category: 'System', title: 'Profile & Settings' };
      case 'optimization': return { category: 'System', title: 'System Health & Optimization' };
      default: return { category: 'Console', title: 'Dashboard' };
    }
  };

  const { category, title } = getTabTitle(activeTab);
  const fullName = settings?.fullName || 'Elieza Mwakyoma';
  const brandInitial = fullName.trim().charAt(0).toUpperCase() || 'E';

  return (
    <header className="sticky top-0 z-20 bg-white/90 backdrop-blur-md border-b border-[#EFE9EB] px-4 sm:px-8 h-16 flex items-center justify-between gap-4">
      {/* Left: Mobile Drawer Trigger + Breadcrumbs */}
      <div className="flex items-center space-x-3 min-w-0">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          className="lg:hidden p-2 rounded-xl bg-[#FAF3F5] text-[#761A30] hover:bg-[#761A30] hover:text-white transition-colors cursor-pointer shrink-0"
          aria-label="Open Navigation Menu"
        >
          <Menu className="w-5 h-5" />
        </button>

        <div className="min-w-0">
          <div className="flex items-center space-x-1.5 text-[11px] font-medium text-[#71717A] whitespace-nowrap">
            <span>Admin</span>
            <span aria-hidden="true">/</span>
            <span className="text-[#761A30] font-semibold">{category}</span>
          </div>
          <h1 className="text-base sm:text-lg font-extrabold text-[#18181B] tracking-tight truncate">
            {title}
          </h1>
        </div>
      </div>

      {/* Right: Concise Actions & Profile Avatar */}
      <div className="flex items-center space-x-2.5 shrink-0">
        <button
          type="button"
          onClick={() => onSelectTab('messages')}
          className="relative p-2.5 rounded-xl text-[#52525B] hover:bg-[#FAF3F5] hover:text-[#761A30] transition-colors cursor-pointer"
          aria-label={`Inquiries inbox (${unreadMessagesCount} unread)`}
          title="Inquiries Inbox"
        >
          <Bell className="w-4 h-4" />
          {unreadMessagesCount > 0 && (
            <span className="absolute top-1 right-1 min-w-[16px] h-4 px-1 rounded-full bg-[#761A30] text-white text-[10px] font-bold flex items-center justify-center tabular-nums ring-2 ring-white">
              {unreadMessagesCount}
            </span>
          )}
        </button>

        {activeTab === 'projects' ? (
          <button
            type="button"
            onClick={onOpenNewProject}
            className="inline-flex items-center space-x-1.5 px-4 py-2 rounded-full bg-[#761A30] hover:bg-[#5E1426] text-white text-xs font-bold transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <Plus className="w-3.5 h-3.5" aria-hidden="true" />
            <span>New Project</span>
          </button>
        ) : (
          <Link
            to="/"
            className="hidden sm:inline-flex items-center space-x-1.5 px-3.5 py-2 rounded-full bg-white hover:bg-[#FAF3F5] text-[#52525B] hover:text-[#761A30] border border-[#E4E4E7] text-xs font-semibold transition-colors whitespace-nowrap shrink-0"
          >
            <span>Live Site</span>
            <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
          </Link>
        )}

        <button
          type="button"
          onClick={() => onSelectTab('settings')}
          className="flex items-center rounded-full cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#761A30]"
          aria-label="Open profile and settings"
          title="Profile & Settings"
        >
          {profileImgUrl && !imgError ? (
            <img
              src={profileImgUrl}
              alt={fullName}
              width={34}
              height={34}
              referrerPolicy="no-referrer"
              onError={() => setImgError(true)}
              className="w-8.5 h-8.5 rounded-full object-cover border border-[#EAE3E5] hover:border-[#761A30] transition-colors"
            />
          ) : (
            <div className="w-8.5 h-8.5 rounded-full bg-[#761A30] text-white flex items-center justify-center font-bold text-xs">
              {brandInitial}
            </div>
          )}
        </button>
      </div>
    </header>
  );
};
