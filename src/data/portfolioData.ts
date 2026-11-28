export const DEFAULT_PROFILE_IMAGE = '';
import { Project, Skill, Experience, Education, Certification, Service, BlogArticle } from '../types';

export interface PortfolioCategory {
  id: string;
  name: string;
  slug: string;
  itemCount: string;
  iconName: 'Code' | 'Smartphone' | 'Cpu' | 'Database' | 'Server' | 'Layout' | 'Terminal' | 'Network' | 'Wifi';
  description: string;
}

export const PORTFOLIO_SETTINGS = {
  fullName: 'Elieza Mwakyoma',
  title: 'Software Developer & Networker | B.Sc. in Computer Science',
  tagline: 'Building digital solutions and scalable software for everyone 🟡',
  bio: "I hold a Bachelor of Science in Computer Science and work as a software developer and network specialist based in Dar es Salaam, Tanzania. I specialize in building responsive full-stack web applications, native Android tools, network infrastructure configurations, and resilient software systems that solve real-world problems.",
  profileImage: DEFAULT_PROFILE_IMAGE,
  cvUrl: '/cv/Elieza_Mwakyoma_CV.pdf',
  location: 'Dar es Salaam, Tanzania',
  email: 'eliezaeliezer1318@gmail.com',
  phone: '+255 629 899 017',
  stats: {
    projectsCompleted: 0,
    technologiesMastered: 0,
    yearsExperience: 0,
    certificationsCount: 0,
    rating: 0,
    satisfiedUsers: ''
  },
  socialLinks: {
    github: 'https://github.com/mwakyomax',
    linkedin: 'https://linkedin.com/in/eliezamwakyoma',
    email: 'eliezaeliezer1318@gmail.com',
    twitter: 'https://twitter.com/eliezamwakyoma'
  }
};

export const DOMAIN_CATEGORIES: PortfolioCategory[] = [];

export const PROJECTS_DATA: Project[] = [];

export const BLOG_ARTICLES: BlogArticle[] = [];

export const SKILLS_DATA: Skill[] = [];

export const EXPERIENCE_DATA: Experience[] = [];

export const EDUCATION_DATA: Education[] = [];

export const CERTIFICATIONS_DATA: Certification[] = [];

export const SERVICES_DATA: Service[] = [];

