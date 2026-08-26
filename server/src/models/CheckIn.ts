import mongoose, { Schema, Document } from 'mongoose';

export interface ICheckIn extends Document {
  _id: mongoose.Types.ObjectId;
  habitId: mongoose.Types.ObjectId;
  localDate: string; // Stored strictly as 'YYYY-MM-DD' String
  createdAt: Date;
}

const CheckInSchema = new Schema<ICheckIn>(
  {
    habitId: { type: Schema.Types.ObjectId, ref: 'Habit', required: true, index: true },
    localDate: { type: String, required: true, trim: true },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

// Compound unique index enforcing exactly one check-in per habit per local calendar day
CheckInSchema.index({ habitId: 1, localDate: 1 }, { unique: true });

export const CheckIn = mongoose.model<ICheckIn>('CheckIn', CheckInSchema);
