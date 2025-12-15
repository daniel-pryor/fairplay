import express, { type Response } from 'express';
import { authenticate, type AuthRequest } from '../middleware/auth.js';
import { createCheckoutSession, stripe } from '../services/stripe.js';
import { Donation } from '../models/Donation.js';
import { ArtistStats } from '../models/ArtistStats.js';

const router = express.Router();

// POST /api/donations/checkout - Create Stripe checkout session
router.post(
  '/checkout',
  authenticate,
  async (req: AuthRequest, res: Response): Promise<void> => {
    try {
      const userId = req.userId;

      if (!userId) {
        res.status(401).json({ error: 'Not authenticated' });
        return;
      }

      const { artistId, artistName, amount } = req.body;

      if (!artistId || !artistName || !amount) {
        res.status(400).json({
          error: 'Missing required fields: artistId, artistName, amount',
        });
        return;
      }

      if (amount < 50) {
        res.status(400).json({
          error: 'Minimum donation amount is $0.50 (50 cents)',
        });
        return;
      }
      const session = await createCheckoutSession({
        artistId,
        artistName,
        amount,
        userId: userId.toString(),
      });

      res.json({ sessionId: session.id, url: session.url });
    } catch (error) {
      console.error('Create checkout error:', error);
      res.status(500).json({ error: 'Failed to create checkout session' });
    }
  },
);

// POST /api/donations/webhook - Handle Stripe webhooks
router.post('/webhook', async (req, res): Promise<void> => {
  const sig = req.headers['stripe-signature'];

  if (!sig) {
    res.status(400).send('Missing stripe-signature header');
    return;
  }

  // Handle case where header might be an array
  const signature = Array.isArray(sig) ? sig[0] : sig;

  if (!signature) {
    res.status(400).send('Invalid stripe-signature header');
    return;
  }
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;

  if (!webhookSecret) {
    console.error('STRIPE_WEBHOOK_SECRET not configured');
    res.status(500).send('Webhook secret not configured');
    return;
  }

  let event;

  try {
    event = stripe.webhooks.constructEvent(req.body, signature, webhookSecret);
  } catch (err: any) {
    console.error('Webhook signature verification failed:', err.message);
    res.status(400).send(`Webhook Error: ${err.message}`);
    return;
  }

  if (event.type === 'checkout.session.completed') {
    const session = event.data.object as any;
    const { userId, artistId, artistName } = session.metadata;
    const amount = session.amount_total!;

    // Skip if metadata is missing (test webhooks)
    if (!userId || !artistId || !artistName) {
      console.log('Skipping test webhook - missing metadata');
      res.json({ received: true });
      return;
    }

    try {
      // Get current stats to calculate stream count
      const stats = await ArtistStats.findOne({ userId, artistId });
      const streamCount = stats
        ? stats.totalValidStreams - stats.settledStreamCount
        : 0;

      // Create donation record
      await Donation.create({
        userId,
        artistId,
        artistName,
        amount,
        streamCount,
        stripePaymentIntentId: session.payment_intent as string,
        status: 'completed',
      });

      // Update settle strea count
      if (stats) {
        stats.settledStreamCount = stats.totalValidStreams;
        stats.lastSettledAt = new Date();
        await stats.save();
      }

      console.log(`Donation processed: ${artistName} - $${amount / 100}`);
    } catch (error) {
      console.error('Error processing donation:', error);
    }
  }

  res.json({ recieved: true });
});

export default router;
