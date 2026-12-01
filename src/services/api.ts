import axios from 'axios';
import { 
  Project, 
  Skill, 
  Experience, 
  Education, 
  Certification, 
  Service, 
  Message, 
  PortfolioSettings,
  BlogArticle,
  PortfolioCategory
} from '../types';

// AUTHORITATIVE local backend URL (served by Express on port 3000):
const API_URL = '/api';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL 
    ? `${import.meta.env.VITE_API_URL.replace(/\/$/, '')}/api` 
    : API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add Authorization header token if logged in as admin
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('admin_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Resilient fallback: If live Render URL is unreachable or blocked by CORS, retry locally on /api
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    if (
      (!error.response || error.code === 'ERR_NETWORK') &&
      error.config &&
      !error.config.__isRetry &&
      error.config.baseURL !== '/api' &&
      typeof window !== 'undefined'
    ) {
      error.config.__isRetry = true;
      error.config.baseURL = '/api';
      return api(error.config);
    }
    return Promise.reject(error);
  }
);

// Consolidated Landing Page Bootstrap (single HTTP round-trip)
export interface PortfolioBootstrapData {
  settings: PortfolioSettings;
  projects: Project[];
  skills: Skill[];
  experience: Experience[];
  education: Education[];
  certifications: Certification[];
  services: Service[];
  articles: BlogArticle[];
  categories: PortfolioCategory[];
}

export const fetchPortfolioBootstrap = (bypassCache = false) =>
  api.get<{ success: boolean; cached?: boolean; data: PortfolioBootstrapData }>('/portfolio', {
    ...(bypassCache
      ? {
          params: { fresh: 1, _t: Date.now() },
          headers: { 'Cache-Control': 'no-cache' },
        }
      : {}),
  });

// Auth
export const loginAdmin = (data: { email: string; password: string }) => api.post('/auth/login', data);
export const verifyAdminToken = () => api.get('/auth/me');

// Projects
export const fetchProjects = (category?: string) => 
  api.get<{ success: boolean; count: number; data: Project[] }>(`/projects${category && category !== 'All' ? `?category=${encodeURIComponent(category)}` : ''}`);
export const fetchProjectById = (id: string) => api.get<{ success: boolean; data: Project }>(`/projects/${id}`);
export const createProject = (data: Partial<Project>) => api.post<{ success: boolean; data: Project; message: string }>('/projects', data);
export const updateProject = (id: string, data: Partial<Project>) => api.put<{ success: boolean; data: Project; message: string }>(`/projects/${id}`, data);
export const deleteProject = (id: string) => api.delete<{ success: boolean; message: string }>(`/projects/${id}`);

// Skills
export const fetchSkills = () => api.get<{ success: boolean; count: number; data: Skill[] }>('/skills');
export const createSkill = (data: Partial<Skill>) => api.post<{ success: boolean; data: Skill; message: string }>('/skills', data);
export const updateSkill = (id: string, data: Partial<Skill>) => api.put<{ success: boolean; data: Skill; message: string }>(`/skills/${id}`, data);
export const deleteSkill = (id: string) => api.delete<{ success: boolean; message: string }>(`/skills/${id}`);

// Experience
export const fetchExperience = () => api.get<{ success: boolean; count: number; data: Experience[] }>('/experience');
export const createExperience = (data: Partial<Experience>) => api.post<{ success: boolean; data: Experience; message: string }>('/experience', data);
export const updateExperience = (id: string, data: Partial<Experience>) => api.put<{ success: boolean; data: Experience; message: string }>(`/experience/${id}`, data);
export const deleteExperience = (id: string) => api.delete<{ success: boolean; message: string }>(`/experience/${id}`);

// Education
export const fetchEducation = () => api.get<{ success: boolean; count: number; data: Education[] }>('/education');
export const createEducation = (data: Partial<Education>) => api.post<{ success: boolean; data: Education; message: string }>('/education', data);
export const updateEducation = (id: string, data: Partial<Education>) => api.put<{ success: boolean; data: Education; message: string }>(`/education/${id}`, data);
export const deleteEducation = (id: string) => api.delete<{ success: boolean; message: string }>(`/education/${id}`);

