import mongoose, { Document, Schema } from 'mongoose';

export interface IUser extends Document {
  email: string;
  spotifyId: string;
  spotifyAccessToken?: string;
  spotifyRefreshToken?: string;
  displayName?: string;
  profileImage?: string;
  createdAt: Date;
  updatedAt: Date;
}

const userSchema = new Schema<IUser>(
  {
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    spotifyId: {
      type: String,
      required: true,
      unique: true,
    },
    spotifyAccessToken: {
      type: String,
    },
    spotifyRefreshToken: {
      type: String,
    },
    displayName: {
      type: String,
    },
    profileImage: {
      type: String,
    },
  },
  {
    timestamps: true, // Automatically creates createdAt and updatedAt
  },
);

export const User = mongoose.model<IUser>('User', userSchema);
