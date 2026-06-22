import mongoose, { Document, Schema } from 'mongoose';

export interface IAdoptionRequest extends Document {
  user: mongoose.Types.ObjectId;
  pet: mongoose.Types.ObjectId;
  reason: string;
  experience: string;
  hasOtherPets: boolean;
  otherPetsDetail?: string;
  livingSituation: string;
  status: 'pending' | 'approved' | 'rejected';
  reviewedBy?: mongoose.Types.ObjectId;
  reviewNotes?: string;
  createdAt: Date;
  updatedAt: Date;
}

const adoptionRequestSchema = new Schema<IAdoptionRequest>(
  {
    user: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    pet: { type: Schema.Types.ObjectId, ref: 'Pet', required: true },
    reason: { type: String, required: true },
    experience: { type: String, required: true },
    hasOtherPets: { type: Boolean, default: false },
    otherPetsDetail: { type: String },
    livingSituation: { type: String, required: true },
    status: {
      type: String,
      enum: ['pending', 'approved', 'rejected'],
      default: 'pending',
    },
    reviewedBy: { type: Schema.Types.ObjectId, ref: 'User' },
    reviewNotes: { type: String },
  },
  { timestamps: true }
);

export default mongoose.model<IAdoptionRequest>('AdoptionRequest', adoptionRequestSchema);
