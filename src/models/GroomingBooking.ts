import mongoose, { Document, Schema } from 'mongoose';

export interface IGroomingBooking extends Document {
  user: mongoose.Types.ObjectId;
  petName: string;
  petSpecies: string;
  petBreed: string;
  serviceType: 'bathing' | 'hair-cutting' | 'nail-trimming' | 'full-grooming';
  date: Date;
  timeSlot: string;
  notes?: string;
  status: 'pending' | 'confirmed' | 'completed' | 'cancelled';
  price: number;
  createdAt: Date;
  updatedAt: Date;
}

const groomingBookingSchema = new Schema<IGroomingBooking>(
  {
    user: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    petName: { type: String, required: true },
    petSpecies: { type: String, required: true },
    petBreed: { type: String, required: true },
    serviceType: {
      type: String,
      enum: ['bathing', 'hair-cutting', 'nail-trimming', 'full-grooming'],
      required: true,
    },
    date: { type: Date, required: true },
    timeSlot: { type: String, required: true },
    notes: { type: String },
    status: {
      type: String,
      enum: ['pending', 'confirmed', 'completed', 'cancelled'],
      default: 'pending',
    },
    price: { type: Number, required: true },
  },
  { timestamps: true }
);

export default mongoose.model<IGroomingBooking>('GroomingBooking', groomingBookingSchema);
