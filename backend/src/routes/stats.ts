import express, { type Response } from 'express';
import { authenticate, type AuthRequest } from '../middleware/auth.js';
import { ArtistStats } from '../models/ArtistStats.js';

const router = express.Router();

// GET /api/stats - Get all artist stats for current user
router.get(
  '/',
  authenticate,
  async (req: AuthRequest, res: Response): Promise<void> => {
    try {
      const userId = req.userId;

      if (!userId) {
        res.status(401).json({ error: 'Not authenticated' });
        return;
      }

      const stats = await ArtistStats.find({ userId }).sort({
        totalValidStreams: -1,
      });

      // Calculate unsettled streams for each artist
      const enriched = stats.map((stat) => ({
        ...stat.toObject(),
        unsettledStreams: stat.totalValidStreams - stat.settledStreamCount,
      }));

      res.json({ stats: enriched });
    } catch (error) {
      console.error('Get stats error:', error);
      res.status(500).json({ error: 'Failed to fetch stats' });
    }
  },
);

// GET /api/stats/:artistId - Get stats for specific artist
router.get(
  '/:artistId',
  authenticate,
  async (req: AuthRequest, res: Response): Promise<void> => {
    try {
      const userId = req.userId;

      if (!userId) {
        res.status(401).json({ error: 'Not authenticated' });
        return;
      }

      const { artistId } = req.params;

      if (!artistId) {
        res.status(400).json({ error: 'Artist ID required' });
        return;
      }

      const stat = await ArtistStats.findOne({ userId, artistId });

      if (!stat) {
        res.status(404).json({ error: 'No stats found for this artist' });
        return;
      }

      res.json({
        ...stat.toObject(),
        unsettledStreams: stat.totalValidStreams - stat.settledStreamCount,
      });
    } catch (error) {
      console.error('Get artist stats error:', error);
      res.status(500).json({ error: 'Failed to fetch artist stats' });
    }
  },
);

export default router;
