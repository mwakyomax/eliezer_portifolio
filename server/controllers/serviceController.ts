import { Request, Response } from 'express';
import mongoose from 'mongoose';
import Service from '../models/Service.js';
import { memoryStore, saveStoreToDisk } from '../data/store.js';
import { saveBase64Image } from '../utils/fileStorage.js';
import { stripMetaFields, toPlainObject, matchesRecordId } from '../utils/dbSync.js';

export const getServices = async (req: Request, res: Response) => {
  try {
    if (mongoose.connection.readyState === 1) {
      const services = await Service.find().sort({ createdAt: 1 });
      return res.json({ success: true, count: services.length, data: services });
    }
    return res.json({ success: true, count: memoryStore.services.length, data: memoryStore.services });
  } catch (error: any) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const createService = async (req: Request, res: Response) => {
  try {
    const servData = stripMetaFields(req.body);
    if (servData.image && typeof servData.image === 'string') {
      servData.image = saveBase64Image(servData.image, 'service');
    }

    if (mongoose.connection.readyState === 1) {
      const created = await Service.create(servData);
      const plain = toPlainObject(created);
      memoryStore.services.push(plain);
      saveStoreToDisk();
      return res.status(201).json({ success: true, data: created, message: 'Service created' });
    }
    const generatedId = 'serv_' + Date.now();
    const newServ = { _id: generatedId, id: generatedId, ...servData };
    memoryStore.services.push(newServ);
    saveStoreToDisk();
    return res.status(201).json({ success: true, data: newServ, message: 'Service created' });
  } catch (error: any) {
    return res.status(400).json({ success: false, message: error.message });
  }
};

export const updateService = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const servData = stripMetaFields(req.body);
    if (servData.image && typeof servData.image === 'string') {
      servData.image = saveBase64Image(servData.image, 'service');
    }

    if (mongoose.connection.readyState === 1 && mongoose.isValidObjectId(id)) {
      const updated = await Service.findByIdAndUpdate(id, servData, { new: true, runValidators: true });
      if (updated) {
        const plain = toPlainObject(updated);
        const idx = memoryStore.services.findIndex((s) => matchesRecordId(s, id));
        if (idx !== -1) memoryStore.services[idx] = plain;
        else memoryStore.services.push(plain);
        saveStoreToDisk();
        return res.json({ success: true, data: updated, message: 'Service updated' });
      }
    }
    const idx = memoryStore.services.findIndex((s) => matchesRecordId(s, id));
    if (idx !== -1) {
      memoryStore.services[idx] = { ...memoryStore.services[idx], ...servData };
      saveStoreToDisk();
      return res.json({ success: true, data: memoryStore.services[idx], message: 'Service updated' });
    }
    return res.status(404).json({ success: false, message: 'Service not found' });
  } catch (error: any) {
    return res.status(400).json({ success: false, message: error.message });
  }
};

export const deleteService = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    if (mongoose.connection.readyState === 1 && mongoose.isValidObjectId(id)) {
      await Service.findByIdAndDelete(id);
    }
    memoryStore.services = memoryStore.services.filter((s) => !matchesRecordId(s, id));
    saveStoreToDisk();
    return res.json({ success: true, message: 'Service deleted' });
  } catch (error: any) {
    return res.status(500).json({ success: false, message: error.message });
  }
};
