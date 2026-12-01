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
  PortfolioBootstrapData,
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

const BOOTSTRAP_CACHE_KEY = 'elieza_portfolio_bootstrap_v1';
const DIRTY_FLAG_KEY = 'elieza_portfolio_dirty_at';
const CLIENT_SWR_FRESH_MS = 15_000;
const FOCUS_REFRESH_COOLDOWN_MS = 20_000;

interface BootstrapCacheRecord {
  timestamp: number;
  data: Partial<PortfolioBootstrapData>;
}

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

const readBootstrapCache = (): BootstrapCacheRecord | null => {
  try {
    const raw = localStorage.getItem(BOOTSTRAP_CACHE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === 'object' && parsed.data) {
        return parsed as BootstrapCacheRecord;
      }
    }
  } catch {
    // ignore corrupted cache
  }
  return null;
};

const writeCache = (key: string, value: unknown) => {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // ignore quota / private-mode errors
  }
};

const markCacheDirty = () => {
  try {
    localStorage.setItem(DIRTY_FLAG_KEY, String(Date.now()));
  } catch {
    // ignore
  }
};

const isCacheDirty = (): boolean => {
  try {
    const raw = localStorage.getItem(DIRTY_FLAG_KEY);
    if (!raw) return false;
    const dirtyAt = Number(raw);
    return Number.isFinite(dirtyAt) && Date.now() - dirtyAt < 30_000;
  } catch {
    return false;
  }
};

const clearCacheDirty = () => {
  try {
    localStorage.removeItem(DIRTY_FLAG_KEY);
  } catch {
    // ignore
  }
};

