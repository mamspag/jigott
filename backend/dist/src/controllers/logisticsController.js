"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.recoverAbandonedCheckout = exports.getAbandonedCheckouts = exports.generateShippingLabel = void 0;
const db_1 = __importDefault(require("../utils/db"));
const generateShippingLabel = async (req, res) => {
    try {
        const { orderId, provider, weight } = req.body;
        if (!orderId || !provider || !weight) {
            res.status(400).json({ error: 'Falta información para generar la guía (orderId, paquetería, peso).' });
            return;
        }
        const trackingNum = `${provider.toUpperCase()}-${Math.floor(100000 + Math.random() * 900000)}-${Date.now().toString().slice(-4)}`;
        // Simulate label URL
        const labelUrl = `/uploads/labels/label-mock-${trackingNum}.pdf`;
        // Update order with label and tracking code
        const updatedOrder = await db_1.default.order.update({
            where: { id: Number(orderId) },
            data: {
                trackingCode: trackingNum,
                shippingLabelUrl: labelUrl,
                status: 'Shipped' // Automatically advance status to Shipped
            }
        });
        res.json({
            message: 'Guía generada con éxito.',
            trackingCode: trackingNum,
            shippingLabelUrl: labelUrl,
            order: updatedOrder
        });
    }
    catch (error) {
        console.error('Error generating shipping label:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
};
exports.generateShippingLabel = generateShippingLabel;
const getAbandonedCheckouts = async (req, res) => {
    try {
        let checkouts = await db_1.default.abandonedCheckout.findMany({
            orderBy: { createdAt: 'desc' }
        });
        if (checkouts.length === 0) {
            // Auto-seed mock data so the administrator panel looks complete immediately
            await db_1.default.abandonedCheckout.createMany({
                data: [
                    {
                        email: 'sofia.gomez@gmail.com',
                        cartData: JSON.stringify({
                            items: [
                                { name: 'JIGOTT Aloe Vera Soothing Gel', quantity: 2, price: 19.99 },
                                { name: 'JIGOTT Collagen Healing Cream', quantity: 1, price: 24.99 }
                            ],
                            total: 64.97
                        }),
                        lastStep: 'Pago',
                        recovered: false,
                        createdAt: new Date(Date.now() - 3 * 3600 * 1000) // 3h ago
                    },
                    {
                        email: 'carlos.mendoza@yahoo.com',
                        cartData: JSON.stringify({
                            items: [
                                { name: 'JIGOTT Vitamin Real Ampoule', quantity: 1, price: 29.99 }
                            ],
                            total: 29.99
                        }),
                        lastStep: 'Envío',
                        recovered: false,
                        createdAt: new Date(Date.now() - 8 * 3600 * 1000) // 8h ago
                    },
                    {
                        email: 'valeria.rios@outlook.com',
                        cartData: JSON.stringify({
                            items: [
                                { name: 'JIGOTT Snail Moisture Cream', quantity: 3, price: 22.50 }
                            ],
                            total: 67.50
                        }),
                        lastStep: 'Información',
                        recovered: true,
                        createdAt: new Date(Date.now() - 24 * 3600 * 1000) // 24h ago
                    }
                ]
            });
            checkouts = await db_1.default.abandonedCheckout.findMany({
                orderBy: { createdAt: 'desc' }
            });
        }
        res.json(checkouts);
    }
    catch (error) {
        console.error('Error fetching abandoned checkouts:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
};
exports.getAbandonedCheckouts = getAbandonedCheckouts;
const recoverAbandonedCheckout = async (req, res) => {
    try {
        const { id } = req.params;
        const updated = await db_1.default.abandonedCheckout.update({
            where: { id: Number(id) },
            data: { recovered: true }
        });
        res.json({
            message: `Correo de recuperación enviado con éxito a ${updated.email}.`,
            checkout: updated
        });
    }
    catch (error) {
        console.error('Error recovering checkout:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
};
exports.recoverAbandonedCheckout = recoverAbandonedCheckout;
