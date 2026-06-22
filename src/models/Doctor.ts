import mongoose, { Document, Schema } from 'mongoose';

export interface IDoctor extends Document {
  name: string;
  qualification: string;
  experience: number;
  specialization: string;
  profilePhoto?: string;
  bio: string;
  email: string;
  phone: string;
  isAvailable: boolean;
  consultationFee: number;
  availableDays: string[];
  availableSlots: { day: string; start: string; end: string }[];
  createdAt: Date;
  updatedAt: Date;
}

const doctorSchema = new Schema<IDoctor>(
  {
    name: { type: String, required: true, trim: true },
    qualification: { type: String, required: true },
    experience: { type: Number, required: true, min: 0 },
    specialization: { type: String, required: true },
    profilePhoto: { type: String },
    bio: { type: String, required: true },
    email: { type: String, required: true },
    phone: { type: String, required: true },
    isAvailable: { type: Boolean, default: true },
    consultationFee: { type: Number, default: 0 },
    availableDays: [{ type: String }],
    availableSlots: [
      {
        day: { type: String },
        start: { type: String },
        end: { type: String },
        _id: false,
      },
    ],
  },
  { timestamps: true }
);

export default mongoose.model<IDoctor>('Doctor', doctorSchema);
