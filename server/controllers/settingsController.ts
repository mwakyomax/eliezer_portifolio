import { Request, Response } from 'express';
import mongoose from 'mongoose';
import PortfolioSettings from '../models/PortfolioSettings.js';
import Project from '../models/Project.js';
import Skill from '../models/Skill.js';
import Experience from '../models/Experience.js';
import Education from '../models/Education.js';
import Certification from '../models/Certification.js';
import Service from '../models/Service.js';
import Message from '../models/Message.js';
import Article from '../models/Article.js';
import Category from '../models/Category.js';
import { memoryStore, saveStoreToDisk } from '../data/store.js';
import { saveBase64ImageAsync } from '../utils/fileStorage.js';
import { stripMetaFields, toPlainObject } from '../utils/dbSync.js';

export const getSettings = async (req: Request, res: Response) => {
  try {
    if (mongoose.connection.readyState === 1) {
      let settings = await PortfolioSettings.findOne();
      if (!settings) {
        const cleanInitial = stripMetaFields(memoryStore.settings || {});
        settings = await PortfolioSettings.create(cleanInitial);
      }
      memoryStore.settings = {
        ...(memoryStore.settings || {}),
        ...toPlainObject(settings),
      };
      return res.json({ success: true, data: settings });
    }
    return res.json({ success: true, data: memoryStore.settings });
  } catch (error: any) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const updateSettings = async (req: Request, res: Response) => {
  try {
    const updateData = stripMetaFields(req.body);
    delete updateData.createdAt;
    delete updateData.updatedAt;

    if (updateData.profileImage && typeof updateData.profileImage === 'string') {
      updateData.profileImage = await saveBase64ImageAsync(updateData.profileImage, 'profile');
    }

    const existingDoc = mongoose.connection.readyState === 1
      ? await PortfolioSettings.findOne()
      : null;
    const currentSettings = existingDoc ? toPlainObject(existingDoc) : (memoryStore.settings || {});

    const mergedStats = updateData.stats
      ? { ...(currentSettings.stats || {}), ...updateData.stats }
      : currentSettings.stats;
    const mergedStatistics = updateData.statistics || updateData.stats
      ? { ...(currentSettings.statistics || {}), ...(mergedStats || {}), ...(updateData.statistics || {}) }
      : currentSettings.statistics;
    const mergedSocialLinks = updateData.socialLinks
      ? { ...(currentSettings.socialLinks || {}), ...updateData.socialLinks }
      : currentSettings.socialLinks;
    const mergedContactInfo = updateData.contactInfo
      ? { ...(currentSettings.contactInfo || {}), ...updateData.contactInfo }
      : currentSettings.contactInfo;
    const mergedLiquidNav = updateData.liquidNavConfig
      ? { ...(currentSettings.liquidNavConfig || {}), ...updateData.liquidNavConfig }
      : currentSettings.liquidNavConfig;

    const nextPayload = {
      ...updateData,
      ...(mergedStats ? { stats: mergedStats } : {}),
      ...(mergedStatistics ? { statistics: mergedStatistics } : {}),
      ...(mergedSocialLinks ? { socialLinks: mergedSocialLinks } : {}),
      ...(mergedContactInfo ? { contactInfo: mergedContactInfo } : {}),
      ...(mergedLiquidNav ? { liquidNavConfig: mergedLiquidNav } : {}),
      updatedAt: new Date(),
    };

    if (mongoose.connection.readyState === 1) {
      let settings = existingDoc;
      if (settings) {
        Object.assign(settings, nextPayload);
        if (nextPayload.stats) settings.markModified('stats');
        if (nextPayload.statistics) settings.markModified('statistics');
        if (nextPayload.socialLinks) settings.markModified('socialLinks');
        if (nextPayload.contactInfo) settings.markModified('contactInfo');
        if (nextPayload.liquidNavConfig) settings.markModified('liquidNavConfig');
        await settings.save();
      } else {
        const cleanInitial = stripMetaFields(currentSettings);
        settings = await PortfolioSettings.create({ ...cleanInitial, ...nextPayload });
      }
      memoryStore.settings = {
        ...currentSettings,
        ...toPlainObject(settings),
      };
      saveStoreToDisk();
      return res.json({ success: true, data: settings, message: 'Settings updated successfully' });
    }

    memoryStore.settings = {
      ...currentSettings,
      ...nextPayload,
    };
    saveStoreToDisk();
    return res.json({ success: true, data: memoryStore.settings, message: 'Settings updated successfully' });
  } catch (error: any) {
    return res.status(400).json({ success: false, message: error.message });
  }
};

export const seedDatabase = async (req: Request, res: Response) => {
  try {
    if (mongoose.connection.readyState === 1) {
      await Promise.all([
        Project.deleteMany({}),
        Skill.deleteMany({}),
        Experience.deleteMany({}),
        Education.deleteMany({}),
        Certification.deleteMany({}),
        Service.deleteMany({}),
        Message.deleteMany({}),
        PortfolioSettings.deleteMany({}),
        Article.deleteMany({}),
        Category.deleteMany({}),
      ]);

      const cleanProjects = memoryStore.projects.map(stripMetaFields);
      const cleanSkills = memoryStore.skills.map(stripMetaFields);
      const cleanExp = memoryStore.experience.map(stripMetaFields);
      const cleanEdu = memoryStore.education.map(stripMetaFields);
      const cleanCerts = memoryStore.certifications.map(stripMetaFields);
      const cleanServ = memoryStore.services.map(stripMetaFields);
      const cleanMsg = memoryStore.messages.map(stripMetaFields);
      const cleanArticles = (memoryStore.articles || []).map(stripMetaFields);
      const cleanCategories = (memoryStore.categories || []).map(stripMetaFields);
      const cleanSettings = stripMetaFields(memoryStore.settings || {});

      const [
        insertedProjects,
        insertedSkills,
        insertedExp,
        insertedEdu,
        insertedCerts,
        insertedServ,
        insertedMsg,
        insertedArticles,
        insertedCategories,
        insertedSettings,
      ] = await Promise.all([
        Project.insertMany(cleanProjects),
        Skill.insertMany(cleanSkills),
        Experience.insertMany(cleanExp),
        Education.insertMany(cleanEdu),
        Certification.insertMany(cleanCerts),
        Service.insertMany(cleanServ),
        Message.insertMany(cleanMsg),
        Article.insertMany(cleanArticles),
        Category.insertMany(cleanCategories),
        PortfolioSettings.create(cleanSettings),
      ]);

      memoryStore.projects = insertedProjects.map(toPlainObject);
      memoryStore.skills = insertedSkills.map(toPlainObject);
      memoryStore.experience = insertedExp.map(toPlainObject);
      memoryStore.education = insertedEdu.map(toPlainObject);
      memoryStore.certifications = insertedCerts.map(toPlainObject);
      memoryStore.services = insertedServ.map(toPlainObject);
      memoryStore.messages = insertedMsg.map(toPlainObject);
      memoryStore.articles = insertedArticles.map(toPlainObject);
      memoryStore.categories = insertedCategories.map(toPlainObject);
      memoryStore.settings = toPlainObject(insertedSettings);
      saveStoreToDisk();

      return res.json({
        success: true,
        message: 'Successfully synchronized entire portfolio dataset with MongoDB!',
        counts: {
          projects: cleanProjects.length,
          skills: cleanSkills.length,
          experience: cleanExp.length,
          education: cleanEdu.length,
          certifications: cleanCerts.length,
          services: cleanServ.length,
          messages: cleanMsg.length,
          articles: cleanArticles.length,
          categories: cleanCategories.length,
        },
      });
    }

    saveStoreToDisk();
    return res.json({
      success: true,
      message: 'Persistent disk database synchronized.',
      counts: {
        projects: memoryStore.projects.length,
        skills: memoryStore.skills.length,
        experience: memoryStore.experience.length,
        education: memoryStore.education.length,
        certifications: memoryStore.certifications.length,
        services: memoryStore.services.length,
        messages: memoryStore.messages.length,
        articles: (memoryStore.articles || []).length,
        categories: (memoryStore.categories || []).length,
      },
    });
  } catch (error: any) {
    return res.status(500).json({ success: false, message: error.message });
  }
};
