import mongoose, { Schema, Document } from 'mongoose';

export interface IService extends Document {
  title: string;
  description: string;
  icon: string;
  image?: string;
  features?: string[];
  createdAt: Date;
}

const ServiceSchema: Schema = new Schema({
  title: { type: String, required: true },
  description: { type: String, required: true },
  icon: { type: String, default: 'code' },
  image: { type: String, default: '' },
  features: { type: [String], default: [] },
  createdAt: { type: Date, default: Date.now }
});

export default (mongoose.models.Service as mongoose.Model<IService>) || mongoose.model<IService>('Service', ServiceSchema);
