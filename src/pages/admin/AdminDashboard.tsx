import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { CheckCircle2, AlertCircle, RefreshCw, X, Trash2 } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { usePortfolio } from '../../context/PortfolioContext';
import { processGalleryImage } from '../../utils/imageUtils';
import { SEO } from '../../components/SEO';
import { 
  fetchProjects, createProject, updateProject, deleteProject,
  fetchSkills, createSkill, updateSkill, deleteSkill,
  fetchExperience, createExperience, updateExperience, deleteExperience,
  fetchEducation, createEducation, updateEducation, deleteEducation,
  fetchCertifications, createCertification, updateCertification, deleteCertification,
  fetchServices, createService, updateService, deleteService,
  fetchArticles, createArticle, updateArticle, deleteArticle,
  fetchMessages, toggleMessageRead, deleteMessage,
  fetchSettings, updateSettings, seedDatabase
} from '../../services/api';
import { 
  Project, Skill, Experience, Education, Certification, 
  Service, Message, PortfolioSettings, BlogArticle 
} from '../../types';

// Admin Subcomponents
import { AdminSidebar } from './components/AdminSidebar';
import { AdminHeader } from './components/AdminHeader';
import { OverviewTab } from './components/OverviewTab';
import { ProjectsTab } from './components/ProjectsTab';
import { ArticlesTab } from './components/ArticlesTab';
import { SkillsTab } from './components/SkillsTab';
import { ExperienceTab } from './components/ExperienceTab';
import { EducationTab } from './components/EducationTab';
import { CertificationsTab } from './components/CertificationsTab';
import { ServicesTab } from './components/ServicesTab';
import { MessagesTab } from './components/MessagesTab';
import { SettingsTab } from './components/SettingsTab';
import { SystemOptimizationTab } from './components/SystemOptimizationTab';
import { AdminModals } from './components/AdminModals';

