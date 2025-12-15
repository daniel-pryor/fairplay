import express, { type Request, type Response } from 'express';
import jwt from 'jsonwebtoken';
import { User } from '../models/User.js';
import { exchangeCodeForTokens, getSpotifyUser } from './spotify.js';

const router = express.Router();

// POST /api/auth/callback
// Called by frontend after Spotify redirects back with auth code

router.post('/callback', async (req: Request, res: Response): Promise<void> => {
  try {
    const { code } = req.body;
    if (!code) {
      res.status(400).json({ error: 'Authorization code required' });
      return;
    }

    // Step 1: Exchange code for tokens
    const tokens = await exchangeCodeForTokens(code);

    // Step 2: Get user info from Spotify
    const spotifyUser = await getSpotifyUser(tokens.access_token);

    // Step 3: Create or update user in database
    let user = await User.findOne({ spotifyId: spotifyUser.id });

    if (user) {
      user.email = spotifyUser.email;
      user.displayName = spotifyUser.display_name;
      const profileImage = spotifyUser.images[0]?.url;
      if (profileImage) {
        user.profileImage = profileImage;
      }
      user.spotifyAccessToken = tokens.access_token;
      user.spotifyRefreshToken = tokens.refresh_token;
      await user.save();
    } else {
      user = await User.create({
        email: spotifyUser.email,
        spotifyId: spotifyUser.id,
        displayName: spotifyUser.display_name,
        ...(spotifyUser.images[0]?.url && {
          profileImage: spotifyUser.images[0].url,
        }),
        spotifyAccessToken: tokens.access_token,
        spotifyRefreshToken: tokens.refresh_token,
      });
    }

    // Step 4: Generate JWT for our app
    const jwtSecret = process.env.JWT_SECRET;
    if (!jwtSecret) {
      throw new Error('JWT_SECRET not configured');
    }

    const token = jwt.sign({ userId: user._id.toString() }, jwtSecret, {
      expiresIn: '30d',
    });

    // Step 5: Return JWT and user info to frontend
    res.json({
      token,
      user: {
        id: user._id,
        email: user.email,
        displayName: user.displayName,
        profileImage: user.profileImage,
      },
    });
  } catch (error) {
    console.error('Auth callback error:', error);
    res.status(500).json({ error: 'Authentication failed' });
  }
});

// GET /api/auth/user
// Get current user info (protected route)
router.get('/user', async (req: Request, res: Response): Promise<void> => {
  try {
    // For now, we'll add auth middleware later
    res.json({ message: 'Protected route - will implement with middleware' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch user' });
  }
});

export default router;
