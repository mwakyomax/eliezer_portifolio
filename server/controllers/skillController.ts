import { Request, Response } from 'express';
import mongoose from 'mongoose';
import Skill from '../models/Skill.js';
import { memoryStore, saveStoreToDisk } from '../data/store.js';
import { stripMetaFields, toPlainObject, matchesRecordId } from '../utils/dbSync.js';

export const getSkills = async (req: Request, res: Response) => {
  try {
    if (mongoose.connection.readyState === 1) {
      const skills = await Skill.find().sort({ category: 1, name: 1 });
      return res.json({ success: true, count: skills.length, data: skills });
    }
    return res.json({ success: true, count: memoryStore.skills.length, data: memoryStore.skills });
  } catch (error: any) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const createSkill = async (req: Request, res: Response) => {
  try {
    const cleanData = stripMetaFields(req.body);
    if (mongoose.connection.readyState === 1) {
      const created = await Skill.create(cleanData);
      const plain = toPlainObject(created);
      memoryStore.skills.push(plain);
      saveStoreToDisk();
      return res.status(201).json({ success: true, data: created, message: 'Skill created' });
    }
    const generatedId = 'skill_' + Date.now();
    const newSkill = { _id: generatedId, id: generatedId, ...cleanData };
    memoryStore.skills.push(newSkill);
    saveStoreToDisk();
    return res.status(201).json({ success: true, data: newSkill, message: 'Skill created' });
  } catch (error: any) {
    return res.status(400).json({ success: false, message: error.message });
  }
};

export const updateSkill = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const cleanData = stripMetaFields(req.body);
    if (mongoose.connection.readyState === 1 && mongoose.isValidObjectId(id)) {
      const updated = await Skill.findByIdAndUpdate(id, cleanData, { new: true, runValidators: true });
      if (updated) {
        const plain = toPlainObject(updated);
        const idx = memoryStore.skills.findIndex((s) => matchesRecordId(s, id));
        if (idx !== -1) memoryStore.skills[idx] = plain;
        else memoryStore.skills.push(plain);
        saveStoreToDisk();
        return res.json({ success: true, data: updated, message: 'Skill updated' });
      }
    }
    const idx = memoryStore.skills.findIndex((s) => matchesRecordId(s, id));
    if (idx !== -1) {
      memoryStore.skills[idx] = { ...memoryStore.skills[idx], ...cleanData };
      saveStoreToDisk();
      return res.json({ success: true, data: memoryStore.skills[idx], message: 'Skill updated' });
    }
    return res.status(404).json({ success: false, message: 'Skill not found' });
  } catch (error: any) {
    return res.status(400).json({ success: false, message: error.message });
  }
};

export const deleteSkill = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    if (mongoose.connection.readyState === 1 && mongoose.isValidObjectId(id)) {
      await Skill.findByIdAndDelete(id);
    }
    memoryStore.skills = memoryStore.skills.filter((s) => !matchesRecordId(s, id));
    saveStoreToDisk();
    return res.json({ success: true, message: 'Skill deleted' });
  } catch (error: any) {
    return res.status(500).json({ success: false, message: error.message });
  }
};
