"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.placeOrder = exports.getMyOrders = exports.createCheckoutSession = void 0;
const stripe_1 = __importDefault(require("stripe"));
const db_1 = __importDefault(require("../utils/db"));
const stripe = new stripe_1.default(process.env.STRIPE_SECRET_KEY || 'sk_test_fallback', {
    apiVersion: '2025-01-27.acacia',
});
const createCheckoutSession = async (req, res) => {
    try {
        const userId = req.user?.userId;
        const { items, couponCode } = req.body;
        // items should be [{ variantId, quantity }]
        if (!items || items.length === 0) {
            res.status(400).json({ error: 'Cart is empty' });
            return;
        }
        let subtotal = 0;
        const orderItemsData = [];
        const lineItems = [];
        for (const item of items) {
            const variant = await db_1.default.productVariant.findUnique({
                where: { id: item.variantId },
                include: { product: true }
            });
            if (!variant)
                continue;
            const price = Number(variant.price);
            subtotal += price * item.quantity;
            orderItemsData.push({
                variantId: variant.id,
                quantity: item.quantity,
                priceAtPurchase: price,
            });
            lineItems.push({
                price_data: {
                    currency: 'usd',
                    product_data: {
                        name: `${variant.product.name} - ${variant.title}`,
                        images: variant.imageUrl ? [variant.imageUrl] : [],
                    },
                    unit_amount: Math.round(price * 100),
                },
                quantity: item.quantity,
            });
        }
        // Apply simple mock discount logic if coupon is provided (could verify DB)
        let discount = 0;
        if (couponCode) {
            const coupon = await db_1.default.coupon.findUnique({ where: { code: couponCode } });
            if (coupon && coupon.isActive) {
                if (coupon.discountType === 'PERCENTAGE') {
                    discount = subtotal * (Number(coupon.value) / 100);
                }
                else {
                    discount = Number(coupon.value);
                }
            }
        }
        const total = subtotal - discount;
        const isMockStripe = !process.env.STRIPE_SECRET_KEY || process.env.STRIPE_SECRET_KEY === 'sk_test_fallback';
        let sessionUrl = '';
        let sessionId = '';
        if (isMockStripe) {
            sessionId = 'mock_session_' + Date.now();
            sessionUrl = `${process.env.FRONTEND_URL || 'http://localhost:3000'}/checkout/success?session_id=${sessionId}`;
        }
        else {
            const session = await stripe.checkout.sessions.create({
                payment_method_types: ['card'],
                line_items: lineItems,
                mode: 'payment',
                success_url: `${process.env.FRONTEND_URL || 'http://localhost:3000'}/checkout/success?session_id={CHECKOUT_SESSION_ID}`,
                cancel_url: `${process.env.FRONTEND_URL || 'http://localhost:3000'}/cart`,
            });
            sessionId = session.id;
            sessionUrl = session.url;
        }
        const order = await db_1.default.order.create({
            data: {
                userId: userId || null,
                status: isMockStripe ? 'Paid' : 'Pending',
                subtotal,
                discount,
                total,
                stripeSessionId: sessionId,
                items: {
                    create: orderItemsData,
                },
            },
        });
        res.status(200).json({ url: sessionUrl, orderId: order.id });
    }
    catch (error) {
        console.error('Error creating checkout session:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
};
exports.createCheckoutSession = createCheckoutSession;
const getMyOrders = async (req, res) => {
    try {
        const userId = req.user.userId;
        const orders = await db_1.default.order.findMany({
            where: { userId },
            include: {
                items: {
                    include: { variant: { include: { product: true } } },
                },
            },
            orderBy: { createdAt: 'desc' },
        });
        res.status(200).json(orders);
    }
    catch (error) {
        console.error('Error fetching orders:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
};
exports.getMyOrders = getMyOrders;
const placeOrder = async (req, res) => {
    try {
        const userId = req.user?.userId;
        const { items, couponCode, shippingAddress, paymentMethod } = req.body;
        if (!items || items.length === 0) {
            res.status(400).json({ error: 'Cart is empty' });
            return;
        }
        let subtotal = 0;
        const orderItemsData = [];
        for (const item of items) {
            const variant = await db_1.default.productVariant.findUnique({
                where: { id: item.variantId },
            });
            if (!variant)
                continue;
            const price = Number(variant.price);
            subtotal += price * item.quantity;
            orderItemsData.push({
                variantId: variant.id,
                quantity: item.quantity,
                priceAtPurchase: price,
            });
        }
        let discount = 0;
        if (couponCode) {
            const coupon = await db_1.default.coupon.findUnique({ where: { code: couponCode } });
            if (coupon && coupon.isActive) {
                discount = coupon.discountType === 'PERCENTAGE'
                    ? subtotal * (Number(coupon.value) / 100)
                    : Number(coupon.value);
            }
        }
        const total = subtotal - discount;
        const order = await db_1.default.order.create({
            data: {
                userId: userId || null,
                status: 'Paid', // Simulated payment success
                subtotal,
                discount,
                total,
                shippingAddress: JSON.stringify(shippingAddress),
                paymentMethod,
                items: {
                    create: orderItemsData,
                },
            },
        });
        res.status(201).json({ orderId: order.id, message: 'Order placed successfully' });
    }
    catch (error) {
        console.error('Error placing order:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
};
exports.placeOrder = placeOrder;
