# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

FairPlay is a web application that allows users to connect their Spotify account, play music through an in-app player, track listening stats per artist, and donate to artists based on play counts. Users can also unlock discounted merch based on listening milestones.

## Monorepo Structure

```
fairplay/
├── frontend/    # React + TypeScript + Vite
├── backend/     # Node.js + Express + TypeScript
└── shared/      # Shared types (if needed)
```

## Commands

### Frontend (from /frontend)
```bash
npm run dev      # Start dev server (default: localhost:5173)
npm run build    # Production build
npm run preview  # Preview production build
```

### Backend (from /backend)
```bash
npm run dev      # Start with nodemon
npm run build    # Compile TypeScript
npm start        # Run compiled JS
```

### Root (from /fairplay)
```bash
npm run dev      # Run frontend + backend concurrently
```

## Architecture

### Backend Structure
- **routes/** - Express route handlers (auth, streams, stats, donations, merch)
- **models/** - Mongoose schemas (User, Stream, ArtistStats, Donation, MerchItem, Order)
- **middleware/** - Auth middleware, error handling
- **services/** - External API integrations (Spotify, Stripe)

### Frontend Structure
- **components/** - React components organized by feature (player, stats, donations, merch)
- **hooks/** - Custom hooks (useSpotifyPlayer, useAuth, useStreamTracker)
- **contexts/** - React contexts (AuthContext, PlayerContext)
- **services/** - API client and external service helpers

## Key Integrations

- **Spotify Web Playback SDK** - Requires Premium account; handles in-app playback
- **Spotify Web API** - OAuth (PKCE flow), search, playlists, artist data
- **Stripe** - Checkout Sessions for donations and merch purchases; webhooks for payment confirmation
- **MongoDB Atlas** - Primary database

## Environment Variables

### Backend
- `MONGODB_URI` - MongoDB connection string
- `JWT_SECRET` - For signing auth tokens
- `SPOTIFY_CLIENT_ID` / `SPOTIFY_CLIENT_SECRET`
- `STRIPE_SECRET_KEY` / `STRIPE_WEBHOOK_SECRET`

### Frontend
- `VITE_API_URL` - Backend API URL
- `VITE_SPOTIFY_CLIENT_ID`
- `VITE_STRIPE_PUBLIC_KEY`

## Stream Tracking Logic

A stream is considered valid when playback duration reaches 30 seconds OR the full track duration (whichever is shorter). Stream events are logged to the backend and aggregated per artist per user.

---

## QUICK STATUS OVERVIEW

**Backend Progress:** 100% COMPLETE ✅✅✅
- ✅ Infrastructure & Database
- ✅ Authentication (Spotify OAuth + JWT)
- ✅ Stream Tracking (create + validate)
- ✅ Stats Routes
- ✅ Donations with Stripe (tested with webhooks)

**Frontend Progress:** 0% - Not Started ❌

**Next Up:** Build the frontend!
- Spotify authentication flow
- Music player with Spotify SDK
- Stream tracking UI
- Stats dashboard
- Donation/settle-up interface

---

## CURRENT STATUS (Updated 2024-12-15)

### ✅ Backend - COMPLETED

#### Infrastructure
- [x] Express server with TypeScript
- [x] MongoDB connection via Mongoose
- [x] Environment variables configured (.env)
- [x] CORS and JSON middleware
- [x] Health check endpoint (`GET /health`)

#### Models (MongoDB Schemas)
- [x] User - Stores user account and Spotify tokens
- [x] Stream - Tracks individual song plays
- [x] ArtistStats - Aggregates streams per artist (with settle-up logic)
- [x] Donation - Records donation transactions

#### Authentication
- [x] JWT middleware (`src/middleware/auth.ts`)
- [x] Spotify OAuth service (`src/routes/spotify.ts`)
- [x] Auth routes (`src/routes/auth.ts`)
  - [x] `POST /api/auth/callback` - Handle Spotify OAuth
  - [ ] `GET /api/auth/me` - Get current user (needs auth middleware added)

#### Stream Tracking
- [x] `POST /api/streams` - Create stream when song starts
- [x] `POST /api/streams/:id/validate` - Mark stream as valid after 30s
- [x] `GET /api/streams` - Get user's stream history
- [x] Helper function to update ArtistStats when stream validated
- [x] Routes registered in index.ts

#### Stats Routes
- [x] `GET /api/stats` - Get all artist stats for user
- [x] `GET /api/stats/:artistId` - Get stats for specific artist
- [x] Calculate unsettled streams: `totalValidStreams - settledStreamCount`
- [x] Routes registered in index.ts

#### Donations Routes
- [x] `npm install stripe` - Stripe dependency installed
- [x] Stripe CLI installed and configured
- [x] `POST /api/donations/checkout` - Create Stripe checkout session
- [x] `POST /api/donations/webhook` - Handle Stripe webhooks (tested!)
- [x] Routes registered in index.ts with raw body handling
- [x] Stripe service created with lazy loading (`src/services/stripe.ts`)
- [x] Webhook signature verification working
- [x] Donation processing and stats settlement working

---

## 🎉 BACKEND 100% COMPLETE!

All backend APIs are built and tested. Ready for frontend integration!

### ❌ Frontend - NOT STARTED

All frontend work remains to be done:
- React app structure
- Spotify login flow (PKCE)
- Spotify Web Playback SDK integration
- Stream tracking UI
- Artist stats display
- Donation/settle-up UI

---

## MVP ROADMAP TO COMPLETION

### Phase 1: Complete Backend (2-3 hours)

#### Step 1.1: Finish Streams Routes (30 min)
**File:** `backend/src/routes/streams.ts`

Add these two routes:

```typescript
// POST /api/streams/:id/validate
router.post('/:id/validate', authenticate, async (req: AuthRequest, res: Response): Promise<void> => {
  const userId = req.userId;
  if (!userId) {
    res.status(401).json({ error: 'User not authenticated' });
    return;
  }

  const { id } = req.params;
  const { durationMs } = req.body;

  // Validate durationMs >= 30000
  // Find stream by id and userId
  // Update stream.isValid = true, stream.durationMs
  // Call updateArtistStats()
});

// GET /api/streams
router.get('/', authenticate, async (req: AuthRequest, res: Response): Promise<void> => {
  const userId = req.userId;
  if (!userId) {
    res.status(401).json({ error: 'User not authenticated' });
    return;
  }

  // Find all valid streams for userId
  // Sort by playedAt desc
  // Return streams
});

// Helper function
async function updateArtistStats(userId, artistId, artistName, artistImage?) {
  // Find or create ArtistStats for userId + artistId
  // Increment totalValidStreams
  // Update lastPlayedAt
}

export default router;
```

Register route in `index.ts`:
```typescript
import streamsRoutes from './routes/streams.js';
app.use('/api/streams', streamsRoutes);
```

#### Step 1.2: Create Stats Routes (30 min)
**File:** `backend/src/routes/stats.ts`

```typescript
import express from 'express';
import { authenticate, AuthRequest } from '../middleware/auth.js';
import { ArtistStats } from '../models/ArtistStats.js';

const router = express.Router();

// GET /api/stats - Get all artist stats for current user
router.get('/', authenticate, async (req: AuthRequest, res: Response) => {
  const userId = req.userId;
  if (!userId) return res.status(401).json({ error: 'Not authenticated' });

  const stats = await ArtistStats.find({ userId }).sort({ totalValidStreams: -1 });

  // Calculate unsettled streams for each artist
  const enriched = stats.map(stat => ({
    ...stat.toObject(),
    unsettledStreams: stat.totalValidStreams - stat.settledStreamCount,
  }));

  res.json({ stats: enriched });
});

// GET /api/stats/:artistId - Get stats for specific artist
router.get('/:artistId', authenticate, async (req: AuthRequest, res: Response) => {
  const userId = req.userId;
  if (!userId) return res.status(401).json({ error: 'Not authenticated' });

  const { artistId } = req.params;
  const stat = await ArtistStats.findOne({ userId, artistId });

  if (!stat) {
    return res.status(404).json({ error: 'No stats found for this artist' });
  }

  res.json({
    ...stat.toObject(),
    unsettledStreams: stat.totalValidStreams - stat.settledStreamCount,
  });
});

export default router;
```

Register in `index.ts`:
```typescript
import statsRoutes from './routes/stats.js';
app.use('/api/stats', statsRoutes);
```

#### Step 1.3: Create Donations Routes with Stripe (1 hour)
**File:** `backend/src/services/stripe.ts`

```typescript
import Stripe from 'stripe';

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  apiVersion: '2024-11-20.acacia',
});

export const createCheckoutSession = async (params: {
  artistId: string;
  artistName: string;
  amount: number; // in cents
  userId: string;
}) => {
  const session = await stripe.checkout.sessions.create({
    payment_method_types: ['card'],
    line_items: [
      {
        price_data: {
          currency: 'usd',
          product_data: {
            name: `Donation to ${params.artistName}`,
          },
          unit_amount: params.amount,
        },
        quantity: 1,
      },
    ],
    mode: 'payment',
    success_url: `${process.env.FRONTEND_URL}/donations/success?session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${process.env.FRONTEND_URL}/donations/cancel`,
    metadata: {
      userId: params.userId,
      artistId: params.artistId,
      artistName: params.artistName,
    },
  });

  return session;
};

export { stripe };
```

**File:** `backend/src/routes/donations.ts`

```typescript
import express from 'express';
import { authenticate, AuthRequest } from '../middleware/auth.js';
import { createCheckoutSession, stripe } from '../services/stripe.js';
import { Donation } from '../models/Donation.js';
import { ArtistStats } from '../models/ArtistStats.js';

const router = express.Router();

// POST /api/donations/checkout - Create Stripe checkout session
router.post('/checkout', authenticate, async (req: AuthRequest, res: Response) => {
  const userId = req.userId;
  if (!userId) return res.status(401).json({ error: 'Not authenticated' });

  const { artistId, artistName, amount } = req.body; // amount in cents

  const session = await createCheckoutSession({
    artistId,
    artistName,
    amount,
    userId: userId.toString(),
  });

  res.json({ sessionId: session.id, url: session.url });
});

// POST /api/donations/webhook - Handle Stripe webhooks
router.post('/webhook', express.raw({ type: 'application/json' }), async (req, res) => {
  const sig = req.headers['stripe-signature']!;
  let event;

  try {
    event = stripe.webhooks.constructEvent(
      req.body,
      sig,
      process.env.STRIPE_WEBHOOK_SECRET!
    );
  } catch (err) {
    return res.status(400).send(`Webhook Error: ${err.message}`);
  }

  if (event.type === 'checkout.session.completed') {
    const session = event.data.object;
    const { userId, artistId, artistName } = session.metadata;
    const amount = session.amount_total!;

    // Get current stats to calculate stream count
    const stats = await ArtistStats.findOne({ userId, artistId });
    const streamCount = stats ? stats.totalValidStreams - stats.settledStreamCount : 0;

    // Create donation record
    await Donation.create({
      userId,
      artistId,
      artistName,
      amount,
      streamCount,
      stripePaymentIntentId: session.payment_intent,
      status: 'completed',
    });

    // Update settled stream count
    if (stats) {
      stats.settledStreamCount = stats.totalValidStreams;
      stats.lastSettledAt = new Date();
      await stats.save();
    }
  }

  res.json({ received: true });
});

export default router;
```

Register in `index.ts`:
```typescript
import donationsRoutes from './routes/donations.js';
app.use('/api/donations', donationsRoutes);
```

**Update .env:**
```env
STRIPE_SECRET_KEY=sk_test_...
STRIPE_WEBHOOK_SECRET=whsec_...
FRONTEND_URL=http://localhost:5173
```

#### Step 1.4: Install Dependencies & Test (15 min)
```bash
cd backend
npm install stripe
npm run dev
```

Test endpoints with curl/Postman:
- Health check works
- Auth flow works (after setting up Spotify app)
- Streams can be created (with JWT token)

---

### Phase 2: Frontend Basics (3-4 hours)

#### Step 2.1: Setup React App Structure (30 min)
```bash
cd frontend
mkdir -p src/{components,contexts,hooks,services,pages,types}
```

Create folder structure:
- `components/` - Reusable UI components
- `contexts/` - AuthContext, PlayerContext
- `hooks/` - Custom hooks
- `services/` - API calls
- `pages/` - Login, Dashboard, Stats, Donations
- `types/` - TypeScript interfaces

#### Step 2.2: Auth Flow (1 hour)
- Set up Spotify OAuth PKCE flow
- Create AuthContext to store JWT token
- Login page with "Login with Spotify" button
- Store token in localStorage
- Protected routes

#### Step 2.3: API Service Layer (30 min)
Create `src/services/api.ts`:
```typescript
const API_URL = import.meta.env.VITE_API_URL;

export const api = {
  auth: {
    callback: (code: string) => fetch(`${API_URL}/api/auth/callback`, { ... }),
  },
  streams: {
    create: (data) => fetch(`${API_URL}/api/streams`, { ... }),
    validate: (id, durationMs) => fetch(`${API_URL}/api/streams/${id}/validate`, { ... }),
  },
  stats: {
    getAll: () => fetch(`${API_URL}/api/stats`, { ... }),
  },
  donations: {
    createCheckout: (artistId, amount) => fetch(`${API_URL}/api/donations/checkout`, { ... }),
  },
};
```

#### Step 2.4: Spotify Playback SDK (1.5 hours)
- Load Spotify Web Playback SDK
- Create PlayerContext
- Initialize player when user logs in
- Handle play/pause/track changes
- Track playback position
- Call `/api/streams` on track start
- Call `/api/streams/:id/validate` after 30s

#### Step 2.5: Basic UI Pages (1 hour)
- Dashboard: Show player + current stats summary
- Stats page: List all artists with unsettled streams
- Donation page: Show amount owed per artist, "Settle Up" button

---

### Phase 3: Polish & Deploy (2-3 hours)

#### Step 3.1: Error Handling & Loading States
- Add loading spinners
- Error messages
- Toast notifications

#### Step 3.2: Styling
- Add basic CSS or Tailwind
- Make it look decent

#### Step 3.3: Deploy
- Backend: Deploy to Railway/Render/Fly.io
- Frontend: Deploy to Vercel/Netlify
- Set up production env variables
- Configure Stripe webhooks URL
- Test end-to-end

---

## TOTAL TIME ESTIMATE: 7-10 hours to working MVP

---

## SIMPLIFIED MVP SCOPE (MVP v0.1)

To get something working even faster, consider this minimal scope:

### Backend (3 hours)
✅ User authentication via Spotify
✅ Track streams (create + validate)
✅ Show artist stats
⏳ Donations with Stripe

### Frontend (4 hours)
- Login with Spotify
- Basic player (Spotify SDK)
- Track streams automatically
- Show stats per artist
- Settle up button (Stripe checkout)

**Everything else can wait:**
- ❌ Merch system (skip entirely for now)
- ❌ Advanced analytics
- ❌ Social features
- ❌ Mobile optimization

---

## NEXT IMMEDIATE STEPS

1. **Complete streams routes** (`/api/streams/:id/validate` + helper function)
2. **Create stats routes** (`/api/stats`)
3. **Create donations routes** with Stripe
4. **Test backend** with Postman/curl
5. **Start frontend** with Spotify auth
6. **Integrate player** and stream tracking
7. **Build stats UI** and settle-up flow
8. **Deploy and celebrate** 🎉
