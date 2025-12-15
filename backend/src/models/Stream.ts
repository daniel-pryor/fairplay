import mongoose, { Document, Schema, Types } from 'mongoose';

export interface IStream extends Document {
  userId: Types.ObjectId;
  trackId: string;
  trackName: string;
  artistId: string;
  artistName: string;
  albumName?: string;
  albumImage?: string;
  durationMs: number;
  playedAt: Date;
  isValid: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const streamSchema = new Schema<IStream>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    trackId: {
      type: String,
      required: true,
    },
    trackName: {
      type: String,
      required: true,
    },
    artistId: {
      type: String,
      required: true,
      index: true,
    },
    artistName: {
      type: String,
      required: true,
    },
    albumName: {
      type: String,
    },
    albumImage: {
      type: String,
    },
    durationMs: {
      type: Number,
      required: true,
    },
    playedAt: {
      type: Date,
      default: Date.now,
    },
    isValid: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  },
);

// Compound index for efficient queries
streamSchema.index({ userId: 1, playedAt: -1 });
streamSchema.index({ userId: 1, artistId: 1 });
streamSchema.index({ userId: 1, isValid: 1 });
streamSchema.index({ userId: 1, isValid: 1, artistId: 1 });

export const Stream = mongoose.model<IStream>('Stream', streamSchema);
