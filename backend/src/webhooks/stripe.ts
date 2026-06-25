import { Router, Request, Response } from 'express';
import Stripe from 'stripe';
import prisma from '../utils/db';

const router = Router();
const stripe = new Stripe(process.env.STRIPE_SECRET_KEY || 'sk_test_fallback', {
  apiVersion: '2025-01-27.acacia' as any,
});
const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET || 'whsec_fallback';

router.post('/', async (req: Request, res: Response): Promise<void> => {
  const sig = req.headers['stripe-signature'];

  let event;
  try {
    // req.body must be raw buffer here
    event = stripe.webhooks.constructEvent(req.body, sig as string, webhookSecret);
  } catch (err: any) {
    console.error(`Webhook Error: ${err.message}`);
    res.status(400).send(`Webhook Error: ${err.message}`);
    return;
  }

  // Handle the checkout.session.completed event
  if (event.type === 'checkout.session.completed') {
    const session = event.data.object as any;
    try {
      // Find order by stripeSessionId and update status
      const order = await prisma.order.findFirst({
        where: { stripeSessionId: session.id },
      });

      if (order) {
        await prisma.order.update({
          where: { id: order.id },
          data: { status: 'Paid' },
        });
        console.log(`Order ${order.id} marked as Paid`);
      }
    } catch (err) {
      console.error('Error updating order:', err);
    }
  }

  // Return a 200 response to acknowledge receipt of the event
  res.json({ received: true });
});

export default router;
