import { Request, Response } from 'express';
import mongoose from 'mongoose';
import Message from '../models/Message.js';
import { memoryStore, saveStoreToDisk } from '../data/store.js';
import { toPlainObject, matchesRecordId } from '../utils/dbSync.js';

const normalizeMessage = (msg: any) => {
  const plain = toPlainObject(msg);
  const isRead = Boolean(plain?.isRead ?? plain?.read ?? false);
  return { ...plain, isRead, read: isRead };
};

export const createMessage = async (req: Request, res: Response) => {
  try {
    const { name, email, subject, message } = req.body;

    if (!name || !email || !subject || !message) {
      return res.status(400).json({ success: false, message: 'All fields are required' });
    }

    const newMessageData = {
      name,
      email,
      subject,
      message,
      isRead: false,
      read: false,
      createdAt: new Date(),
    };

    if (mongoose.connection.readyState === 1) {
      const created = await Message.create(newMessageData);
      const normalized = normalizeMessage(created);
      memoryStore.messages.unshift(normalized);
      saveStoreToDisk();
      return res.status(201).json({
        success: true,
        message: 'Thank you! Your message has been sent successfully.',
        data: normalized,
      });
    }

    const newMsg = { _id: 'msg_' + Date.now(), ...newMessageData };
    memoryStore.messages.unshift(newMsg);
    saveStoreToDisk();

    return res.status(201).json({
      success: true,
      message: 'Thank you! Your message has been sent successfully.',
      data: normalizeMessage(newMsg),
    });
  } catch (error: any) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const getMessages = async (req: Request, res: Response) => {
  try {
    if (mongoose.connection.readyState === 1) {
      const messages = await Message.find().sort({ createdAt: -1 });
      const normalized = messages.map(normalizeMessage);
      return res.json({ success: true, count: normalized.length, data: normalized });
    }
    const normalized = memoryStore.messages.map(normalizeMessage);
    return res.json({ success: true, count: normalized.length, data: normalized });
  } catch (error: any) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const toggleReadStatus = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { isRead } = req.body;

    if (mongoose.connection.readyState === 1 && mongoose.isValidObjectId(id)) {
      const existing = await Message.findById(id);
      if (existing) {
        const nextRead = typeof isRead === 'boolean' ? isRead : !existing.isRead;
        const updated = await Message.findByIdAndUpdate(id, { isRead: nextRead }, { new: true });
        if (updated) {
          const normalized = normalizeMessage(updated);
          const idx = memoryStore.messages.findIndex((m) => matchesRecordId(m, id));
          if (idx !== -1) memoryStore.messages[idx] = normalized;
          else memoryStore.messages.unshift(normalized);
          saveStoreToDisk();
          return res.json({ success: true, data: normalized, message: 'Message status updated' });
        }
      }
    }

    const idx = memoryStore.messages.findIndex((m) => matchesRecordId(m, id));
    if (idx !== -1) {
      const currentRead = Boolean(memoryStore.messages[idx].isRead ?? memoryStore.messages[idx].read ?? false);
      const nextRead = typeof isRead === 'boolean' ? isRead : !currentRead;
      memoryStore.messages[idx].isRead = nextRead;
      memoryStore.messages[idx].read = nextRead;
      saveStoreToDisk();
      return res.json({ success: true, data: normalizeMessage(memoryStore.messages[idx]), message: 'Message status updated' });
    }

    return res.status(404).json({ success: false, message: 'Message not found' });
  } catch (error: any) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const deleteMessage = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    if (mongoose.connection.readyState === 1 && mongoose.isValidObjectId(id)) {
      await Message.findByIdAndDelete(id);
    }
    memoryStore.messages = memoryStore.messages.filter((m) => !matchesRecordId(m, id));
    saveStoreToDisk();
    return res.json({ success: true, message: 'Message deleted' });
  } catch (error: any) {
    return res.status(500).json({ success: false, message: error.message });
  }
};