// Certifications
export const fetchCertifications = () => api.get<{ success: boolean; count: number; data: Certification[] }>('/certifications');
export const createCertification = (data: Partial<Certification>) => api.post<{ success: boolean; data: Certification; message: string }>('/certifications', data);
export const updateCertification = (id: string, data: Partial<Certification>) => api.put<{ success: boolean; data: Certification; message: string }>(`/certifications/${id}`, data);
export const deleteCertification = (id: string) => api.delete<{ success: boolean; message: string }>(`/certifications/${id}`);

// Services
export const fetchServices = () => api.get<{ success: boolean; count: number; data: Service[] }>('/services');
export const createService = (data: Partial<Service>) => api.post<{ success: boolean; data: Service; message: string }>('/services', data);
export const updateService = (id: string, data: Partial<Service>) => api.put<{ success: boolean; data: Service; message: string }>(`/services/${id}`, data);
export const deleteService = (id: string) => api.delete<{ success: boolean; message: string }>(`/services/${id}`);

// Articles / Tech Journal
export const fetchArticles = () => api.get<{ success: boolean; count: number; data: BlogArticle[] }>('/articles');
export const createArticle = (data: Partial<BlogArticle>) => api.post<{ success: boolean; data: BlogArticle; message: string }>('/articles', data);
export const updateArticle = (id: string, data: Partial<BlogArticle>) => api.put<{ success: boolean; data: BlogArticle; message: string }>(`/articles/${id}`, data);
export const deleteArticle = (id: string) => api.delete<{ success: boolean; message: string }>(`/articles/${id}`);

// Categories
export const fetchCategories = () => api.get<{ success: boolean; count: number; data: PortfolioCategory[] }>('/categories');
export const createCategory = (data: Partial<PortfolioCategory>) => api.post<{ success: boolean; data: PortfolioCategory; message: string }>('/categories', data);
export const updateCategory = (id: string, data: Partial<PortfolioCategory>) => api.put<{ success: boolean; data: PortfolioCategory; message: string }>(`/categories/${id}`, data);
export const deleteCategory = (id: string) => api.delete<{ success: boolean; message: string }>(`/categories/${id}`);

// Messages
export const sendMessage = (data: { name: string; email: string; subject: string; message: string }) => api.post<{ success: boolean; message: string }>('/messages', data);
export const fetchMessages = () => api.get<{ success: boolean; count: number; data: Message[] }>('/messages');
export const toggleMessageRead = (id: string, isRead: boolean) => api.put<{ success: boolean; data: Message }>(`/messages/${id}/read`, { isRead });
export const deleteMessage = (id: string) => api.delete<{ success: boolean; message: string }>(`/messages/${id}`);

// Settings & Seeding
export const fetchSettings = () => api.get<{ success: boolean; data: PortfolioSettings }>('/settings');
export const updateSettings = (data: Partial<PortfolioSettings>) => api.put<{ success: boolean; data: PortfolioSettings; message: string }>('/settings', data);
export const seedDatabase = () => api.post<{ success: boolean; message: string; counts?: any }>('/settings/seed');

// System Optimization & Diagnostics
export interface SystemHealthData {
  success: boolean;
  status: string;
  timestamp: string;
  uptimeSeconds: number;
  uptimeFormatted: string;
  runtime: {
    nodeVersion: string;
    platform: string;
    arch: string;
    pid: number;
    environment: string;
  };
  memory: {
    rssMB: number;
    heapTotalMB: number;
    heapUsedMB: number;
    externalMB: number;
    heapUtilizationPercent: number;
  };
  storage: {
    engine: string;
    connected: boolean;
    collectionsCount: number;
    totalRecords: number;
    counts: Record<string, number>;
  };
  optimizations: {
    gzipCompression: boolean;
    httpCaching: boolean;
    codeSplitting: boolean;
    keepAliveOptimized: boolean;
    lazyLoading: boolean;
  };
}

export const fetchSystemHealth = () => api.get<SystemHealthData>('/system/health');
export const pingSystem = () => api.get<{ pong: boolean; timestamp: number }>('/system/ping');
export const runSystemOptimization = () => api.post<{
  success: boolean;
  message: string;
  durationMs: number;
  reclaimedHeapMB: number;
  memoryAfter: {
    rssMB: number;
    heapTotalMB: number;
    heapUsedMB: number;
    heapUtilizationPercent: number;
  };
  tasksPerformed: string[];
}>('/system/optimize');
export const warmupSystem = () => api.post<{
  success: boolean;
  message: string;
  durationMs: number;
  warmedCollections: string[];
}>('/system/warmup');

export default api;


