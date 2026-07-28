"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.handleMercadoPagoWebhook = exports.handleStripeWebhook = void 0;
// import stripe from 'stripe'; // to be added later
const handleStripeWebhook = async (req, res) => {
    const sig = req.headers['stripe-signature'];
    // const endpointSecret = process.env.STRIPE_WEBHOOK_SECRET;
    try {
        // let event = stripe.webhooks.constructEvent(req.body, sig, endpointSecret);
        // Switch on event type (e.g. checkout.session.completed)
        // Update Order OMS status via OMSService
        res.json({ received: true });
    }
    catch (err) {
        res.status(400).send(`Webhook Error`);
    }
};
exports.handleStripeWebhook = handleStripeWebhook;
const handleMercadoPagoWebhook = async (req, res) => {
    // Logic to handle MercadoPago IPN or Webhooks
    res.json({ received: true });
};
exports.handleMercadoPagoWebhook = handleMercadoPagoWebhook;