export const PortfolioProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const initialBootstrapRef = useRef<BootstrapCacheRecord | null>(readBootstrapCache());
  const hasWarmCache = Boolean(initialBootstrapRef.current?.data);

  const [isLoading, setIsLoading] = useState<boolean>(() => !hasWarmCache);

  const [settings, setSettings] = useState<PortfolioSettings>(() => {
    if (initialBootstrapRef.current?.data?.settings) {
      return { ...EMPTY_SETTINGS, ...initialBootstrapRef.current.data.settings };
    }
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

  const [projects, setProjectsState] = useState<Project[]>(() =>
    Array.isArray(initialBootstrapRef.current?.data?.projects)
      ? initialBootstrapRef.current!.data.projects!
      : readCachedArray<Project>('elieza_portfolio_projects')
  );
  const [skills, setSkillsState] = useState<Skill[]>(() =>
    Array.isArray(initialBootstrapRef.current?.data?.skills)
      ? initialBootstrapRef.current!.data.skills!
      : readCachedArray<Skill>('elieza_portfolio_skills')
  );
  const [experiences, setExperiencesState] = useState<Experience[]>(() =>
    Array.isArray(initialBootstrapRef.current?.data?.experience)
      ? initialBootstrapRef.current!.data.experience!
      : readCachedArray<Experience>('elieza_portfolio_experience')
  );
  const [educations, setEducationsState] = useState<Education[]>(() =>
    Array.isArray(initialBootstrapRef.current?.data?.education)
      ? initialBootstrapRef.current!.data.education!
      : readCachedArray<Education>('elieza_portfolio_education')
  );
  const [certifications, setCertificationsState] = useState<Certification[]>(() =>
    Array.isArray(initialBootstrapRef.current?.data?.certifications)
      ? initialBootstrapRef.current!.data.certifications!
      : readCachedArray<Certification>('elieza_portfolio_certifications')
  );
  const [services, setServicesState] = useState<Service[]>(() =>
    Array.isArray(initialBootstrapRef.current?.data?.services)
      ? initialBootstrapRef.current!.data.services!
      : readCachedArray<Service>('elieza_portfolio_services')
  );
  const [articles, setArticlesState] = useState<BlogArticle[]>(() =>
    Array.isArray(initialBootstrapRef.current?.data?.articles)
      ? initialBootstrapRef.current!.data.articles!
      : readCachedArray<BlogArticle>('elieza_portfolio_articles')
  );
  const [categories, setCategoriesState] = useState<PortfolioCategory[]>(() =>
    Array.isArray(initialBootstrapRef.current?.data?.categories)
      ? initialBootstrapRef.current!.data.categories!
      : readCachedArray<PortfolioCategory>('elieza_portfolio_categories')
  );

  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState<string>('');

  const inflightRef = useRef<Promise<void> | null>(null);
  const lastFetchedAtRef = useRef<number>(initialBootstrapRef.current?.timestamp || 0);

  const updateBootstrapField = useCallback((patch: Partial<PortfolioBootstrapData>) => {
    const existing = readBootstrapCache();
    writeCache(BOOTSTRAP_CACHE_KEY, {
      timestamp: existing?.timestamp || Date.now(),
      data: {
        ...(existing?.data || {}),
        ...patch,
      },
    });
  }, []);

  const setArticles = useCallback((updater: BlogArticle[] | ((prev: BlogArticle[]) => BlogArticle[])) => {
    setArticlesState((prev) => {
      const next = typeof updater === 'function' ? updater(prev) : updater;
      writeCache('elieza_portfolio_articles', next);
      updateBootstrapField({ articles: next });
      return next;
    });
  }, [updateBootstrapField]);

  const setProjects = useCallback((updater: Project[] | ((prev: Project[]) => Project[])) => {
    setProjectsState((prev) => {
      const next = typeof updater === 'function' ? updater(prev) : updater;
      writeCache('elieza_portfolio_projects', next);
      updateBootstrapField({ projects: next });
      return next;
    });
  }, [updateBootstrapField]);

  const setSkills = useCallback((updater: Skill[] | ((prev: Skill[]) => Skill[])) => {
    setSkillsState((prev) => {
      const next = typeof updater === 'function' ? updater(prev) : updater;
      writeCache('elieza_portfolio_skills', next);
      updateBootstrapField({ skills: next });
      return next;
    });
  }, [updateBootstrapField]);

  const setExperiences = useCallback((updater: Experience[] | ((prev: Experience[]) => Experience[])) => {
    setExperiencesState((prev) => {
      const next = typeof updater === 'function' ? updater(prev) : updater;
      writeCache('elieza_portfolio_experience', next);
      updateBootstrapField({ experience: next });
      return next;
    });
  }, [updateBootstrapField]);

  const setEducations = useCallback((updater: Education[] | ((prev: Education[]) => Education[])) => {
    setEducationsState((prev) => {
      const next = typeof updater === 'function' ? updater(prev) : updater;
      writeCache('elieza_portfolio_education', next);
      updateBootstrapField({ education: next });
      return next;
    });
  }, [updateBootstrapField]);

  const setCertifications = useCallback((updater: Certification[] | ((prev: Certification[]) => Certification[])) => {
    setCertificationsState((prev) => {
      const next = typeof updater === 'function' ? updater(prev) : updater;
      writeCache('elieza_portfolio_certifications', next);
      updateBootstrapField({ certifications: next });
      return next;
    });
  }, [updateBootstrapField]);

  const setServices = useCallback((updater: Service[] | ((prev: Service[]) => Service[])) => {
    setServicesState((prev) => {
      const next = typeof updater === 'function' ? updater(prev) : updater;
      writeCache('elieza_portfolio_services', next);
      updateBootstrapField({ services: next });
      return next;
    });
  }, [updateBootstrapField]);

  const setCategories = useCallback((next: PortfolioCategory[]) => {
    setCategoriesState(next);
    writeCache('elieza_portfolio_categories', next);
    updateBootstrapField({ categories: next });
  }, [updateBootstrapField]);

  const applySettingsPayload = useCallback((incoming: Partial<PortfolioSettings>) => {
    setSettings((prev) => {
      const merged = {
        ...EMPTY_SETTINGS,
        ...prev,
        ...incoming,
        profileImage: incoming.profileImage !== undefined ? incoming.profileImage : (prev?.profileImage || ''),
      };
      writeCache('elieza_portfolio_settings', merged);
      updateBootstrapField({ settings: merged });
      return merged;
    });
  }, [updateBootstrapField]);

  const loadLive = useCallback(async (force = false) => {
    if (inflightRef.current) {
      return inflightRef.current;
    }

    const dirty = isCacheDirty();
    if (!force && !dirty && lastFetchedAtRef.current > 0 && Date.now() - lastFetchedAtRef.current < FOCUS_REFRESH_COOLDOWN_MS) {
      return;
    }

    const bypassHttpCache = force || dirty;

    const run = (async () => {
      try {
        // Primary fast-path: single consolidated HTTP bootstrap request (with HTTP Cache + ETag + Server RAM Cache)
        const bootstrapRes = await fetchPortfolioBootstrap(bypassHttpCache).catch(() => null);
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

          const now = Date.now();
          lastFetchedAtRef.current = now;
          writeCache(BOOTSTRAP_CACHE_KEY, { timestamp: now, data: payload });
          clearCacheDirty();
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
    const cached = initialBootstrapRef.current;
    const isFresh = cached && Date.now() - cached.timestamp < CLIENT_SWR_FRESH_MS && !isCacheDirty();
    if (!isFresh) {
      // Stale-While-Revalidate: cached state renders immediately while background sync refreshes
      loadLive(isCacheDirty());
    }

    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === BOOTSTRAP_CACHE_KEY && e.newValue) {
        try {
          const parsed = JSON.parse(e.newValue) as BootstrapCacheRecord;
          if (parsed?.data) {
            if (Array.isArray(parsed.data.projects)) setProjectsState(parsed.data.projects);
            if (Array.isArray(parsed.data.skills)) setSkillsState(parsed.data.skills);
            if (Array.isArray(parsed.data.experience)) setExperiencesState(parsed.data.experience);
            if (Array.isArray(parsed.data.education)) setEducationsState(parsed.data.education);
            if (Array.isArray(parsed.data.certifications)) setCertificationsState(parsed.data.certifications);
            if (Array.isArray(parsed.data.services)) setServicesState(parsed.data.services);
            if (Array.isArray(parsed.data.articles)) setArticlesState(parsed.data.articles);
            if (Array.isArray(parsed.data.categories)) setCategoriesState(parsed.data.categories);
            if (parsed.data.settings) setSettings({ ...EMPTY_SETTINGS, ...parsed.data.settings });
          }
        } catch {}
        return;
      }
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
    markCacheDirty();
    setSettings((prev) => {
      const merged = { ...prev, ...newSettings };
      writeCache('elieza_portfolio_settings', merged);
      updateBootstrapField({ settings: merged });
      return merged;
    });
  }, [updateBootstrapField]);

  const reloadPortfolioData = useCallback(async () => {
    markCacheDirty();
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