export const AdminDashboard: React.FC = () => {
  const { logout } = useAuth();
  const { 
    updateSettingsState,
    setProjects: setContextProjects,
    setArticles: setContextArticles,
    setSkills: setContextSkills,
    setExperiences: setContextExperiences,
    setEducations: setContextEducations,
    setCertifications: setContextCertifications,
    setServices: setContextServices,
    reloadPortfolioData
  } = usePortfolio();
  const navigate = useNavigate();

  // Navigation State
  const [activeTab, setActiveTab] = useState<string>('dashboard');
  const [mobileMenuOpen, setMobileMenuOpen] = useState<boolean>(false);

  // Datasets
  const [projects, setProjects] = useState<Project[]>([]);
  const [articles, setArticles] = useState<BlogArticle[]>([]);
  const [skills, setSkills] = useState<Skill[]>([]);
  const [experience, setExperience] = useState<Experience[]>([]);
  const [education, setEducation] = useState<Education[]>([]);
  const [certifications, setCertifications] = useState<Certification[]>([]);
  const [services, setServices] = useState<Service[]>([]);
  const [messages, setMessages] = useState<Message[]>([]);
  const [settings, setSettings] = useState<PortfolioSettings | null>(null);

  const [loading, setLoading] = useState<boolean>(true);
  const [statusMsg, setStatusMsg] = useState<string>('');
  const [statusType, setStatusType] = useState<'success' | 'error'>('success');

  // Gallery and Image Upload States
  const profileImageInputRef = useRef<HTMLInputElement>(null);
  const projectImageInputRef = useRef<HTMLInputElement>(null);
  const certImageInputRef = useRef<HTMLInputElement>(null);
  const serviceImageInputRef = useRef<HTMLInputElement>(null);
  const articleImageInputRef = useRef<HTMLInputElement>(null);
  const [imageMeta, setImageMeta] = useState<{ sizeKb?: number; width?: number; height?: number; name?: string } | null>(null);
  const [isProcessingImage, setIsProcessingImage] = useState<boolean>(false);

  // Modal / Form state
  const [modalType, setModalType] = useState<string | null>(null);
  const [editingItem, setEditingItem] = useState<any>(null);
  const [isNew, setIsNew] = useState<boolean>(false);
  const [tempTechInput, setTempTechInput] = useState<string>('');
  const [tempDescInput, setTempDescInput] = useState<string>('');
  const [tempFeatureInput, setTempFeatureInput] = useState<string>('');

  const [isSeeding, setIsSeeding] = useState<boolean>(false);
  const [confirmDialog, setConfirmDialog] = useState<{
    title: string;
    message: string;
    confirmLabel?: string;
    onConfirm: () => Promise<void>;
  } | null>(null);
  const [isConfirming, setIsConfirming] = useState<boolean>(false);

  useEffect(() => {
    loadAllData();
  }, []);

  const loadAllData = async () => {
    setLoading(true);
    try {
      const [pRes, sRes, eRes, edRes, cRes, servRes, artRes, mRes, setRes] = await Promise.all([
        fetchProjects().catch(() => null),
        fetchSkills().catch(() => null),
        fetchExperience().catch(() => null),
        fetchEducation().catch(() => null),
        fetchCertifications().catch(() => null),
        fetchServices().catch(() => null),
        fetchArticles().catch(() => null),
        fetchMessages().catch(() => null),
        fetchSettings().catch(() => null),
      ]);

      let hadFailure = false;

      if (pRes?.data?.success && Array.isArray(pRes.data.data)) {
        setProjects(pRes.data.data);
        setContextProjects(pRes.data.data);
      } else hadFailure = true;

      if (sRes?.data?.success && Array.isArray(sRes.data.data)) {
        setSkills(sRes.data.data);
        setContextSkills(sRes.data.data);
      } else hadFailure = true;

      if (eRes?.data?.success && Array.isArray(eRes.data.data)) {
        setExperience(eRes.data.data);
        setContextExperiences(eRes.data.data);
      } else hadFailure = true;

      if (edRes?.data?.success && Array.isArray(edRes.data.data)) {
        setEducation(edRes.data.data);
        setContextEducations(edRes.data.data);
      } else hadFailure = true;

      if (cRes?.data?.success && Array.isArray(cRes.data.data)) {
        setCertifications(cRes.data.data);
        setContextCertifications(cRes.data.data);
      } else hadFailure = true;

      if (servRes?.data?.success && Array.isArray(servRes.data.data)) {
        setServices(servRes.data.data);
        setContextServices(servRes.data.data);
      } else hadFailure = true;

      if (artRes?.data?.success && Array.isArray(artRes.data.data)) {
        setArticles(artRes.data.data);
        setContextArticles(artRes.data.data);
      } else hadFailure = true;

      if (mRes?.data?.success && Array.isArray(mRes.data.data)) {
        setMessages(mRes.data.data);
      }

      if (setRes?.data?.success && setRes?.data?.data) {
        setSettings(setRes.data.data);
        updateSettingsState(setRes.data.data);
      } else {
        hadFailure = true;
      }

      if (hadFailure) {
        notify('Some datasets could not be retrieved from the server.', 'error');
      }
    } catch (err) {
      console.error('Error loading admin datasets:', err);
      notify('Error loading dashboard records from server.', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleSeedDatabase = async () => {
    try {
      setIsSeeding(true);
      notify('Populating database with full portfolio dataset...');
      const res = await seedDatabase();
      if (res.data.success) {
        const counts = res.data.counts;
        const countInfo = counts
          ? ` (${counts.projects} projects, ${counts.skills} skills, ${counts.experience} experiences)`
          : '';
        notify(`Database successfully synchronized!${countInfo}`);
        await reloadPortfolioData();
        await loadAllData();
      } else {
        notify(res.data.message || 'Failed to sync database', 'error');
      }
    } catch (err: any) {
      notify(err.response?.data?.message || err.message || 'Error seeding database', 'error');
    } finally {
      setIsSeeding(false);
    }
  };

  const notify = (msg: string, type: 'success' | 'error' = 'success') => {
    setStatusMsg(msg);
    setStatusType(type);
    setTimeout(() => setStatusMsg(''), 4000);
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const unreadMessagesCount = messages.filter((m) => !(m.isRead ?? m.read)).length;

  // --- PROJECT HANDLERS ---
  const handleOpenNewProject = () => {
    setIsNew(true);
    setEditingItem({
      title: '',
      description: '',
      category: 'Web Development',
      technologies: [],
      image: '',
      githubUrl: '',
      featured: false,
      problemStatement: '',
      solution: ''
    });
    setTempTechInput('');
    setModalType('project');
  };

  const handleEditProject = (p: Project) => {
    setIsNew(false);
    setEditingItem({ ...p, technologies: Array.isArray(p.technologies) ? [...p.technologies] : [] });
    setTempTechInput('');
    setModalType('project');
  };

  const handleSaveProject = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (isNew) {
        const res = await createProject(editingItem);
        if (!res.data?.success || !res.data?.data) {
          throw new Error(res.data?.message || 'Failed to publish project');
        }
        const updated = [res.data.data, ...projects];
        setProjects(updated);
        setContextProjects(updated);
        notify('Project published to database successfully!');
      } else {
        const id = editingItem._id || editingItem.id;
        const res = await updateProject(id, editingItem);
        if (!res.data?.success || !res.data?.data) {
          throw new Error(res.data?.message || 'Failed to update project');
        }
        const updated = projects.map((p) => (p._id === id || p.id === id ? res.data.data : p));
        setProjects(updated);
        setContextProjects(updated);
        notify('Project updated in database successfully!');
      }
      setModalType(null);
      setEditingItem(null);
    } catch (err: any) {
      notify(err.response?.data?.message || err.message || 'Error saving project', 'error');
    }
  };

  const handleDeleteProject = (id: string, title: string) => {
    setConfirmDialog({
      title: 'Delete Project',
      message: `Are you sure you want to permanently remove "${title}"?`,
      confirmLabel: 'Delete Project',
      onConfirm: async () => {
        try {
          await deleteProject(id);
          const updated = projects.filter((p) => p._id !== id && p.id !== id);
          setProjects(updated);
          setContextProjects(updated);
          notify('Project removed.');
        } catch {
          notify('Error deleting project', 'error');
        }
      },
    });
  };

  // --- SKILL HANDLERS ---
  const handleOpenNewSkill = () => {
    setIsNew(true);
    setEditingItem({
      name: '',
      category: 'Frontend',
      proficiency: 85,
      icon: 'Code'
    });
    setModalType('skill');
  };

  const handleEditSkill = (s: Skill) => {
    setIsNew(false);
    setEditingItem({ ...s });
    setModalType('skill');
  };

  const handleSaveSkill = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (isNew) {
        const res = await createSkill(editingItem);
        if (!res.data?.success || !res.data?.data) {
          throw new Error(res.data?.message || 'Failed to add skill');
        }
        const updated = [...skills, res.data.data];
        setSkills(updated);
        setContextSkills(updated);
        notify('Skill saved to database!');
      } else {
        const id = editingItem._id || editingItem.id;
        const res = await updateSkill(id, editingItem);
        if (!res.data?.success || !res.data?.data) {
          throw new Error(res.data?.message || 'Failed to update skill');
        }
        const updated = skills.map((s) => (s._id === id || s.id === id ? res.data.data : s));
        setSkills(updated);
        setContextSkills(updated);
        notify('Skill updated in database!');
      }
      setModalType(null);
      setEditingItem(null);
    } catch (err: any) {
      notify(err.response?.data?.message || err.message || 'Error saving skill', 'error');
    }
  };

  const handleDeleteSkill = (id: string) => {
    setConfirmDialog({
      title: 'Delete Skill',
      message: 'Are you sure you want to remove this technical skill?',
      confirmLabel: 'Delete Skill',
      onConfirm: async () => {
        try {
          await deleteSkill(id);
          const updated = skills.filter((s) => s._id !== id && s.id !== id);
          setSkills(updated);
          setContextSkills(updated);
          notify('Skill deleted.');
        } catch {
          notify('Error deleting skill', 'error');
        }
      },
    });
  };

  // --- EXPERIENCE HANDLERS ---
  const handleOpenNewExperience = () => {
    setIsNew(true);
    setEditingItem({
      title: '',
      company: '',
      location: '',
      startDate: '',
      endDate: '',
      current: false,
      description: [],
      technologies: []
    });
    setTempTechInput('');
    setTempDescInput('');
    setModalType('experience');
  };

  const handleEditExperience = (exp: Experience) => {
    setIsNew(false);
    setEditingItem({
      ...exp,
      description: Array.isArray(exp.description) ? [...exp.description] : [],
      technologies: Array.isArray(exp.technologies) ? [...exp.technologies] : []
    });
    setTempTechInput('');
    setTempDescInput('');
    setModalType('experience');
  };

  const handleSaveExperience = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const payload = {
        ...editingItem,
        description: Array.isArray(editingItem.description) 
          ? editingItem.description.filter((d: string) => d.trim().length > 0)
          : [editingItem.description || '']
      };

      if (isNew) {
        const res = await createExperience(payload);
        if (!res.data?.success || !res.data?.data) {
          throw new Error(res.data?.message || 'Failed to add experience');
        }
        const updated = [res.data.data, ...experience];
        setExperience(updated);
        setContextExperiences(updated);
        notify('Work experience saved to database!');
      } else {
        const id = editingItem._id || editingItem.id;
        const res = await updateExperience(id, payload);
        if (!res.data?.success || !res.data?.data) {
          throw new Error(res.data?.message || 'Failed to update experience');
        }
        const updated = experience.map((exp) => (exp._id === id || exp.id === id ? res.data.data : exp));
        setExperience(updated);
        setContextExperiences(updated);
        notify('Experience updated in database!');
      }
      setModalType(null);
      setEditingItem(null);
    } catch (err: any) {
      notify(err.response?.data?.message || err.message || 'Error saving experience', 'error');
    }
  };

  const handleDeleteExperience = (id: string) => {
    setConfirmDialog({
      title: 'Delete Experience Record',
      message: 'Are you sure you want to delete this work experience record?',
      confirmLabel: 'Delete Record',
      onConfirm: async () => {
        try {
          await deleteExperience(id);
          const updated = experience.filter((e) => e._id !== id && e.id !== id);
          setExperience(updated);
          setContextExperiences(updated);
          notify('Experience deleted.');
        } catch {
          notify('Error deleting experience', 'error');
        }
      },
    });
  };

  // --- EDUCATION HANDLERS ---
  const handleOpenNewEducation = () => {
    setIsNew(true);
    setEditingItem({
      degree: '',
      institution: '',
      fieldOfStudy: '',
      startDate: '',
      endDate: '',
      grade: '',
      activities: ''
    });
    setModalType('education');
  };

  const handleEditEducation = (edu: Education) => {
    setIsNew(false);
    setEditingItem({ ...edu });
    setModalType('education');
  };

  const handleSaveEducation = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (isNew) {
        const res = await createEducation(editingItem);
        if (!res.data?.success || !res.data?.data) {
          throw new Error(res.data?.message || 'Failed to add education');
        }
        const updated = [...education, res.data.data];
        setEducation(updated);
        setContextEducations(updated);
        notify('Education record saved to database!');
      } else {
        const id = editingItem._id || editingItem.id;
        const res = await updateEducation(id, editingItem);
        if (!res.data?.success || !res.data?.data) {
          throw new Error(res.data?.message || 'Failed to update education');
        }
        const updated = education.map((edu) => (edu._id === id || edu.id === id ? res.data.data : edu));
        setEducation(updated);
        setContextEducations(updated);
        notify('Education record updated in database!');
      }
      setModalType(null);
      setEditingItem(null);
    } catch (err: any) {
      notify(err.response?.data?.message || err.message || 'Error saving education', 'error');
    }
  };

  const handleDeleteEducation = (id: string) => {
    setConfirmDialog({
      title: 'Delete Education Entry',
      message: 'Are you sure you want to delete this education entry?',
      confirmLabel: 'Delete Entry',
      onConfirm: async () => {
        try {
          await deleteEducation(id);
          const updated = education.filter((e) => e._id !== id && e.id !== id);
          setEducation(updated);
          setContextEducations(updated);
          notify('Education record deleted.');
        } catch {
          notify('Error deleting education', 'error');
        }
      },
    });
  };

  // --- CERTIFICATION HANDLERS ---
  const handleOpenNewCertification = () => {
    setIsNew(true);
    setEditingItem({
      name: '',
      issuer: 'Cisco',
      issueDate: '2024',
      expirationDate: '2027',
      credentialUrl: '',
      image: ''
    });
    setModalType('certification');
  };

  const handleEditCertification = (c: Certification) => {
    setIsNew(false);
    setEditingItem({ ...c });
    setModalType('certification');
  };

  const handleSaveCertification = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (isNew) {
        const res = await createCertification(editingItem);
        if (!res.data?.success || !res.data?.data) {
          throw new Error(res.data?.message || 'Failed to add certification');
        }
        const updated = [...certifications, res.data.data];
        setCertifications(updated);
        setContextCertifications(updated);
        notify('Certification saved to database!');
      } else {
        const id = editingItem._id || editingItem.id;
        const res = await updateCertification(id, editingItem);
        if (!res.data?.success || !res.data?.data) {
          throw new Error(res.data?.message || 'Failed to update certification');
        }
        const updated = certifications.map((c) => (c._id === id || c.id === id ? res.data.data : c));
        setCertifications(updated);
        setContextCertifications(updated);
        notify('Certification updated in database!');
      }
      setModalType(null);
      setEditingItem(null);
    } catch (err: any) {
      notify(err.response?.data?.message || err.message || 'Error saving certification', 'error');
    }
  };

  const handleDeleteCertification = (id: string) => {
    setConfirmDialog({
      title: 'Delete Certification',
      message: 'Are you sure you want to remove this certification?',
      confirmLabel: 'Delete Certification',
      onConfirm: async () => {
        try {
          await deleteCertification(id);
          const updated = certifications.filter((c) => c._id !== id && c.id !== id);
          setCertifications(updated);
          setContextCertifications(updated);
          notify('Certification deleted.');
        } catch {
          notify('Error deleting certification', 'error');
        }
      },
    });
  };

  // --- SERVICE HANDLERS ---
  const handleOpenNewService = () => {
    setIsNew(true);
    setEditingItem({
      title: '',
      description: '',
      icon: 'Layers',
      features: ['Technical architecture design', 'Full-cycle implementation']
    });
    setTempFeatureInput('');
    setModalType('service');
  };

  const handleEditService = (s: Service) => {
    setIsNew(false);
    setEditingItem({ ...s, features: Array.isArray(s.features) ? [...s.features] : [] });
    setTempFeatureInput('');
    setModalType('service');
  };

  const handleSaveService = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (isNew) {
        const res = await createService(editingItem);
        if (!res.data?.success || !res.data?.data) {
          throw new Error(res.data?.message || 'Failed to add service');
        }
        const updated = [...services, res.data.data];
        setServices(updated);
        setContextServices(updated);
        notify('Service saved to database!');
      } else {
        const id = editingItem._id || editingItem.id;
        const res = await updateService(id, editingItem);
        if (!res.data?.success || !res.data?.data) {
          throw new Error(res.data?.message || 'Failed to update service');
        }
        const updated = services.map((s) => (s._id === id || s.id === id ? res.data.data : s));
        setServices(updated);
        setContextServices(updated);
        notify('Service updated in database!');
      }
      setModalType(null);
      setEditingItem(null);
    } catch (err: any) {
      notify(err.response?.data?.message || err.message || 'Error saving service', 'error');
    }
  };

  const handleDeleteService = (id: string) => {
    setConfirmDialog({
      title: 'Delete Service Offering',
      message: 'Are you sure you want to remove this service offering?',
      confirmLabel: 'Delete Service',
      onConfirm: async () => {
        try {
          await deleteService(id);
          const updated = services.filter((s) => s._id !== id && s.id !== id);
          setServices(updated);
          setContextServices(updated);
          notify('Service removed.');
        } catch {
          notify('Error deleting service', 'error');
        }
      },
    });
  };

  // --- ARTICLE / TECH JOURNAL HANDLERS ---
  const handleOpenNewArticle = () => {
    setIsNew(true);
    setEditingItem({
      title: '',
      category: '',
      date: new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' }),
      readTime: '',
      author: settings?.fullName || '',
      image: '',
      excerpt: '',
      content: '',
    });
    setModalType('article');
  };

  const handleEditArticle = (article: BlogArticle) => {
    setIsNew(false);
    setEditingItem({ ...article });
    setModalType('article');
  };

  const handleSaveArticle = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingItem) return;
    try {
      const id = editingItem.id || editingItem._id;
      if (isNew) {
        const res = await createArticle(editingItem);
        if (!res.data?.success || !res.data?.data) {
          throw new Error(res.data?.message || 'Failed to publish article');
        }
        const updated = [res.data.data, ...articles];
        setArticles(updated);
        setContextArticles(updated);
        notify('Technical article published successfully!');
      } else {
        const res = await updateArticle(id, editingItem);
        if (!res.data?.success || !res.data?.data) {
          throw new Error(res.data?.message || 'Failed to update article');
        }
        const updated = articles.map((a) => (a.id === id || (a as any)._id === id ? res.data.data : a));
        setArticles(updated);
        setContextArticles(updated);
        notify('Technical article details & image updated successfully!');
      }
      setModalType(null);
      setEditingItem(null);
    } catch (err: any) {
      notify(err.response?.data?.message || err.message || 'Failed to save article', 'error');
    }
  };

  const handleDeleteArticle = (id: string, title: string) => {
    setConfirmDialog({
      title: 'Delete Article',
      message: `Are you sure you want to permanently remove "${title}"?`,
      confirmLabel: 'Delete Article',
      onConfirm: async () => {
        try {
          const res = await deleteArticle(id);
          if (!res.data?.success) {
            throw new Error(res.data?.message || 'Failed to delete article');
          }
          const updated = articles.filter((a) => a.id !== id && (a as any)._id !== id);
          setArticles(updated);
          setContextArticles(updated);
          notify('Article removed successfully.');
        } catch (err: any) {
          notify(err.response?.data?.message || err.message || 'Failed to delete article', 'error');
        }
      },
    });
  };

  // --- MESSAGE HANDLERS ---
  const handleToggleMessageRead = async (id: string, currentRead: boolean) => {
    try {
      const res = await toggleMessageRead(id, !currentRead);
      if (res.data.success) {
        const serverMsg = res.data.data;
        const nextRead = serverMsg ? Boolean(serverMsg.isRead ?? serverMsg.read ?? !currentRead) : !currentRead;
        setMessages(messages.map((m) => (m._id === id || m.id === id ? { ...m, ...(serverMsg || {}), isRead: nextRead, read: nextRead } : m)));
        notify(nextRead ? 'Message marked as read' : 'Message marked as unread');
      }
    } catch {
      notify('Failed to update message status', 'error');
    }
  };

  const handleDeleteMessage = (id: string) => {
    setConfirmDialog({
      title: 'Delete Message',
      message: 'Are you sure you want to permanently delete this client inquiry?',
      confirmLabel: 'Delete Message',
      onConfirm: async () => {
        try {
          await deleteMessage(id);
          setMessages(messages.filter((m) => m._id !== id && m.id !== id));
          notify('Message deleted.');
        } catch {
          notify('Failed to delete message', 'error');
        }
      },
    });
  };

  // --- SETTINGS & IMAGE HANDLERS ---
  const handleProfileImageFile = async (file: File) => {
    if (!file) return;
    try {
      setIsProcessingImage(true);
      const result = await processGalleryImage(file, 1000, 0.85);
      
      const newSettings = {
        ...(settings || {}),
        profileImage: result.dataUrl
      };

      setImageMeta({
        name: file.name,
        sizeKb: result.sizeKb,
        width: result.width,
        height: result.height
      });

      const { _id, id, __v, createdAt, updatedAt, ...cleanUpdate } = newSettings as any;
      const res = await updateSettings(cleanUpdate);
      if (res.data?.success && res.data?.data) {
        setSettings(res.data.data);
        updateSettingsState(res.data.data);
        await reloadPortfolioData();
        notify('Profile photo saved and published to public site!');
      } else {
        throw new Error(res.data?.message || 'Failed to persist profile photo');
      }
    } catch (err: any) {
      notify(err.response?.data?.message || err.message || 'Failed to save profile photo to database', 'error');
    } finally {
      setIsProcessingImage(false);
    }
  };

  const handleResetOriginalPhoto = async () => {
    if (!settings) return;
    try {
      const { _id, id, __v, createdAt, updatedAt, ...cleanUpdate } = {
        ...settings,
        profileImage: ''
      } as any;
      const res = await updateSettings(cleanUpdate);
      if (res.data?.success && res.data?.data) {
        setSettings(res.data.data);
        updateSettingsState(res.data.data);
        setImageMeta(null);
        notify('Reset to monogram crest avatar in database.');
      } else {
        throw new Error(res.data?.message || 'Failed to reset avatar');
      }
    } catch (err: any) {
      notify(err.response?.data?.message || err.message || 'Failed to update avatar in database', 'error');
    }
  };

  const handleRemoveProfileImage = async () => {
    if (!settings) return;
    try {
      const { _id, id, __v, createdAt, updatedAt, ...cleanUpdate } = {
        ...settings,
        profileImage: ''
      } as any;
      const res = await updateSettings(cleanUpdate);
      if (res.data?.success && res.data?.data) {
        setSettings(res.data.data);
        updateSettingsState(res.data.data);
        setImageMeta(null);
        notify('Profile photo removed from database.');
      } else {
        throw new Error(res.data?.message || 'Failed to remove profile photo');
      }
    } catch (err: any) {
      notify(err.response?.data?.message || err.message || 'Failed to remove photo from database', 'error');
    }
  };

  const handleProjectImageFile = async (file: File) => {
    if (!file || !editingItem) return;
    try {
      setIsProcessingImage(true);
      const result = await processGalleryImage(file, 1000, 0.85);
      setEditingItem({
        ...editingItem,
        image: result.dataUrl
      });
      notify(`Project screenshot "${file.name}" loaded (${result.sizeKb} KB)!`);
    } catch (err: any) {
      notify(err.message || 'Failed to process image', 'error');
    } finally {
      setIsProcessingImage(false);
    }
  };

  const handleCertImageFile = async (file: File) => {
    if (!file || !editingItem) return;
    try {
      setIsProcessingImage(true);
      const result = await processGalleryImage(file, 800, 0.88);
      setEditingItem({
        ...editingItem,
        image: result.dataUrl
      });
      notify(`Credential image "${file.name}" loaded (${result.sizeKb} KB)!`);
    } catch (err: any) {
      notify(err.message || 'Failed to process image', 'error');
    } finally {
      setIsProcessingImage(false);
    }
  };

  const handleServiceImageFile = async (file: File) => {
    if (!file || !editingItem) return;
    try {
      setIsProcessingImage(true);
      const result = await processGalleryImage(file, 1000, 0.85);
      setEditingItem({
        ...editingItem,
        image: result.dataUrl
      });
      notify(`Service diagram / visual "${file.name}" loaded (${result.sizeKb} KB)!`);
    } catch (err: any) {
      notify(err.message || 'Failed to process image', 'error');
    } finally {
      setIsProcessingImage(false);
    }
  };

  const handleArticleImageFile = async (file: File) => {
    if (!file || !editingItem) return;
    try {
      setIsProcessingImage(true);
      const result = await processGalleryImage(file, 1200, 0.85);
      setEditingItem({
        ...editingItem,
        image: result.dataUrl
      });
      notify(`Article cover image "${file.name}" loaded (${result.sizeKb} KB)!`);
    } catch (err: any) {
      notify(err.message || 'Failed to process image', 'error');
    } finally {
      setIsProcessingImage(false);
    }
  };

  const handleSaveSettings = async () => {
    if (!settings) return;
    try {
      const { _id, id, __v, createdAt, updatedAt, ...cleanUpdate } = settings as any;
      const res = await updateSettings(cleanUpdate);
      if (res.data?.success && res.data?.data) {
        setSettings(res.data.data);
        updateSettingsState(res.data.data);
        await reloadPortfolioData();
        notify('Portfolio profile and settings saved to database!');
      } else {
        notify(res.data?.message || 'Failed to save settings', 'error');
      }
    } catch (err: any) {
      notify(err.response?.data?.message || err.message || 'Failed to save settings', 'error');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#FAF8F9] flex">
        <aside className="hidden lg:flex w-[264px] bg-white border-r border-[#EFE9EB] p-5 flex-col space-y-4">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-xl bg-[#F4ECEE] animate-pulse" />
            <div className="space-y-1.5 flex-1">
              <div className="h-3.5 w-20 bg-[#F4ECEE] rounded animate-pulse" />
              <div className="h-2.5 w-24 bg-[#FAF3F5] rounded animate-pulse" />
            </div>
          </div>
          <div className="space-y-2 pt-4">
            {[1, 2, 3, 4, 5, 6].map((n) => (
              <div key={n} className="h-9 rounded-xl bg-[#FAF8F9] animate-pulse" />
            ))}
          </div>
        </aside>
        <div className="flex-1 flex flex-col">
          <div className="h-16 bg-white border-b border-[#EFE9EB] px-6 flex items-center justify-between">
            <div className="h-5 w-40 bg-[#F4ECEE] rounded animate-pulse" />
            <div className="h-8 w-24 bg-[#FAF3F5] rounded-full animate-pulse" />
          </div>
          <div className="p-6 sm:p-8 max-w-7xl w-full mx-auto space-y-6">
            <div className="h-32 rounded-2xl bg-[#761A30]/15 animate-pulse" />
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {[1, 2, 3, 4].map((n) => (
                <div key={n} className="h-28 rounded-2xl bg-white border border-[#EAE3E5] animate-pulse" />
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#FAF8F9] text-[#18181B] flex">
      <SEO 
        title="Admin Console | Elieza Mwakyoma" 
        description="Executive administration console for managing portfolio projects, credentials, and client inquiries."
        noIndex={true}
        canonicalPath="/admin"
      />

      {/* Floating Status Notification Toast */}
      {statusMsg && (
        <div role="status" aria-live="polite" className="fixed bottom-6 right-6 z-50 animate-toast-in">
          <div className={`px-4 py-3 rounded-2xl shadow-xl flex items-center space-x-3 text-xs font-semibold border ${
            statusType === 'success'
              ? 'bg-[#18181B] text-white border-white/10'
              : 'bg-rose-950 text-white border-rose-900'
          }`}>
            {statusType === 'success' ? (
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
            ) : (
              <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
            )}
            <span>{statusMsg}</span>
            <button type="button" onClick={() => setStatusMsg('')} className="text-white/60 hover:text-white ml-1 cursor-pointer" aria-label="Dismiss notification">
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}

      {/* Left Sidebar (Desktop Fixed Sticky) */}
      <aside className="hidden lg:flex w-[264px] shrink-0 flex-col bg-white border-r border-[#EFE9EB] h-screen sticky top-0 z-30">
        <AdminSidebar
          activeTab={activeTab}
          setActiveTab={setActiveTab}
          projectsCount={projects.length}
          articlesCount={articles.length}
          skillsCount={skills.length}
          experienceCount={experience.length}
          educationCount={education.length}
          certificationsCount={certifications.length}
          servicesCount={services.length}
          messagesCount={messages.length}
          unreadMessagesCount={unreadMessagesCount}
          settings={settings}
          isSeeding={isSeeding}
          onSeedDatabase={handleSeedDatabase}
          onLogout={handleLogout}
        />
      </aside>

      {/* Mobile Drawer (When Open) */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            onClick={() => setMobileMenuOpen(false)}
            className="fixed inset-0 bg-black/50 backdrop-blur-xs"
          />
          <div className="relative w-[272px] max-w-[82vw] h-full bg-white z-10 shadow-2xl">
            <AdminSidebar
              activeTab={activeTab}
              setActiveTab={setActiveTab}
              closeMobileMenu={() => setMobileMenuOpen(false)}
              projectsCount={projects.length}
              articlesCount={articles.length}
              skillsCount={skills.length}
              experienceCount={experience.length}
              educationCount={education.length}
              certificationsCount={certifications.length}
              servicesCount={services.length}
              messagesCount={messages.length}
              unreadMessagesCount={unreadMessagesCount}
              settings={settings}
              isSeeding={isSeeding}
              onSeedDatabase={handleSeedDatabase}
              onLogout={handleLogout}
            />
          </div>
        </div>
      )}

      {/* Main Right Content Pane */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Sticky Header with breadcrumbs and actions */}
        <AdminHeader
          activeTab={activeTab}
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
          unreadMessagesCount={unreadMessagesCount}
          onSelectTab={setActiveTab}
          onOpenNewProject={handleOpenNewProject}
          isSeeding={isSeeding}
          onSeedDatabase={handleSeedDatabase}
          settings={settings}
        />

        {/* Main Content Area */}
        <main className="flex-1 p-4 sm:p-8 max-w-7xl w-full mx-auto space-y-6">
          {activeTab === 'dashboard' && (
            <OverviewTab
              projects={projects}
              skills={skills}
              experience={experience}
              messages={messages}
              settings={settings}
              onNavigateTab={setActiveTab}
              onOpenNewProject={handleOpenNewProject}
              onOpenNewExperience={handleOpenNewExperience}
              onToggleMessageRead={handleToggleMessageRead}
              onSeedDatabase={handleSeedDatabase}
              isSeeding={isSeeding}
            />
          )}

          {activeTab === 'projects' && (
            <ProjectsTab
              projects={projects}
              onOpenNewProject={handleOpenNewProject}
              onEditProject={handleEditProject}
              onDeleteProject={handleDeleteProject}
            />
          )}

          {activeTab === 'articles' && (
            <ArticlesTab
              articles={articles}
              onOpenNewArticle={handleOpenNewArticle}
              onEditArticle={handleEditArticle}
              onDeleteArticle={handleDeleteArticle}
            />
          )}

          {activeTab === 'skills' && (
            <SkillsTab
              skills={skills}
              onOpenNewSkill={handleOpenNewSkill}
              onEditSkill={handleEditSkill}
              onDeleteSkill={handleDeleteSkill}
            />
          )}

          {activeTab === 'experience' && (
            <ExperienceTab
              experience={experience}
              onOpenNewExperience={handleOpenNewExperience}
              onEditExperience={handleEditExperience}
              onDeleteExperience={handleDeleteExperience}
            />
          )}

          {activeTab === 'education' && (
            <EducationTab
              education={education}
              onOpenNewEducation={handleOpenNewEducation}
              onEditEducation={handleEditEducation}
              onDeleteEducation={handleDeleteEducation}
            />
          )}

          {activeTab === 'certifications' && (
            <CertificationsTab
              certifications={certifications}
              onOpenNewCertification={handleOpenNewCertification}
              onEditCertification={handleEditCertification}
              onDeleteCertification={handleDeleteCertification}
            />
          )}

          {activeTab === 'services' && (
            <ServicesTab
              services={services}
              onOpenNewService={handleOpenNewService}
              onEditService={handleEditService}
              onDeleteService={handleDeleteService}
            />
          )}

          {activeTab === 'messages' && (
            <MessagesTab
              messages={messages}
              onToggleRead={handleToggleMessageRead}
              onDeleteMessage={handleDeleteMessage}
            />
          )}

          {activeTab === 'settings' && (
            <SettingsTab
              settings={settings}
              onUpdateSettings={setSettings}
              onSaveSettings={handleSaveSettings}
              onResetOriginalPhoto={handleResetOriginalPhoto}
              onRemovePhoto={handleRemoveProfileImage}
              onFileSelect={handleProfileImageFile}
              profileInputRef={profileImageInputRef}
              isProcessingImage={isProcessingImage}
              imageMeta={imageMeta}
              notify={notify}
              onNavigateTab={setActiveTab}
            />
          )}

          {activeTab === 'optimization' && (
            <SystemOptimizationTab notify={notify} />
          )}
        </main>

        {/* Footer */}
        <footer className="w-full py-6 text-center text-xs text-[#71717A] border-t border-[#F1EBEB] mt-auto">
          <p>© {new Date().getFullYear()} Elieza Mwakyoma. Executive Admin Console • St. Joseph University in Tanzania.</p>
        </footer>
      </div>

      {/* Reusable Modals & Dialogs */}
      <AdminModals
        modalType={modalType}
        setModalType={setModalType}
        editingItem={editingItem}
        setEditingItem={setEditingItem}
        isNew={isNew}
        tempTechInput={tempTechInput}
        setTempTechInput={setTempTechInput}
        tempDescInput={tempDescInput}
        setTempDescInput={setTempDescInput}
        tempFeatureInput={tempFeatureInput}
        setTempFeatureInput={setTempFeatureInput}
        projectImageInputRef={projectImageInputRef}
        certImageInputRef={certImageInputRef}
        serviceImageInputRef={serviceImageInputRef}
        articleImageInputRef={articleImageInputRef}
        handleProjectImageFile={handleProjectImageFile}
        handleCertImageFile={handleCertImageFile}
        handleServiceImageFile={handleServiceImageFile}
        handleArticleImageFile={handleArticleImageFile}
        handleSaveProject={handleSaveProject}
        handleSaveSkill={handleSaveSkill}
        handleSaveExperience={handleSaveExperience}
        handleSaveEducation={handleSaveEducation}
        handleSaveCertification={handleSaveCertification}
        handleSaveService={handleSaveService}
        handleSaveArticle={handleSaveArticle}
      />

      {/* Delete Confirmation Modal (replaces window.confirm for iframe compatibility) */}
      {confirmDialog && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="animate-hero-reveal bg-white w-full max-w-md rounded-2xl border border-[#EFE9EB] shadow-2xl p-6 space-y-5">
            <div className="flex items-start space-x-3">
              <div className="w-10 h-10 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center shrink-0">
                <Trash2 className="w-5 h-5" />
              </div>
              <div className="flex-1 min-w-0">
                <h3 className="text-base font-black text-[#18181B]">{confirmDialog.title}</h3>
                <p className="text-xs text-[#52525B] mt-1 leading-relaxed">{confirmDialog.message}</p>
              </div>
            </div>

            <div className="flex items-center justify-end space-x-2 pt-2 border-t border-[#F1EBEB]">
              <button
                type="button"
                disabled={isConfirming}
                onClick={() => setConfirmDialog(null)}
                className="px-5 py-2.5 rounded-full text-xs font-bold text-[#52525B] hover:bg-[#FAFAFA] cursor-pointer disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={isConfirming}
                onClick={async () => {
                  setIsConfirming(true);
                  try {
                    await confirmDialog.onConfirm();
                  } finally {
                    setIsConfirming(false);
                    setConfirmDialog(null);
                  }
                }}
                className="px-6 py-2.5 rounded-full bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs uppercase tracking-wider shadow-sm cursor-pointer disabled:opacity-50"
              >
                {isConfirming ? 'Deleting...' : (confirmDialog.confirmLabel || 'Delete')}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
