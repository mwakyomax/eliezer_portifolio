import bcrypt from 'bcryptjs';
import fs from 'fs';
import path from 'path';

// Default empty image constant
export const DEFAULT_PROFILE_IMAGE = '';

export interface InMemoryStore {
  admin: any;
  projects: any[];
  skills: any[];
  experience: any[];
  education: any[];
  certifications: any[];
  services: any[];
  categories: any[];
  articles: any[];
  messages: any[];
  settings: any;
}

const initialPasswordHash = bcrypt.hashSync(process.env.ADMIN_PASSWORD || 'adminpassword123', 10);

export const memoryStore: InMemoryStore = {
  admin: {
    _id: 'admin_1',
    email: process.env.ADMIN_EMAIL || 'admin@eliezamwakyoma.com',
    password: initialPasswordHash,
    name: 'Elieza Mwakyoma',
    createdAt: new Date()
  },
  settings: {
    _id: 'settings_1',
    fullName: 'Elieza Mwakyoma',
    title: 'Software Developer & Networker | B.Sc. in Computer Science',
    tagline: 'Building digital solutions and scalable software for everyone 🟡',
    bio: "I hold a Bachelor of Science in Computer Science and work as a software developer and network specialist based in Dar es Salaam, Tanzania. I specialize in building responsive full-stack web applications, native Android tools, network infrastructure configurations, and resilient software systems that solve real-world problems.",
    aboutMe: "I hold a Bachelor of Science in Computer Science and work as a software developer and network specialist based in Dar es Salaam, Tanzania. I specialize in building responsive full-stack web applications, native Android tools, network infrastructure configurations, and resilient software systems that solve real-world problems.",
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
    statistics: {
      projectsCompleted: 0,
      technologiesMastered: 0,
      yearsExperience: 0,
      certificationsCount: 0
    },
    socialLinks: {
      github: 'https://github.com/mwakyomax',
      linkedin: 'https://linkedin.com/in/eliezamwakyoma',
      email: 'eliezaeliezer1318@gmail.com',
      twitter: 'https://twitter.com/eliezamwakyoma'
    },
    contactInfo: {
      location: 'Dar es Salaam, Tanzania',
      phone: '+255 629 899 017'
    },
    updatedAt: new Date()
  },
  categories: [],
  projects: [],
  skills: [],
  experience: [],
  education: [],
  certifications: [],
  services: [],
  articles: [],
  messages: []
};

const PERSISTENT_STORE_FILE = path.join(process.cwd(), 'server', 'data', 'persistent_store.json');

export function saveStoreToDisk() {
  try {
    const dataToSave = {
      projects: memoryStore.projects,
      skills: memoryStore.skills,
      experience: memoryStore.experience,
      education: memoryStore.education,
      certifications: memoryStore.certifications,
      services: memoryStore.services,
      categories: memoryStore.categories,
      articles: memoryStore.articles,
      messages: memoryStore.messages,
      settings: memoryStore.settings,
    };
    fs.writeFileSync(PERSISTENT_STORE_FILE, JSON.stringify(dataToSave, null, 2), 'utf-8');
    console.log('[Store] Changes successfully saved to persistent disk store.');
  } catch (err) {
    console.warn('[Store] Failed to write persistent store to disk:', err);
  }
}

export function loadStoreFromDisk() {
  try {
    if (fs.existsSync(PERSISTENT_STORE_FILE)) {
      const content = fs.readFileSync(PERSISTENT_STORE_FILE, 'utf-8');
      const loaded = JSON.parse(content);
      if (loaded) {
        if (Array.isArray(loaded.projects)) memoryStore.projects = loaded.projects;
        if (Array.isArray(loaded.skills)) memoryStore.skills = loaded.skills;
        if (Array.isArray(loaded.experience)) memoryStore.experience = loaded.experience;
        if (Array.isArray(loaded.education)) memoryStore.education = loaded.education;
        if (Array.isArray(loaded.certifications)) memoryStore.certifications = loaded.certifications;
        if (Array.isArray(loaded.services)) memoryStore.services = loaded.services;
        if (Array.isArray(loaded.categories)) memoryStore.categories = loaded.categories;
        if (Array.isArray(loaded.articles)) memoryStore.articles = loaded.articles;
        if (Array.isArray(loaded.messages)) memoryStore.messages = loaded.messages;
        if (loaded.settings && typeof loaded.settings === 'object') {
          memoryStore.settings = { ...memoryStore.settings, ...loaded.settings };
        }
        console.log('[Store] Persistent data successfully restored from disk store.');
      }
    }
  } catch (err) {
    console.warn('[Store] Failed to load persistent store from disk:', err);
  }
}

// Hydrate store immediately on module load
loadStoreFromDisk();

