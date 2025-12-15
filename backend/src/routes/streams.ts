import express, { type Response } from 'express';
import { authenticate, type AuthRequest } from '../middleware/auth.js';
import { Stream } from '../models/Stream.js';
import { ArtistStats } from '../models/ArtistStats.js';
import type { Types } from 'mongoose';

const router = express.Router();

// POST /api/streams
// Create a new stream when user starts playing a song
router.post(
  '/',
  authenticate,
  async (req: AuthRequest, res: Response): Promise<void> => {
    try {
      const userId = req.userId;

      if (!userId) {
        res.status(401).json({ error: 'User not authenticated' });
        return;
      }

      const {
        trackId,
        trackName,
        artistId,
        artistName,
        albumName,
        albumImage,
      } = req.body;

      // Validate required fields
      if (!trackId || !trackName || !artistId || !artistName) {
        res.status(400).json({
          error:
            'Missing required fields: trackId, trackName, artistId, artistName',
        });
        return;
      }

      // Create stream record
      const stream = await Stream.create({
        userId,
        trackId,
        trackName,
        artistId,
        artistName,
        albumName,
        albumImage,
        durationMs: 0,
        playedAt: new Date(),
        isValid: false, // Will be set to true when validated
      });

      res.status(201).json({
        streamId: stream._id,
        message: 'Stream started',
      });
    } catch (error) {
      console.error('Create stream error:', error);
      res.status(500).json({ error: 'Failed to create stream' });
    }
  },
);

// POST /api/streams/:id/validate
// Mark stream as valid when it reaches 30s or completes

router.post(
  '/:id/validate',
  authenticate,
  async (req: AuthRequest, res: Response): Promise<void> => {
    try {
      const userId = req.userId;
      if (!userId) {
        res.status(401).json({ error: 'User not authenticated' });
        return;
      }

      const { id } = req.params;
      const { durationMs } = req.body;

      if (!durationMs || durationMs < 0) {
        res.status(400).json({ error: 'Valid durationMs required' });
        return;
      }

      if (!id) {
        res.status(400).json({ error: 'Stream ID required' });
        return;
      }

      // Find stream and verify it belongs to this user
      const stream = await Stream.findOne({ _id: id, userId });

      if (!stream) {
        res.status(404).json({ error: 'Stream not found' });
        return;
      }

      // Check if already validated
      if (stream.isValid) {
        res.status(400).json({ error: 'Stream already validated' });
        return;
      }

      // Validate: must be 30s+ OR full track (whichever is shorter)
      const MIN_DURATION = 30000; // 30 seconds in ms
      if (durationMs < MIN_DURATION) {
        res.status(400).json({
          error: 'Stream duration too short (minimum 30s)',
        });
        return;
      }

      // Mark stream as valid
      stream.isValid = true;
      stream.durationMs = durationMs;
      await stream.save();

      // Update artist stats
      await updateArtistStats(
        userId,
        stream.artistId,
        stream.artistName,
        stream.albumImage,
      );

      res.json({
        message: 'Stream validated',
        streamId: stream._id,
      });
    } catch (error) {
      console.error('Validate stream error:', error);
      res.status(500).json({ error: 'Failed to validate stream' });
    }
  },
);

// GET /api/streams
// Get user's stream history (optional - for debugging/analytics)
router.get(
  '/',
  authenticate,
  async (req: AuthRequest, res: Response): Promise<void> => {
    try {
      const userId = req.userId;

      if (!userId) {
        res.status(401).json({ error: 'User not authenticated' });
        return;
      }

      const limit = parseInt(req.query.limit as string) || 50;

      const streams = await Stream.find({ userId, isValid: true })
        .sort({ playedAt: -1 })
        .limit(limit);

      res.json({ streams });
    } catch (error) {
      console.error('Get streams error:', error);
      res.status(500).json({ error: 'Failed to fetch streams' });
    }
  },
);

async function updateArtistStats(
  userId: Types.ObjectId,
  artistId: string,
  artistName: string,
  artistImage?: string,
) {
  // Find or create artist stats for this user
  let stats = await ArtistStats.findOne({ userId, artistId });

  if (stats) {
    // Update existing stats
    stats.totalValidStreams += 1;
    stats.lastPlayedAt = new Date();
    if (artistImage && !stats.artistImage) {
      stats.artistImage = artistImage;
    }
    await stats.save();
  } else {
    // Create new stats
    await ArtistStats.create({
      userId,
      artistId,
      artistName,
      ...(artistImage && { artistImage }),
      totalValidStreams: 1,
      settledStreamCount: 0,
      lastPlayedAt: new Date(),
    });
  }
}

export default router;
