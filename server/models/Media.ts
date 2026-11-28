import mongoose, { Schema, Document } from 'mongoose';

export interface IMedia extends Document {
  filename: string;
  mimeType: string;
  data: Buffer;
  size: number;
  createdAt: Date;
}

const MediaSchema: Schema = new Schema({
  filename: { type: String, required: true, unique: true, index: true },
  mimeType: { type: String, required: true, default: 'image/jpeg' },
  data: { type: Buffer, required: true },
  size: { type: Number, required: true, default: 0 },
  createdAt: { type: Date, default: Date.now },
});

export default (mongoose.models.Media as mongoose.Model<IMedia>) ||
  mongoose.model<IMedia>('Media', MediaSchema);
