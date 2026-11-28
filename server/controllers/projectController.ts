import { Request, Response } from 'express';
import mongoose from 'mongoose';
import Project from '../models/Project.js';
import { memoryStore, saveStoreToDisk } from '../data/store.js';
import { saveBase64Image } from '../utils/fileStorage.js';
import { stripMetaFields, toPlainObject, matchesRecordId } from '../utils/dbSync.js';

export const getProjects = async (req: Request, res: Response) => {
  try {
    const { category } = req.query;

    if (mongoose.connection.readyState === 1) {
      const query: any = {};
      if (category && category !== 'All') {
        query.category = category;
      }
      const projects = await Project.find(query).sort({ createdAt: -1 });
      return res.json({ success: true, count: projects.length, data: projects });
    }

    let filtered = [...memoryStore.projects];
    if (category && category !== 'All') {
      filtered = filtered.filter((p) => p.category === category);
    }
    return res.json({ success: true, count: filtered.length, data: filtered });
  } catch (error: any) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const getProjectById = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    if (mongoose.connection.readyState === 1 && mongoose.isValidObjectId(id)) {
      const project = await Project.findById(id);
      if (project) return res.json({ success: true, data: project });
    }

    const project = memoryStore.projects.find((p) => matchesRecordId(p, id));
    if (!project) {
      return res.status(404).json({ success: false, message: 'Project not found' });
    }

    return res.json({ success: true, data: project });
  } catch (error: any) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const createProject = async (req: Request, res: Response) => {
  try {
    const cleanData = stripMetaFields(req.body);
    const newProjectData: Record<string, any> = {
      ...cleanData,
      createdAt: new Date(),
    };

    if (newProjectData.image && typeof newProjectData.image === 'string') {
      newProjectData.image = saveBase64Image(newProjectData.image, 'project');
    }

    if (mongoose.connection.readyState === 1) {
      const created = await Project.create(newProjectData);
      const plain = toPlainObject(created);
      memoryStore.projects.unshift(plain);
      saveStoreToDisk();
      return res.status(201).json({ success: true, data: created, message: 'Project created successfully' });
    }

    const generatedId = 'proj_' + Date.now();
    const newProj = {
      _id: generatedId,
      id: generatedId,
      ...newProjectData,
    };
    memoryStore.projects.unshift(newProj);
    saveStoreToDisk();

    return res.status(201).json({ success: true, data: newProj, message: 'Project created successfully' });
  } catch (error: any) {
    return res.status(400).json({ success: false, message: error.message });
  }
};

export const updateProject = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const updateData = stripMetaFields(req.body);

    if (updateData.image && typeof updateData.image === 'string') {
      updateData.image = saveBase64Image(updateData.image, 'project');
    }

    if (mongoose.connection.readyState === 1 && mongoose.isValidObjectId(id)) {
      const updated = await Project.findByIdAndUpdate(id, updateData, { new: true, runValidators: true });
      if (updated) {
        const plain = toPlainObject(updated);
        const idx = memoryStore.projects.findIndex((p) => matchesRecordId(p, id));
        if (idx !== -1) {
          memoryStore.projects[idx] = plain;
        } else {
          memoryStore.projects.unshift(plain);
        }
        saveStoreToDisk();
        return res.json({ success: true, data: updated, message: 'Project updated successfully' });
      }
    }

    const index = memoryStore.projects.findIndex((p) => matchesRecordId(p, id));
    if (index === -1) {
      return res.status(404).json({ success: false, message: 'Project not found' });
    }

    memoryStore.projects[index] = {
      ...memoryStore.projects[index],
      ...updateData,
    };
    saveStoreToDisk();

    return res.json({ success: true, data: memoryStore.projects[index], message: 'Project updated successfully' });
  } catch (error: any) {
    return res.status(400).json({ success: false, message: error.message });
  }
};

export const deleteProject = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    if (mongoose.connection.readyState === 1 && mongoose.isValidObjectId(id)) {
      await Project.findByIdAndDelete(id);
    }

    memoryStore.projects = memoryStore.projects.filter((p) => !matchesRecordId(p, id));
    saveStoreToDisk();

    return res.json({ success: true, message: 'Project deleted successfully' });
  } catch (error: any) {
    return res.status(500).json({ success: false, message: error.message });
  }
};
