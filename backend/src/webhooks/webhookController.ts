import { Request, Response } from 'express';
// import stripe from 'stripe'; // to be added later

export const handleStripeWebhook = async (req: Request, res: Response) => {
  const sig = req.headers['stripe-signature'];
  
  // const endpointSecret = process.env.STRIPE_WEBHOOK_SECRET;
  
  try {
    // let event = stripe.webhooks.constructEvent(req.body, sig, endpointSecret);
    
    // Switch on event type (e.g. checkout.session.completed)
    // Update Order OMS status via OMSService
    
    res.json({ received: true });
  } catch (err) {
    res.status(400).send(`Webhook Error`);
  }
};

export const handleMercadoPagoWebhook = async (req: Request, res: Response) => {
  // Logic to handle MercadoPago IPN or Webhooks
  res.json({ received: true });
};
