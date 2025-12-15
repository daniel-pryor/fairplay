import Stripe from 'stripe';

let stripeInstance: Stripe | null = null;

function getStripe(): Stripe {
  if (!stripeInstance) {
    const stripeSecretKey = process.env.STRIPE_SECRET_KEY;

    if (!stripeSecretKey) {
      throw new Error('STRIPE_SECRET_KEY not configured in .env');
    }

    stripeInstance = new Stripe(stripeSecretKey, {
      apiVersion: '2025-11-17.clover',
    });
  }

  return stripeInstance;
}

export const createCheckoutSession = async (params: {
  artistId: string;
  artistName: string;
  amount: number;
  userId: string;
}) => {
  const stripe = getStripe();
  const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:5173';

  const session = await stripe.checkout.sessions.create({
    payment_method_types: ['card'],
    line_items: [
      {
        price_data: {
          currency: 'usd',
          product_data: {
            name: `Donation to ${params.artistName}`,
            description: `Support ${params.artistName} 
through FairPlay`,
          },
          unit_amount: params.amount,
        },
        quantity: 1,
      },
    ],
    mode: 'payment',
    success_url: `${frontendUrl}/donations/success?sessio
n_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${frontendUrl}/donations/cancel`,
    metadata: {
      userId: params.userId,
      artistId: params.artistId,
      artistName: params.artistName,
    },
  });

  return session;
};

export const stripe = {
  get instance() {
    return getStripe();
  },
  webhooks: {
    constructEvent: (payload: string | Buffer, sig: string, secret: string) => {
      return getStripe().webhooks.constructEvent(payload, sig, secret);
    },
  },
};
