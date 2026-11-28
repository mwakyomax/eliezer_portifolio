import { Request, Response } from 'express';
import mongoose from 'mongoose';
import Project from '../models/Project.js';
import Skill from '../models/Skill.js';
import Experience from '../models/Experience.js';
import Education from '../models/Education.js';
import Certification from '../models/Certification.js';
import Service from '../models/Service.js';
import Article from '../models/Article.js';
import Category from '../models/Category.js';
import PortfolioSettings from '../models/PortfolioSettings.js';
import { memoryStore } from '../data/store.js';
import { stripMetaFields, toPlainObject } from '../utils/dbSync.js';

export const getPortfolioBootstrap = async (req: Request, res: Response) => {
  try {
    if (mongoose.connection.readyState === 1) {
      const [
        projects,
        skills,
        experience,
        education,
        certifications,
        services,
        articles,
        categories,
        existingSettings,
      ] = await Promise.all([
        Project.find().sort({ createdAt: -1 }).lean(),
        Skill.find().sort({ category: 1, name: 1 }).lean(),
        Experience.find().sort({ createdAt: -1 }).lean(),
        Education.find().sort({ startYear: -1 }).lean(),
        Certification.find().sort({ issueDate: -1 }).lean(),
        Service.find().sort({ createdAt: 1 }).lean(),
        Article.find().sort({ createdAt: -1 }).lean(),
        Category.find().sort({ createdAt: 1 }).lean(),
        PortfolioSettings.findOne().lean(),
      ]);

      let settings = existingSettings;
      if (!settings) {
        const cleanInitial = stripMetaFields(memoryStore.settings || {});
        const created = await PortfolioSettings.create(cleanInitial);
        settings = toPlainObject(created);
      }

      if (settings) {
        memoryStore.settings = {
          ...(memoryStore.settings || {}),
          ...toPlainObject(settings),
        };
      }

      return res.json({
        success: true,
        data: {
          projects,
          skills,
          experience,
          education,
          certifications,
          services,
          articles,
          categories,
          settings: settings || memoryStore.settings,
        },
      });
    }

    return res.json({
      success: true,
      data: {
        projects: memoryStore.projects || [],
        skills: memoryStore.skills || [],
        experience: memoryStore.experience || [],
        education: memoryStore.education || [],
        certifications: memoryStore.certifications || [],
        services: memoryStore.services || [],
        articles: (memoryStore as any).articles || [],
        categories: (memoryStore as any).categories || [],
        settings: memoryStore.settings || {},
      },
    });
  } catch (error: any) {
    return res.status(500).json({ success: false, message: error.message });
  }
};
