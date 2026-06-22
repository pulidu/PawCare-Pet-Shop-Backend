import mongoose, { Document, Schema } from 'mongoose';

export interface IBoardingReservation extends Document {
  user: mongoose.Types.ObjectId;
  petName: string;
  petSpecies: string;
  petBreed: string;
  petAge: number;
  checkIn: Date;
  checkOut: Date;
  roomType: 'standard' | 'deluxe' | 'suite';
  specialInstructions?: string;
  status: 'pending' | 'confirmed' | 'checked-in' | 'checked-out' | 'cancelled';
  totalPrice: number;
  createdAt: Date;
  updatedAt: Date;
}

const boardingReservationSchema = new Schema<IBoardingReservation>(
  {
    user: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    petName: { type: String, required: true },
    petSpecies: { type: String, required: true },
    petBreed: { type: String, required: true },
    petAge: { type: Number, required: true },
    checkIn: { type: Date, required: true },
    checkOut: { type: Date, required: true },
    roomType: {
      type: String,
      enum: ['standard', 'deluxe', 'suite'],
      required: true,
    },
    specialInstructions: { type: String },
    status: {
      type: String,
      enum: ['pending', 'confirmed', 'checked-in', 'checked-out', 'cancelled'],
      default: 'pending',
    },
    totalPrice: { type: Number, required: true },
  },
  { timestamps: true }
);

export default mongoose.model<IBoardingReservation>('BoardingReservation', boardingReservationSchema);
