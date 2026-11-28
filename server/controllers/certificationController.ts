import { Request, Response } from 'express';
import mongoose from 'mongoose';
import Certification from '../models/Certification.js';
import { memoryStore, saveStoreToDisk } from '../data/store.js';
import { saveBase64Image } from '../utils/fileStorage.js';
import { stripMetaFields, toPlainObject, matchesRecordId } from '../utils/dbSync.js';

export const getCertifications = async (req: Request, res: Response) => {
  try {
    if (mongoose.connection.readyState === 1) {
      const certs = await Certification.find().sort({ issueDate: -1 });
      return res.json({ success: true, count: certs.length, data: certs });
    }
    return res.json({ success: true, count: memoryStore.certifications.length, data: memoryStore.certifications });
  } catch (error: any) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const createCertification = async (req: Request, res: Response) => {
  try {
    const certData = stripMetaFields(req.body);
    if (certData.image && typeof certData.image === 'string') {
      certData.image = saveBase64Image(certData.image, 'cert');
      certData.certificateImage = certData.image;
    }

    if (mongoose.connection.readyState === 1) {
      const created = await Certification.create(certData);
      const plain = toPlainObject(created);
      memoryStore.certifications.unshift(plain);
      saveStoreToDisk();
      return res.status(201).json({ success: true, data: created, message: 'Certification created' });
    }
    const generatedId = 'cert_' + Date.now();
    const newCert = { _id: generatedId, id: generatedId, ...certData };
    memoryStore.certifications.unshift(newCert);
    saveStoreToDisk();
    return res.status(201).json({ success: true, data: newCert, message: 'Certification created' });
  } catch (error: any) {
    return res.status(400).json({ success: false, message: error.message });
  }
};

export const updateCertification = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const certData = stripMetaFields(req.body);
    if (certData.image && typeof certData.image === 'string') {
      certData.image = saveBase64Image(certData.image, 'cert');
      certData.certificateImage = certData.image;
    }

    if (mongoose.connection.readyState === 1 && mongoose.isValidObjectId(id)) {
      const updated = await Certification.findByIdAndUpdate(id, certData, { new: true, runValidators: true });
      if (updated) {
        const plain = toPlainObject(updated);
        const idx = memoryStore.certifications.findIndex((c) => matchesRecordId(c, id));
        if (idx !== -1) memoryStore.certifications[idx] = plain;
        else memoryStore.certifications.unshift(plain);
        saveStoreToDisk();
        return res.json({ success: true, data: updated, message: 'Certification updated' });
      }
    }
    const idx = memoryStore.certifications.findIndex((c) => matchesRecordId(c, id));
    if (idx !== -1) {
      memoryStore.certifications[idx] = { ...memoryStore.certifications[idx], ...certData };
      saveStoreToDisk();
      return res.json({ success: true, data: memoryStore.certifications[idx], message: 'Certification updated' });
    }
    return res.status(404).json({ success: false, message: 'Certification not found' });
  } catch (error: any) {
    return res.status(400).json({ success: false, message: error.message });
  }
};

export const deleteCertification = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    if (mongoose.connection.readyState === 1 && mongoose.isValidObjectId(id)) {
      await Certification.findByIdAndDelete(id);
    }
    memoryStore.certifications = memoryStore.certifications.filter((c) => !matchesRecordId(c, id));
    saveStoreToDisk();
    return res.json({ success: true, message: 'Certification deleted' });
  } catch (error: any) {
    return res.status(500).json({ success: false, message: error.message });
  }
};
