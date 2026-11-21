import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import {
  Project,
  Skill,
  Experience,
  Education,
  Certification,
  Service,
  BlogArticle,
  PortfolioSettings,
  PortfolioCategory
} from '../types';
import {
  sendMessage as sendApiMessage,
  fetchSettings,
  fetchProjects,
  fetchSkills,
  fetchExperience,
  fetchEducation,
  fetchCertifications,
  fetchServices,
  fetchArticles,
  fetchCategories
} from '../services/api';

const EMPTY_SETTINGS: PortfolioSettings = {
  fullName: '',
  title: '',
  tagline: '',
  bio: '',
  profileImage: '',
  cvUrl: '',
  location: '',
  email: '',
  phone: '',
  stats: {
    projectsCompleted: 0,
    technologiesMastered: 0,
    yearsExperience: 0,
    certificationsCount: 0,
  },
  socialLinks: {
    github: '',
    linkedin: '',
    email: '',
    twitter: '',
  },
};

interface PortfolioContextType {
  settings: PortfolioSettings;
  projects: Project[];
  setProjects: (projects: Project[] | ((prev: Project[]) => Project[])) => void;
  categories: PortfolioCategory[];
  articles: BlogArticle[];
  setArticles: (articles: BlogArticle[] | ((prev: BlogArticle[]) => BlogArticle[])) => void;
  skills: Skill[];
  setSkills: (skills: Skill[] | ((prev: Skill[]) => Skill[])) => void;
  experiences: Experience[];
  setExperiences: (experiences: Experience[] | ((prev: Experience[]) => Experience[])) => void;
  educations: Education[];
  setEducations: (educations: Education[] | ((prev: Education[]) => Education[])) => void;
  certifications: Certification[];
  setCertifications: (certifications: Certification[] | ((prev: Certification[]) => Certification[])) => void;
  services: Service[];
  setServices: (services: Service[] | ((prev: Service[]) => Service[])) => void;
  isLoading: boolean;

  // Filter & Search
  selectedCategory: string;
  setSelectedCategory: (category: string) => void;
  searchQuery: string;
  setSearchQuery: (query: string) => void;

  // Bookmarks / Project Dock
  bookmarkedProjects: string[];
  toggleBookmark: (projectId: string) => void;
  isBookmarked: (projectId: string) => boolean;
  clearBookmarks: () => void;
  dockCount: number;

  // Modals & Drawers
  activeProject: Project | null;
  setActiveProject: (project: Project | null) => void;
  activeArticle: BlogArticle | null;
  setActiveArticle: (article: BlogArticle | null) => void;
  isSearchOpen: boolean;
  setIsSearchOpen: (open: boolean) => void;
  isDockOpen: boolean;
  setIsDockOpen: (open: boolean) => void;
  isContactOpen: boolean;
  setIsContactOpen: (open: boolean) => void;
  isSpecialHighlightOpen: boolean;
  setIsSpecialHighlightOpen: (open: boolean) => void;
  isResumeModalOpen: boolean;
  setIsResumeModalOpen: (open: boolean) => void;

  // Notifications
  toastMessage: string | null;
  showToast: (msg: string) => void;

  // Actions
  sendContactMessage: (data: { name: string; email: string; subject: string; message: string }) => Promise<boolean>;
  updateSettingsState: (newSettings: Partial<PortfolioSettings>) => void;
  reloadPortfolioData: () => Promise<void>;
}

const PortfolioContext = createContext<PortfolioContextType | undefined>(undefined);

const readCachedArray = <T,>(key: string): T[] => {
  try {
    const cached = localStorage.getItem(key);
    if (cached) {
      const parsed = JSON.parse(cached);
      if (Array.isArray(parsed)) return parsed;
    }
  } catch {
    // ignore corrupted cache
  }
  return [];
};

