import mongoose, { Document, Schema } from 'mongoose';

export interface IPet extends Document {
  name: string;
  breed: string;
  age: number;
  gender: 'male' | 'female';
  weight: number;
  species: 'dog' | 'cat' | 'bird' | 'rabbit' | 'other';
  vaccinationStatus: boolean;
  healthCondition: string;
  description: string;
  images: string[];
  status: 'available' | 'adopted' | 'pending';
  addedBy: mongoose.Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const petSchema = new Schema<IPet>(
  {
    name: { type: String, required: true, trim: true },
    breed: { type: String, required: true },
    age: { type: Number, required: true, min: 0 },
    gender: { type: String, enum: ['male', 'female'], required: true },
    weight: { type: Number, required: true },
    species: {
      type: String,
      enum: ['dog', 'cat', 'bird', 'rabbit', 'other'],
      required: true,
    },
    vaccinationStatus: { type: Boolean, default: false },
    healthCondition: { type: String, required: true },
    description: { type: String, required: true },
    images: [{ type: String }],
    status: {
      type: String,
      enum: ['available', 'adopted', 'pending'],
      default: 'available',
    },
    addedBy: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  },
  { timestamps: true }
);

export default mongoose.model<IPet>('Pet', petSchema);
