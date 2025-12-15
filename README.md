# FairPlay

A web application that allows music fans to track their Spotify listening, see stats per artist, and directly support artists through donations based on their play counts.

## <� What is FairPlay?

FairPlay bridges the gap between streaming and fair artist compensation by:

- Tracking your Spotify plays in real-time
- Showing you exactly which artists you listen to most
- Letting you "settle up" with artists through direct donations
- Calculating suggested donation amounts based on your actual listening

Think of it as transparent, listener-driven artist support.

## =� Tech Stack

### Backend

- **Runtime:** Node.js with TypeScript
- **Framework:** Express
- **Database:** MongoDB Atlas (Mongoose ODM)
- **Authentication:** Spotify OAuth + JWT
- **Payments:** Stripe Checkout + Webhooks
- **Dev Tools:** tsx (TypeScript runner)

### Frontend (Planned)

- **Framework:** React 19 with TypeScript
- **Build Tool:** Vite
- **Player:** Spotify Web Playback SDK
- **Styling:** TBD

## =' Setup Instructions

### Prerequisites

- Node.js 18+ and npm
- MongoDB Atlas account (free tier works)
- Spotify Developer account
- Stripe account (test mode)

### Backend Setup

1. **Clone and install:**

   ```bash
   cd backend
   npm install
   ```

2. **Create `.env` file:**

   ```env
   PORT=3000
   MONGODB_URI=mongodb+srv://your_connection_string
   JWT_SECRET=your_random_secret_key

   SPOTIFY_CLIENT_ID=your_spotify_client_id
   SPOTIFY_CLIENT_SECRET=your_spotify_client_secret
   SPOTIFY_REDIRECT_URI=http://localhost:5173/callback

   STRIPE_SECRET_KEY=sk_test_your_stripe_key
   STRIPE_WEBHOOK_SECRET=whsec_your_webhook_secret
   FRONTEND_URL=http://localhost:5173
   ```

3. **Get your credentials:**

   - **MongoDB:** Create cluster at [mongodb.com/cloud/atlas](https://mongodb.com/cloud/atlas)
   - **Spotify:** Create app at [developer.spotify.com/dashboard](https://developer.spotify.com/dashboard)
   - **Stripe:** Get keys at [dashboard.stripe.com/test/apikeys](https://dashboard.stripe.com/test/apikeys)

4. **Run the server:**

   ```bash
   npm run dev
   ```

5. **Set up Stripe webhooks (development):**

   ```bash
   # Install Stripe CLI
   brew install stripe/stripe-cli/stripe

   # Login
   stripe login

   # Forward webhooks to localhost
   stripe listen --forward-to localhost:3000/api/donations/webhook
   ```

   Copy the webhook secret (`whsec_...`) to your `.env` file.

### Frontend Setup (Coming Soon)

```bash
cd frontend
npm install
npm run dev
```

### Test the Backend

```bash
# Health check
curl http://localhost:3000/health

# Test webhook (with Stripe CLI running)
stripe trigger checkout.session.completed
```

## > Contributing

This is currently a personal project, but feedback and suggestions are welcome!
