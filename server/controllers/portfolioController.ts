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
import { getCachedPortfolio, setCachedPortfolio } from '../utils/portfolioCache.js';

export const getPortfolioBootstrap = async (req: Request, res: Response) => {
  try {
    const bypassCache = req.query.fresh === '1' || req.headers['x-bypass-cache'] === '1';

    if (!bypassCache) {
      const cached = getCachedPortfolio();
      if (cached) {
        res.set('ETag', cached.etag);
        res.set('Cache-Control', 'public, max-age=15, stale-while-revalidate=60');
        res.set('X-Cache', 'HIT');

        if (req.headers['if-none-match'] === cached.etag) {
          return res.status(304).end();
        }

        return res.json({
          success: true,
          cached: true,
          data: cached.data,
        });
      }
    }

    let payload: any;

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

      payload = {
        projects,
        skills,
        experience,
        education,
        certifications,
        services,
        articles,
        categories,
        settings: settings || memoryStore.settings,
      };
    } else {
      payload = {
        projects: memoryStore.projects || [],
        skills: memoryStore.skills || [],
        experience: memoryStore.experience || [],
        education: memoryStore.education || [],
        certifications: memoryStore.certifications || [],
        services: memoryStore.services || [],
        articles: (memoryStore as any).articles || [],
        categories: (memoryStore as any).categories || [],
        settings: memoryStore.settings || {},
      };
    }

    const stored = setCachedPortfolio(payload);
    res.set('ETag', stored.etag);
    res.set('Cache-Control', bypassCache ? 'no-cache' : 'public, max-age=15, stale-while-revalidate=60');
    res.set('X-Cache', 'MISS');

    if (!bypassCache && req.headers['if-none-match'] === stored.etag) {
      return res.status(304).end();
    }

    return res.json({
      success: true,
      cached: false,
      data: payload,
    });
  } catch (error: any) {
    return res.status(500).json({ success: false, message: error.message });
  }
};
