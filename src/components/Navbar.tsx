import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Search,
  Bookmark,
  Menu,
  X,
  Send,
  Github,
  Linkedin,
  Home as HomeIcon,
  FolderGit2,
  Layers,
  Code2,
  BookOpen,
  Sliders,
  ArrowUpRight,
  Check
} from 'lucide-react';
import { usePortfolio } from '../context/PortfolioContext';
import { useLiquidNav } from '../context/LiquidNavContext';

interface NavbarProps {
  onOpenContact?: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({ onOpenContact }) => {
  const {
    projects,
    dockCount,
    setIsDockOpen,
    setIsSearchOpen,
    setIsContactOpen,
    categories,
    selectedCategory,
    setSelectedCategory,
    settings
  } = usePortfolio();

  const {
    config,
    activeSection,
    setActiveSection,
    setIsCustomizerOpen
  } = useLiquidNav();

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [imgError, setImgError] = useState(false);

  useEffect(() => {
    setImgError(false);
  }, [settings?.profileImage]);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setSidebarOpen(false);
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, []);

  const scrollToSection = (id: string) => {
    setActiveSection(id);
    setSidebarOpen(false);
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleSelectDomain = (slug: string) => {
    setSelectedCategory(slug);
    scrollToSection('featured-projects');
  };

  const handleOpenContactModal = () => {
    setSidebarOpen(false);
    if (onOpenContact) {
      onOpenContact();
    } else {
      setIsContactOpen(true);
    }
  };

  const navItems = [
    { id: 'hero', label: 'Home', icon: HomeIcon },
    { id: 'popular-domains', label: 'Domains', icon: Layers },
    { id: 'featured-projects', label: 'Projects', icon: FolderGit2, count: projects.length },
    { id: 'technical-skills', label: 'Skills & Stack', icon: Code2 },
    { id: 'tech-journal', label: 'Journal', icon: BookOpen },
  ];

  const isDarkTheme = config.theme === 'burgundy' || config.theme === 'dark-glass';

  const getSidebarTheme = () => {
    switch (config.theme) {
      case 'burgundy':
        return 'bg-[#5E1426] text-white border-[#761A30]/70';
      case 'dark-glass':
        return 'bg-[#0B0F19] text-white border-white/10';
      case 'minimal':
        return 'bg-[#FAF8F8] text-[#18181B] border-[#EFE9EB]';
      case 'crystal':
      default:
        return 'bg-white text-[#18181B] border-[#EFE9EB]';
    }
  };

  const getActiveRowClass = () => {
    if (config.theme === 'burgundy') {
      return 'bg-white text-[#761A30] shadow-sm font-black';
    }
    if (config.theme === 'dark-glass') {
      return 'bg-white/15 text-white border border-white/15 shadow-xs font-black';
    }
    return 'bg-[#761A30] text-white shadow-sm font-black';
  };

  const getInactiveRowClass = () => {
    if (isDarkTheme) {
      return 'text-white/75 hover:text-white hover:bg-white/10';
    }
    return 'text-[#52525B] hover:text-[#761A30] hover:bg-[#FAF3F5]';
  };

  const getSectionLabelClass = () => {
    if (isDarkTheme) return 'text-white/45';
    return 'text-[#A1A1AA]';
  };

  const getMobileHeaderTheme = () => {
    switch (config.theme) {
      case 'burgundy':
        return 'bg-[#761A30]/95 text-white border-[#8A233C]';
      case 'dark-glass':
        return 'bg-[#0B0F19]/95 text-white border-white/10';
      case 'minimal':
        return 'bg-[#FAF8F8]/95 text-[#18181B] border-[#F1EBEB]';
      case 'crystal':
      default:
        return 'bg-white/90 text-[#18181B] border-[#F1EBEB]';
    }
  };

  const springConfig =
    config.physics === 'bouncy'
      ? { type: 'spring' as const, stiffness: 420, damping: 24 }
      : config.physics === 'snappy'
      ? { type: 'spring' as const, stiffness: 550, damping: 38 }
      : { type: 'spring' as const, stiffness: 300, damping: 32 };

  const fullName = settings?.fullName || 'Elieza Mwakyoma';
  const brandFirstName = fullName.split(' ')[0] || 'Elieza';
  const brandInitial = brandFirstName.charAt(0).toUpperCase() || 'E';

  const renderSidebarContent = () => (
    <div className={`h-full flex flex-col justify-between select-none border-r ${getSidebarTheme()}`}>
      {/* Top Brand Header */}
      <div className={`p-5 border-b ${isDarkTheme ? 'border-white/10' : 'border-[#F1EBEB]'}`}>
        <div className="flex items-center justify-between">
          <button
            type="button"
            onClick={() => scrollToSection('hero')}
            className="flex items-center space-x-3 group text-left cursor-pointer"
          >
            <div className="relative">
              {settings?.profileImage && !imgError && !settings.profileImage.startsWith('/src/assets/images/') ? (
                <img
                  src={settings.profileImage}
                  alt={fullName}
                  referrerPolicy="no-referrer"
                  onError={() => setImgError(true)}
                  className="w-10 h-10 rounded-2xl object-cover border border-[#761A30]/30 shadow-md group-hover:scale-105 transition-transform"
                />
              ) : (
                <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-[#761A30] to-[#4D0E1D] flex items-center justify-center text-white font-serif font-black text-xl shadow-md group-hover:scale-105 transition-transform border border-white/15">
                  {brandInitial}
                </div>
              )}
              <div
                className="absolute -bottom-0.5 -right-0.5 w-3 h-3 bg-emerald-500 rounded-full border-2 border-white ring-1 ring-emerald-500/30 animate-pulse"
                title="Available for Work"
              />
            </div>

            <div className="flex flex-col min-w-0">
              <div className="flex items-baseline space-x-1">
                <span className={`font-serif font-black text-lg tracking-tight truncate ${isDarkTheme ? 'text-white' : 'text-[#18181B]'}`}>
                  {brandFirstName}
                </span>
                <span className={`w-1.5 h-1.5 rounded-full ${config.theme === 'burgundy' ? 'bg-amber-300' : 'bg-[#761A30]'}`} />
              </div>
              <span className={`text-[10px] tracking-widest uppercase font-bold -mt-0.5 truncate ${isDarkTheme ? 'text-white/65' : 'text-[#71717A]'}`}>
                Software Dev
              </span>
            </div>
          </button>

          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            className={`p-1.5 rounded-xl transition-colors cursor-pointer ${
              isDarkTheme
                ? 'bg-white/10 text-white hover:bg-white/20'
                : 'bg-[#FAF3F5] text-[#761A30] hover:bg-[#761A30] hover:text-white'
            }`}
            aria-label="Close navigation sidebar"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Scrollable Menu & All Selectors */}
      <div className="flex-1 overflow-y-auto px-4 py-4 space-y-6 no-scrollbar">
        {/* 1. Primary Section Navigation */}
        <div className="space-y-1">
          <p className={`px-3 text-[10px] font-black uppercase tracking-wider ${getSectionLabelClass()}`}>
            Navigation
          </p>
          <div className="space-y-0.5 pt-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeSection === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => scrollToSection(item.id)}
                  className={`relative w-full flex items-center justify-between px-3.5 py-2.5 rounded-2xl text-xs font-bold transition-all cursor-pointer ${
                    isActive ? getActiveRowClass() : getInactiveRowClass()
                  }`}
                >
                  <div className="flex items-center space-x-2.5 min-w-0">
                    <Icon
                      className={`w-4 h-4 shrink-0 ${
                        isActive
                          ? config.theme === 'burgundy'
                            ? 'text-[#761A30]'
                            : 'text-white'
                          : isDarkTheme
                          ? 'text-white/75'
                          : 'text-[#761A30]'
                      }`}
                    />
                    <span className="truncate">{item.label}</span>
                  </div>

                  {item.count !== undefined && (
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                        isActive
                          ? config.theme === 'burgundy'
                            ? 'bg-[#FAF3F5] text-[#761A30]'
                            : 'bg-white/20 text-white'
                          : isDarkTheme
                          ? 'bg-white/10 text-white/75'
                          : 'bg-[#F4F4F5] text-[#71717A]'
                      }`}
                    >
                      {item.count}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* 2. Domain / Category Selector Options */}
        <div className="space-y-1">
          <p className={`px-3 text-[10px] font-black uppercase tracking-wider ${getSectionLabelClass()}`}>
            Domain Selectors
          </p>
          <div className="space-y-0.5 pt-1">
            <button
              type="button"
              onClick={() => handleSelectDomain('All')}
              className={`w-full flex items-center justify-between px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                selectedCategory === 'All'
                  ? isDarkTheme
                    ? 'bg-white/20 text-white'
                    : 'bg-[#FAF3F5] text-[#761A30] border border-[#F4ECEE]'
                  : getInactiveRowClass()
              }`}
            >
              <span className="truncate">All Projects</span>
              <span className="flex items-center space-x-1.5">
                {selectedCategory === 'All' && <Check className="w-3 h-3" />}
                <span
                  className={`text-[10px] px-2 py-0.5 rounded-full ${
                    isDarkTheme ? 'bg-white/10 text-white/80' : 'bg-[#F4F4F5] text-[#71717A]'
                  }`}
                >
                  {projects.length}
                </span>
              </span>
            </button>

            {categories.map((cat) => {
              const isSelected = selectedCategory === cat.slug;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => handleSelectDomain(cat.slug)}
                  className={`w-full flex items-center justify-between px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                    isSelected
                      ? isDarkTheme
                        ? 'bg-white/20 text-white'
                        : 'bg-[#FAF3F5] text-[#761A30] border border-[#F4ECEE]'
                      : getInactiveRowClass()
                  }`}
                >
                  <span className="truncate">{cat.name}</span>
                  <span className="flex items-center space-x-1.5 shrink-0">
                    {isSelected && <Check className="w-3 h-3" />}
                    <span
                      className={`text-[10px] px-2 py-0.5 rounded-full ${
                        isDarkTheme ? 'bg-white/10 text-white/80' : 'bg-[#F4F4F5] text-[#71717A]'
                      }`}
                    >
                      {cat.itemCount}
                    </span>
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* 3. Quick Tools & Links */}
        <div className="space-y-1">
          <p className={`px-3 text-[10px] font-black uppercase tracking-wider ${getSectionLabelClass()}`}>
            Tools & Links
          </p>
          <div className="space-y-0.5 pt-1">
            <button
              type="button"
              onClick={() => {
                setSidebarOpen(false);
                setIsSearchOpen(true);
              }}
              className={`w-full flex items-center justify-between px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${getInactiveRowClass()}`}
            >
              <div className="flex items-center space-x-2.5">
                <Search className="w-3.5 h-3.5 shrink-0" />
                <span>Search Portfolio</span>
              </div>
              <span className={`text-[10px] font-mono ${isDarkTheme ? 'text-white/50' : 'text-[#A1A1AA]'}`}>
                Find
              </span>
            </button>

            <button
              type="button"
              onClick={() => {
                setSidebarOpen(false);
                setIsDockOpen(true);
              }}
              className={`w-full flex items-center justify-between px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${getInactiveRowClass()}`}
            >
              <div className="flex items-center space-x-2.5">
                <Bookmark className="w-3.5 h-3.5 shrink-0" />
                <span>Saved Projects</span>
              </div>
              {dockCount > 0 && (
                <span className="px-2 py-0.5 rounded-full bg-[#761A30] text-white text-[10px] font-black">
                  {dockCount}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => {
                setSidebarOpen(false);
                setIsCustomizerOpen(true);
              }}
              className={`w-full flex items-center justify-between px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${getInactiveRowClass()}`}
            >
              <div className="flex items-center space-x-2.5">
                <Sliders className="w-3.5 h-3.5 shrink-0" />
                <span>Menu Theme</span>
              </div>
            </button>

            {settings?.socialLinks?.github && (
              <a
                href={settings.socialLinks.github}
                target="_blank"
                rel="noreferrer"
                onClick={() => setSidebarOpen(false)}
                className={`w-full flex items-center justify-between px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${getInactiveRowClass()}`}
              >
                <div className="flex items-center space-x-2.5">
                  <Github className="w-3.5 h-3.5 shrink-0" />
                  <span>GitHub</span>
                </div>
                <ArrowUpRight className="w-3.5 h-3.5 opacity-60" />
              </a>
            )}

            {settings?.socialLinks?.linkedin && (
              <a
                href={settings.socialLinks.linkedin}
                target="_blank"
                rel="noreferrer"
                onClick={() => setSidebarOpen(false)}
                className={`w-full flex items-center justify-between px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${getInactiveRowClass()}`}
              >
                <div className="flex items-center space-x-2.5">
                  <Linkedin className="w-3.5 h-3.5 shrink-0" />
                  <span>LinkedIn</span>
                </div>
                <ArrowUpRight className="w-3.5 h-3.5 opacity-60" />
              </a>
            )}
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Top Utility Header across all screen sizes (Menu toggle opens Left Sidebar Drawer) */}
      <header
        className={`sticky top-0 z-30 w-full border-b backdrop-blur-xl px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between shadow-2xs ${getMobileHeaderTheme()}`}
      >
        <div className="flex items-center space-x-3">
          <button
            type="button"
            onClick={() => setSidebarOpen(true)}
            className={`p-2 rounded-xl transition-colors cursor-pointer flex items-center space-x-2 ${
              isDarkTheme
                ? 'bg-white/10 text-white hover:bg-white/20'
                : 'bg-[#FAF3F5] text-[#761A30] hover:bg-[#761A30] hover:text-white'
            }`}
            aria-label="Open Left Navigation Sidebar"
          >
            <Menu className="w-5 h-5" />
            <span className="hidden sm:inline text-xs font-bold pr-1">Menu</span>
          </button>

          <button
            type="button"
            onClick={() => scrollToSection('hero')}
            className="flex items-center space-x-2.5 text-left cursor-pointer"
          >
            {settings?.profileImage && !imgError && !settings.profileImage.startsWith('/src/assets/images/') ? (
              <img
                src={settings.profileImage}
                alt={fullName}
                referrerPolicy="no-referrer"
                onError={() => setImgError(true)}
                className="w-8 h-8 rounded-xl object-cover border border-[#761A30]/30 shadow-sm"
              />
            ) : (
              <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-[#761A30] to-[#4D0E1D] flex items-center justify-center text-white font-serif font-black text-sm shadow-sm">
                {brandInitial}
              </div>
            )}
            <span className="font-serif font-black text-lg tracking-tight">
              {brandFirstName}
            </span>
          </button>
        </div>

        <div className="flex items-center space-x-1.5 sm:space-x-2.5">
          <button
            type="button"
            onClick={() => setIsSearchOpen(true)}
            className="p-2 rounded-full hover:bg-black/5 transition-colors cursor-pointer"
            title="Search projects & skills"
          >
            <Search className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={() => setIsDockOpen(true)}
            className="relative p-2 rounded-full hover:bg-black/5 transition-colors cursor-pointer"
            title="View Bookmarked Projects Dock"
          >
            <Bookmark className="w-4 h-4" />
            {dockCount > 0 && (
              <span className="absolute -top-0.5 -right-0.5 bg-[#761A30] text-white text-[9px] font-black w-4 h-4 rounded-full flex items-center justify-center ring-2 ring-white">
                {dockCount}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={handleOpenContactModal}
            className="ml-1 inline-flex items-center space-x-1 px-3.5 py-1.5 rounded-full bg-[#761A30] hover:bg-[#5E1426] text-white text-[11px] font-bold uppercase tracking-wide shadow-xs cursor-pointer"
          >
            <span>Contact</span>
            <Send className="w-3 h-3" />
          </button>
        </div>
      </header>

      {/* Collapsible Left Slide-In Sidebar Drawer (All Screen Sizes) */}
      <AnimatePresence>
        {sidebarOpen && (
          <div className="fixed inset-0 z-50 flex">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSidebarOpen(false)}
              className="fixed inset-0 bg-black/50 backdrop-blur-xs"
            />
            <motion.aside
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={springConfig}
              className="relative w-72 max-w-[85vw] h-full z-10 shadow-2xl"
            >
              {renderSidebarContent()}
            </motion.aside>
          </div>
        )}
      </AnimatePresence>
    </>
  );
};
