import mongoose, { Document, Schema, Types } from 'mongoose';

export interface IArtistStats extends Document {
  userId: Types.ObjectId;
  artistId: string;
  artistName: string;
  artistImage?: string;
  totalValidStreams: number;
  settledStreamCount: number;
  lastPlayedAt: Date;
  lastSettledAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const artistStatsSchema = new Schema<IArtistStats>(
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
    artistImage: {
      type: String,
    },
    totalValidStreams: {
      type: Number,
      default: 0,
    },
    settledStreamCount: {
      type: Number,
      default: 0,
    },
    lastPlayedAt: {
      type: Date,
      required: true,
    },
    lastSettledAt: {
      type: Date,
    },
  },
  {
    timestamps: true,
  },
);

// Ensure one stats document per user per artist
artistStatsSchema.index({ userId: 1, artistId: 1 }, { unique: true });

export const ArtistStats = mongoose.model<IArtistStats>(
  'ArtistStats',
  artistStatsSchema,
);
