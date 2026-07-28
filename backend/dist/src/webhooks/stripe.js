"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const stripe_1 = __importDefault(require("stripe"));
const db_1 = __importDefault(require("../utils/db"));
const router = (0, express_1.Router)();
const stripe = new stripe_1.default(process.env.STRIPE_SECRET_KEY || 'sk_test_fallback', {
    apiVersion: '2025-01-27.acacia',
});
const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET || 'whsec_fallback';
router.post('/', async (req, res) => {
    const sig = req.headers['stripe-signature'];
    let event;
    try {
        // req.body must be raw buffer here
        event = stripe.webhooks.constructEvent(req.body, sig, webhookSecret);
    }
    catch (err) {
        console.error(`Webhook Error: ${err.message}`);
        res.status(400).send(`Webhook Error: ${err.message}`);
        return;
    }
    // Handle the checkout.session.completed event
    if (event.type === 'checkout.session.completed') {
        const session = event.data.object;
        try {
            // Find order by stripeSessionId and update status
            const order = await db_1.default.order.findFirst({
                where: { stripeSessionId: session.id },
            });
            if (order) {
                await db_1.default.order.update({
                    where: { id: order.id },
                    data: { status: 'Paid' },
                });
                console.log(`Order ${order.id} marked as Paid`);
            }
        }
        catch (err) {
            console.error('Error updating order:', err);
        }
    }
    // Return a 200 response to acknowledge receipt of the event
    res.json({ received: true });
});
exports.default = router;