export const PortfolioProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [isLoading, setIsLoading] = useState<boolean>(true);

  const [settings, setSettings] = useState<PortfolioSettings>(() => {
    try {
      const cached = localStorage.getItem('elieza_portfolio_settings');
      if (cached) {
        return { ...EMPTY_SETTINGS, ...JSON.parse(cached) };
      }
    } catch {
      // ignore
    }
    return EMPTY_SETTINGS;
  });

  const [projects, setProjectsState] = useState<Project[]>(() => readCachedArray<Project>('elieza_portfolio_projects'));
  const [skills, setSkillsState] = useState<Skill[]>(() => readCachedArray<Skill>('elieza_portfolio_skills'));
  const [experiences, setExperiencesState] = useState<Experience[]>(() => readCachedArray<Experience>('elieza_portfolio_experience'));
  const [educations, setEducationsState] = useState<Education[]>(() => readCachedArray<Education>('elieza_portfolio_education'));
  const [certifications, setCertificationsState] = useState<Certification[]>(() => readCachedArray<Certification>('elieza_portfolio_certifications'));
  const [services, setServicesState] = useState<Service[]>(() => readCachedArray<Service>('elieza_portfolio_services'));
  const [articles, setArticlesState] = useState<BlogArticle[]>(() => readCachedArray<BlogArticle>('elieza_portfolio_articles'));
  const [categories, setCategoriesState] = useState<PortfolioCategory[]>(() => readCachedArray<PortfolioCategory>('elieza_portfolio_categories'));

  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState<string>('');

  const setArticles = (updater: BlogArticle[] | ((prev: BlogArticle[]) => BlogArticle[])) => {
    setArticlesState((prev) => {
      const next = typeof updater === 'function' ? updater(prev) : updater;
      try { localStorage.setItem('elieza_portfolio_articles', JSON.stringify(next)); } catch {}
      return next;
    });
  };

  const setProjects = (updater: Project[] | ((prev: Project[]) => Project[])) => {
    setProjectsState((prev) => {
      const next = typeof updater === 'function' ? updater(prev) : updater;
      try { localStorage.setItem('elieza_portfolio_projects', JSON.stringify(next)); } catch {}
      return next;
    });
  };

  const setSkills = (updater: Skill[] | ((prev: Skill[]) => Skill[])) => {
    setSkillsState((prev) => {
      const next = typeof updater === 'function' ? updater(prev) : updater;
      try { localStorage.setItem('elieza_portfolio_skills', JSON.stringify(next)); } catch {}
      return next;
    });
  };

  const setExperiences = (updater: Experience[] | ((prev: Experience[]) => Experience[])) => {
    setExperiencesState((prev) => {
      const next = typeof updater === 'function' ? updater(prev) : updater;
      try { localStorage.setItem('elieza_portfolio_experience', JSON.stringify(next)); } catch {}
      return next;
    });
  };

  const setEducations = (updater: Education[] | ((prev: Education[]) => Education[])) => {
    setEducationsState((prev) => {
      const next = typeof updater === 'function' ? updater(prev) : updater;
      try { localStorage.setItem('elieza_portfolio_education', JSON.stringify(next)); } catch {}
      return next;
    });
  };

  const setCertifications = (updater: Certification[] | ((prev: Certification[]) => Certification[])) => {
    setCertificationsState((prev) => {
      const next = typeof updater === 'function' ? updater(prev) : updater;
      try { localStorage.setItem('elieza_portfolio_certifications', JSON.stringify(next)); } catch {}
      return next;
    });
  };

  const setServices = (updater: Service[] | ((prev: Service[]) => Service[])) => {
    setServicesState((prev) => {
      const next = typeof updater === 'function' ? updater(prev) : updater;
      try { localStorage.setItem('elieza_portfolio_services', JSON.stringify(next)); } catch {}
      return next;
    });
  };

  const setCategories = (next: PortfolioCategory[]) => {
    setCategoriesState(next);
    try { localStorage.setItem('elieza_portfolio_categories', JSON.stringify(next)); } catch {}
  };

  const loadLive = useCallback(async () => {
    try {
      const [p, s, e, ed, c, st, art, cat, serv] = await Promise.all([
        fetchProjects().catch(() => null),
        fetchSkills().catch(() => null),
        fetchExperience().catch(() => null),
        fetchEducation().catch(() => null),
        fetchCertifications().catch(() => null),
        fetchSettings().catch(() => null),
        fetchArticles().catch(() => null),
        fetchCategories().catch(() => null),
        fetchServices().catch(() => null),
      ]);

      if (p?.data?.success && Array.isArray(p.data.data)) {
        setProjects(p.data.data);
      }
      if (s?.data?.success && Array.isArray(s.data.data)) {
        setSkills(s.data.data);
      }
      if (e?.data?.success && Array.isArray(e.data.data)) {
        setExperiences(e.data.data);
      }
      if (ed?.data?.success && Array.isArray(ed.data.data)) {
        setEducations(ed.data.data);
      }
      if (c?.data?.success && Array.isArray(c.data.data)) {
        setCertifications(c.data.data);
      }
      if (serv?.data?.success && Array.isArray(serv.data.data)) {
        setServices(serv.data.data);
      }
      if (art?.data?.success && Array.isArray(art.data.data)) {
        setArticles(art.data.data);
      }
      if (cat?.data?.success && Array.isArray(cat.data.data)) {
        setCategories(cat.data.data);
      }
      if (st?.data?.success && st?.data?.data) {
        setSettings((prev) => {
          const incoming = st.data.data;
          const merged = {
            ...EMPTY_SETTINGS,
            ...prev,
            ...incoming,
            profileImage: incoming.profileImage !== undefined ? incoming.profileImage : (prev?.profileImage || ''),
          };
          try {
            localStorage.setItem('elieza_portfolio_settings', JSON.stringify(merged));
          } catch {}
          return merged;
        });
      }
    } catch (err) {
      console.error('Error fetching live portfolio data', err);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadLive();

    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === 'elieza_portfolio_projects' && e.newValue) {
        try { setProjectsState(JSON.parse(e.newValue)); } catch {}
      }
      if (e.key === 'elieza_portfolio_settings' && e.newValue) {
        try { setSettings(JSON.parse(e.newValue)); } catch {}
      }
      if (e.key === 'elieza_portfolio_skills' && e.newValue) {
        try { setSkillsState(JSON.parse(e.newValue)); } catch {}
      }
      if (e.key === 'elieza_portfolio_articles' && e.newValue) {
        try { setArticlesState(JSON.parse(e.newValue)); } catch {}
      }
      if (e.key === 'elieza_portfolio_experience' && e.newValue) {
        try { setExperiencesState(JSON.parse(e.newValue)); } catch {}
      }
      if (e.key === 'elieza_portfolio_education' && e.newValue) {
        try { setEducationsState(JSON.parse(e.newValue)); } catch {}
      }
      if (e.key === 'elieza_portfolio_certifications' && e.newValue) {
        try { setCertificationsState(JSON.parse(e.newValue)); } catch {}
      }
      if (e.key === 'elieza_portfolio_services' && e.newValue) {
        try { setServicesState(JSON.parse(e.newValue)); } catch {}
      }
    };
    window.addEventListener('storage', handleStorageChange);

    const handleFocus = () => {
      loadLive();
    };
    window.addEventListener('focus', handleFocus);

    return () => {
      window.removeEventListener('storage', handleStorageChange);
      window.removeEventListener('focus', handleFocus);
    };
  }, [loadLive]);

  const updateSettingsState = (newSettings: Partial<PortfolioSettings>) => {
    setSettings((prev) => {
      const merged = { ...prev, ...newSettings };
      try {
        localStorage.setItem('elieza_portfolio_settings', JSON.stringify(merged));
      } catch {}
      return merged;
    });
  };

  const reloadPortfolioData = async () => {
    await loadLive();
  };

  // Bookmarks (Saved projects for recruiters/collaborators)
  const [bookmarkedProjects, setBookmarkedProjects] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem('elieza_saved_projects');
      const parsed = saved ? JSON.parse(saved) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  });

  // Modals state
  const [activeProject, setActiveProject] = useState<Project | null>(null);
  const [activeArticle, setActiveArticle] = useState<BlogArticle | null>(null);
  const [isSearchOpen, setIsSearchOpen] = useState<boolean>(false);
  const [isDockOpen, setIsDockOpen] = useState<boolean>(false);
  const [isContactOpen, setIsContactOpen] = useState<boolean>(false);
  const [isSpecialHighlightOpen, setIsSpecialHighlightOpen] = useState<boolean>(false);
  const [isResumeModalOpen, setIsResumeModalOpen] = useState<boolean>(false);

  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem('elieza_saved_projects', JSON.stringify(bookmarkedProjects));
    } catch {}
  }, [bookmarkedProjects]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage(null);
    }, 3000);
  };

  const toggleBookmark = (projectId: string) => {
    if (!projectId) return;
    if (bookmarkedProjects.includes(projectId)) {
      setBookmarkedProjects((prev) => prev.filter((id) => id !== projectId));
      showToast('Project removed from saved dock');
    } else {
      setBookmarkedProjects((prev) => [...prev, projectId]);
      showToast('Project saved to your dock!');
    }
  };

  const isBookmarked = (projectId: string) => bookmarkedProjects.includes(projectId);

  const clearBookmarks = () => {
    setBookmarkedProjects([]);
    showToast('Saved dock cleared');
  };

  const sendContactMessage = async (data: { name: string; email: string; subject: string; message: string }) => {
    try {
      const res = await sendApiMessage(data);
      if (res?.data?.success) {
        showToast('Message sent successfully! Elieza will get back to you shortly.');
        return true;
      }
      showToast(res?.data?.message || 'Unable to send message. Please try again.');
      return false;
    } catch {
      showToast('Failed to send message. Please check your connection and try again.');
      return false;
    }
  };

  return (
    <PortfolioContext.Provider
      value={{
        settings,
        projects,
        setProjects,
        categories,
        articles,
        setArticles,
        skills,
        setSkills,
        experiences,
        setExperiences,
        educations,
        setEducations,
        certifications,
        setCertifications,
        services,
        setServices,
        isLoading,
        selectedCategory,
        setSelectedCategory,
        searchQuery,
        setSearchQuery,
        bookmarkedProjects,
        toggleBookmark,
        isBookmarked,
        clearBookmarks,
        dockCount: bookmarkedProjects.length,
        activeProject,
        setActiveProject,
        activeArticle,
        setActiveArticle,
        isSearchOpen,
        setIsSearchOpen,
        isDockOpen,
        setIsDockOpen,
        isContactOpen,
        setIsContactOpen,
        isSpecialHighlightOpen,
        setIsSpecialHighlightOpen,
        isResumeModalOpen,
        setIsResumeModalOpen,
        toastMessage,
        showToast,
        sendContactMessage,
        updateSettingsState,
        reloadPortfolioData,
      }}
    >
      {children}
    </PortfolioContext.Provider>
  );
};

export const usePortfolio = () => {
  const context = useContext(PortfolioContext);
  if (!context) {
    throw new Error('usePortfolio must be used within a PortfolioProvider');
  }
  return context;
};
