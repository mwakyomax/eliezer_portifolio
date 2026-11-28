import React, { useState, useEffect } from 'react';
import { Search, Send } from 'lucide-react';
import { usePortfolio } from '../context/PortfolioContext';
import { useLiquidNav } from '../context/LiquidNavContext';
import { resolveMediaUrl } from '../utils/imageUtils';

interface NavbarProps {
  onOpenContact?: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({ onOpenContact }) => {
  const {
    setIsSearchOpen,
    setIsContactOpen,
    settings
  } = usePortfolio();

  const { config, setActiveSection } = useLiquidNav();

  const [imgError, setImgError] = useState(false);
  const profileImgUrl = resolveMediaUrl(settings?.profileImage);

  useEffect(() => {
    setImgError(false);
  }, [settings?.profileImage, settings?.updatedAt]);

  const scrollToSection = (id: string) => {
    setActiveSection(id);
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleOpenContactModal = () => {
    if (onOpenContact) {
      onOpenContact();
    } else {
      setIsContactOpen(true);
    }
  };

  const getHeaderTheme = () => {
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

  const fullName = settings?.fullName || 'Elieza Mwakyoma';
  const brandFirstName = fullName.split(' ')[0] || 'Elieza';
  const brandInitial = brandFirstName.charAt(0).toUpperCase() || 'E';

  return (
    <header
      className={`sticky top-0 z-30 w-full border-b backdrop-blur-xl px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between shadow-2xs ${getHeaderTheme()}`}
    >
      <div className="flex items-center space-x-3">
        <button
          type="button"
          onClick={() => scrollToSection('hero')}
          className="flex items-center space-x-2.5 text-left cursor-pointer rounded-xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#761A30]"
        >
          {profileImgUrl && !imgError ? (
            <img
              src={profileImgUrl}
              alt={fullName}
              width={32}
              height={32}
              loading="eager"
              decoding="async"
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
          aria-label="Search projects and skills"
          className="p-2 rounded-full hover:bg-black/5 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#761A30]"
          title="Search projects & skills"
        >
          <Search className="w-4 h-4" aria-hidden="true" />
        </button>

        <button
          type="button"
          onClick={handleOpenContactModal}
          className="ml-1 inline-flex items-center space-x-1 px-3.5 py-1.5 rounded-full bg-[#761A30] hover:bg-[#5E1426] text-white text-[11px] font-bold uppercase tracking-wide shadow-xs cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#761A30]"
        >
          <span>Contact</span>
          <Send className="w-3 h-3" aria-hidden="true" />
        </button>
      </div>
    </header>
  );
};
