import mongoose, { Document, Schema, Types } from 'mongoose';

export interface IDonation extends Document {
  userId: Types.ObjectId;
  artistId: string;
  artistName: string;
  amount: number;
  streamCount: number;
  stripePaymentIntentId: string;
  status: 'pending' | 'completed' | 'failed';
  createdAt: Date;
  updatedAt: Date;
}

const donationSchema = new Schema<IDonation>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    artistId: {
      type: String,
      required: true,
    },
    artistName: {
      type: String,
      required: true,
    },
    amount: {
      type: Number,
      required: true,
    },
    streamCount: {
      type: Number,
      required: true,
    },
    stripePaymentIntentId: {
      type: String,
      required: true,
      unique: true,
    },
    status: {
      type: String,
      enum: ['pending', 'completed', 'failed'],
      default: 'pending',
    },
  },
  {
    timestamps: true,
  },
);

donationSchema.index({ userId: 1, artistId: 1 });

export const Donation = mongoose.model<IDonation>('Donation', donationSchema);
