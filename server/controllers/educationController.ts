import { Request, Response } from 'express';
import mongoose from 'mongoose';
import Education from '../models/Education.js';
import { memoryStore, saveStoreToDisk } from '../data/store.js';
import { stripMetaFields, toPlainObject, matchesRecordId } from '../utils/dbSync.js';

export const getEducation = async (req: Request, res: Response) => {
  try {
    if (mongoose.connection.readyState === 1) {
      const edu = await Education.find().sort({ startYear: -1 });
      return res.json({ success: true, count: edu.length, data: edu });
    }
    return res.json({ success: true, count: memoryStore.education.length, data: memoryStore.education });
  } catch (error: any) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const createEducation = async (req: Request, res: Response) => {
  try {
    const cleanData = stripMetaFields(req.body);
    if (mongoose.connection.readyState === 1) {
      const created = await Education.create(cleanData);
      const plain = toPlainObject(created);
      memoryStore.education.unshift(plain);
      saveStoreToDisk();
      return res.status(201).json({ success: true, data: created, message: 'Education created' });
    }
    const generatedId = 'edu_' + Date.now();
    const newEdu = { _id: generatedId, id: generatedId, ...cleanData };
    memoryStore.education.unshift(newEdu);
    saveStoreToDisk();
    return res.status(201).json({ success: true, data: newEdu, message: 'Education created' });
  } catch (error: any) {
    return res.status(400).json({ success: false, message: error.message });
  }
};

export const updateEducation = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const cleanData = stripMetaFields(req.body);
    if (mongoose.connection.readyState === 1 && mongoose.isValidObjectId(id)) {
      const updated = await Education.findByIdAndUpdate(id, cleanData, { new: true, runValidators: true });
      if (updated) {
        const plain = toPlainObject(updated);
        const idx = memoryStore.education.findIndex((e) => matchesRecordId(e, id));
        if (idx !== -1) memoryStore.education[idx] = plain;
        else memoryStore.education.unshift(plain);
        saveStoreToDisk();
        return res.json({ success: true, data: updated, message: 'Education updated' });
      }
    }
    const idx = memoryStore.education.findIndex((e) => matchesRecordId(e, id));
    if (idx !== -1) {
      memoryStore.education[idx] = { ...memoryStore.education[idx], ...cleanData };
      saveStoreToDisk();
      return res.json({ success: true, data: memoryStore.education[idx], message: 'Education updated' });
    }
    return res.status(404).json({ success: false, message: 'Education record not found' });
  } catch (error: any) {
    return res.status(400).json({ success: false, message: error.message });
  }
};

export const deleteEducation = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    if (mongoose.connection.readyState === 1 && mongoose.isValidObjectId(id)) {
      await Education.findByIdAndDelete(id);
    }
    memoryStore.education = memoryStore.education.filter((e) => !matchesRecordId(e, id));
    saveStoreToDisk();
    return res.json({ success: true, message: 'Education record deleted' });
  } catch (error: any) {
    return res.status(500).json({ success: false, message: error.message });
  }
};
