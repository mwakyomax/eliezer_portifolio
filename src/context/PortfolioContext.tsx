import React, { createContext, useContext, useState, useEffect, useCallback, useMemo, useRef } from 'react';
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
  fetchPortfolioBootstrap,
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

const FOCUS_REFRESH_COOLDOWN_MS = 20_000;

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

const writeCache = (key: string, value: unknown) => {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // ignore quota / private-mode errors
  }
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

  const inflightRef = useRef<Promise<void> | null>(null);
  const lastFetchedAtRef = useRef<number>(0);

  const setArticles = useCallback((updater: BlogArticle[] | ((prev: BlogArticle[]) => BlogArticle[])) => {
    setArticlesState((prev) => {
      const next = typeof updater === 'function' ? updater(prev) : updater;
      writeCache('elieza_portfolio_articles', next);
      return next;
    });
  }, []);

  const setProjects = useCallback((updater: Project[] | ((prev: Project[]) => Project[])) => {
    setProjectsState((prev) => {
      const next = typeof updater === 'function' ? updater(prev) : updater;
      writeCache('elieza_portfolio_projects', next);
      return next;
    });
  }, []);

  const setSkills = useCallback((updater: Skill[] | ((prev: Skill[]) => Skill[])) => {
    setSkillsState((prev) => {
      const next = typeof updater === 'function' ? updater(prev) : updater;
      writeCache('elieza_portfolio_skills', next);
      return next;
    });
  }, []);

  const setExperiences = useCallback((updater: Experience[] | ((prev: Experience[]) => Experience[])) => {
    setExperiencesState((prev) => {
      const next = typeof updater === 'function' ? updater(prev) : updater;
      writeCache('elieza_portfolio_experience', next);
      return next;
    });
  }, []);

  const setEducations = useCallback((updater: Education[] | ((prev: Education[]) => Education[])) => {
    setEducationsState((prev) => {
      const next = typeof updater === 'function' ? updater(prev) : updater;
      writeCache('elieza_portfolio_education', next);
      return next;
    });
  }, []);

  const setCertifications = useCallback((updater: Certification[] | ((prev: Certification[]) => Certification[])) => {
    setCertificationsState((prev) => {
      const next = typeof updater === 'function' ? updater(prev) : updater;
      writeCache('elieza_portfolio_certifications', next);
      return next;
    });
  }, []);

  const setServices = useCallback((updater: Service[] | ((prev: Service[]) => Service[])) => {
    setServicesState((prev) => {
      const next = typeof updater === 'function' ? updater(prev) : updater;
      writeCache('elieza_portfolio_services', next);
      return next;
    });
  }, []);

  const setCategories = useCallback((next: PortfolioCategory[]) => {
    setCategoriesState(next);
    writeCache('elieza_portfolio_categories', next);
  }, []);

  const applySettingsPayload = useCallback((incoming: Partial<PortfolioSettings>) => {
    setSettings((prev) => {
      const merged = {
        ...EMPTY_SETTINGS,
        ...prev,
        ...incoming,
        profileImage: incoming.profileImage !== undefined ? incoming.profileImage : (prev?.profileImage || ''),
      };
      writeCache('elieza_portfolio_settings', merged);
      return merged;
    });
  }, []);

  const loadLive = useCallback(async (force = false) => {
    if (inflightRef.current) {
      return inflightRef.current;
    }

    if (!force && lastFetchedAtRef.current > 0 && Date.now() - lastFetchedAtRef.current < FOCUS_REFRESH_COOLDOWN_MS) {
      return;
    }

    const run = (async () => {
      try {
        // Primary fast-path: single consolidated HTTP bootstrap request
        const bootstrapRes = await fetchPortfolioBootstrap().catch(() => null);
        if (bootstrapRes?.data?.success && bootstrapRes.data.data) {
          const payload = bootstrapRes.data.data;
          if (Array.isArray(payload.projects)) setProjects(payload.projects);
          if (Array.isArray(payload.skills)) setSkills(payload.skills);
          if (Array.isArray(payload.experience)) setExperiences(payload.experience);
          if (Array.isArray(payload.education)) setEducations(payload.education);
          if (Array.isArray(payload.certifications)) setCertifications(payload.certifications);
          if (Array.isArray(payload.services)) setServices(payload.services);
          if (Array.isArray(payload.articles)) setArticles(payload.articles);
          if (Array.isArray(payload.categories)) setCategories(payload.categories);
          if (payload.settings) applySettingsPayload(payload.settings);
          lastFetchedAtRef.current = Date.now();
          return;
        }

        // Resilient fallback if consolidated endpoint is unavailable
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

        if (p?.data?.success && Array.isArray(p.data.data)) setProjects(p.data.data);
        if (s?.data?.success && Array.isArray(s.data.data)) setSkills(s.data.data);
        if (e?.data?.success && Array.isArray(e.data.data)) setExperiences(e.data.data);
        if (ed?.data?.success && Array.isArray(ed.data.data)) setEducations(ed.data.data);
        if (c?.data?.success && Array.isArray(c.data.data)) setCertifications(c.data.data);
        if (serv?.data?.success && Array.isArray(serv.data.data)) setServices(serv.data.data);
        if (art?.data?.success && Array.isArray(art.data.data)) setArticles(art.data.data);
        if (cat?.data?.success && Array.isArray(cat.data.data)) setCategories(cat.data.data);
        if (st?.data?.success && st?.data?.data) applySettingsPayload(st.data.data);
        lastFetchedAtRef.current = Date.now();
      } catch (err) {
        console.error('Error fetching live portfolio data', err);
      } finally {
        setIsLoading(false);
        inflightRef.current = null;
      }
    })();

    inflightRef.current = run;
    return run;
  }, [applySettingsPayload, setArticles, setCategories, setCertifications, setEducations, setExperiences, setProjects, setServices, setSkills]);

  useEffect(() => {
    loadLive(true);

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
      loadLive(false);
    };
    window.addEventListener('focus', handleFocus);

    return () => {
      window.removeEventListener('storage', handleStorageChange);
      window.removeEventListener('focus', handleFocus);
    };
  }, [loadLive]);

  const updateSettingsState = useCallback((newSettings: Partial<PortfolioSettings>) => {
    setSettings((prev) => {
      const merged = { ...prev, ...newSettings };
      writeCache('elieza_portfolio_settings', merged);
      return merged;
    });
  }, []);

  const reloadPortfolioData = useCallback(async () => {
    await loadLive(true);
  }, [loadLive]);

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
  const toastTimerRef = useRef<number | null>(null);

  useEffect(() => {
    writeCache('elieza_saved_projects', bookmarkedProjects);
  }, [bookmarkedProjects]);

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
    if (toastTimerRef.current) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToastMessage(null);
    }, 3000);
  }, []);

  const toggleBookmark = useCallback((projectId: string) => {
    if (!projectId) return;
    setBookmarkedProjects((prev) => {
      if (prev.includes(projectId)) {
        showToast('Project removed from saved dock');
        return prev.filter((id) => id !== projectId);
      }
      showToast('Project saved to your dock!');
      return [...prev, projectId];
    });
  }, [showToast]);

  const isBookmarked = useCallback(
    (projectId: string) => bookmarkedProjects.includes(projectId),
    [bookmarkedProjects]
  );

  const clearBookmarks = useCallback(() => {
    setBookmarkedProjects([]);
    showToast('Saved dock cleared');
  }, [showToast]);

  const sendContactMessage = useCallback(async (data: { name: string; email: string; subject: string; message: string }) => {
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
  }, [showToast]);

  const contextValue = useMemo<PortfolioContextType>(() => ({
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
  }), [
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
    searchQuery,
    bookmarkedProjects,
    toggleBookmark,
    isBookmarked,
    clearBookmarks,
    activeProject,
    activeArticle,
    isSearchOpen,
    isDockOpen,
    isContactOpen,
    isSpecialHighlightOpen,
    isResumeModalOpen,
    toastMessage,
    showToast,
    sendContactMessage,
    updateSettingsState,
    reloadPortfolioData,
  ]);

  return (
    <PortfolioContext.Provider value={contextValue}>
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
