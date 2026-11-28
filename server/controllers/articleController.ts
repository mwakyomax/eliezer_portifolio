import { Request, Response } from 'express';
import mongoose from 'mongoose';
import Article from '../models/Article.js';
import { memoryStore, saveStoreToDisk } from '../data/store.js';
import { saveBase64Image } from '../utils/fileStorage.js';
import { stripMetaFields, toPlainObject, matchesRecordId } from '../utils/dbSync.js';

export const getArticles = async (req: Request, res: Response) => {
  try {
    if (mongoose.connection.readyState === 1) {
      const articles = await Article.find().sort({ createdAt: -1 });
      return res.json({ success: true, count: articles.length, data: articles });
    }
    return res.json({ success: true, count: (memoryStore as any).articles?.length || 0, data: (memoryStore as any).articles || [] });
  } catch (error: any) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const createArticle = async (req: Request, res: Response) => {
  try {
    const articleData = stripMetaFields(req.body);
    if (articleData.image && typeof articleData.image === 'string') {
      articleData.image = saveBase64Image(articleData.image, 'article');
    }

    if (!(memoryStore as any).articles) (memoryStore as any).articles = [];

    if (mongoose.connection.readyState === 1) {
      const created = await Article.create(articleData);
      const plain = toPlainObject(created);
      (memoryStore as any).articles.unshift({ ...plain, id: plain._id });
      saveStoreToDisk();
      return res.status(201).json({ success: true, data: created, message: 'Article created' });
    }

    const generatedId = 'art_' + Date.now();
    const newArt = { _id: generatedId, id: generatedId, ...articleData };
    (memoryStore as any).articles.unshift(newArt);
    saveStoreToDisk();

    return res.status(201).json({ success: true, data: newArt, message: 'Article created' });
  } catch (error: any) {
    return res.status(400).json({ success: false, message: error.message });
  }
};

export const updateArticle = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const updateData = stripMetaFields(req.body);
    if (updateData.image && typeof updateData.image === 'string') {
      updateData.image = saveBase64Image(updateData.image, 'article');
    }

    if (!(memoryStore as any).articles) (memoryStore as any).articles = [];
    const articles = (memoryStore as any).articles;

    if (mongoose.connection.readyState === 1 && mongoose.isValidObjectId(id)) {
      const updated = await Article.findByIdAndUpdate(id, updateData, { new: true, runValidators: true });
      if (updated) {
        const plain = toPlainObject(updated);
        const idx = articles.findIndex((a: any) => matchesRecordId(a, id));
        if (idx !== -1) articles[idx] = { ...plain, id: plain._id };
        else articles.unshift({ ...plain, id: plain._id });
        saveStoreToDisk();
        return res.json({ success: true, data: updated, message: 'Article updated' });
      }
    }

    const idx = articles.findIndex((a: any) => matchesRecordId(a, id));
    if (idx !== -1) {
      articles[idx] = { ...articles[idx], ...updateData };
      saveStoreToDisk();
      return res.json({ success: true, data: articles[idx], message: 'Article updated' });
    }
    return res.status(404).json({ success: false, message: 'Article not found' });
  } catch (error: any) {
    return res.status(400).json({ success: false, message: error.message });
  }
};

export const deleteArticle = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    if (mongoose.connection.readyState === 1 && mongoose.isValidObjectId(id)) {
      await Article.findByIdAndDelete(id);
    }

    if ((memoryStore as any).articles) {
      (memoryStore as any).articles = (memoryStore as any).articles.filter((a: any) => !matchesRecordId(a, id));
      saveStoreToDisk();
    }

    return res.json({ success: true, message: 'Article deleted' });
  } catch (error: any) {
    return res.status(500).json({ success: false, message: error.message });
  }
};
