"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.createDraftOrder = exports.captureOrderPayment = exports.refundOrder = exports.updateProduct = exports.getProductById = exports.createProduct = exports.createCoupon = exports.getCoupons = exports.updateOrderStatus = exports.getOrders = void 0;
const db_1 = __importDefault(require("../utils/db"));
const getOrders = async (req, res) => {
    try {
        const orders = await db_1.default.order.findMany({
            include: { user: true, items: { include: { variant: { include: { product: true } } } } },
            orderBy: { createdAt: 'desc' }
        });
        res.json(orders);
    }
    catch (error) {
        res.status(500).json({ error: 'Internal server error' });
    }
};
exports.getOrders = getOrders;
const updateOrderStatus = async (req, res) => {
    try {
        const { id } = req.params;
        const { status } = req.body;
        const order = await db_1.default.order.update({
            where: { id: Number(id) },
            data: { status }
        });
        res.json(order);
    }
    catch (error) {
        res.status(500).json({ error: 'Internal server error' });
    }
};
exports.updateOrderStatus = updateOrderStatus;
// Coupons
const getCoupons = async (req, res) => {
    try {
        const coupons = await db_1.default.coupon.findMany();
        res.json(coupons);
    }
    catch (error) {
        res.status(500).json({ error: 'Internal server error' });
    }
};
exports.getCoupons = getCoupons;
const createCoupon = async (req, res) => {
    try {
        const { code, discountType, value, expiresAt } = req.body;
        const coupon = await db_1.default.coupon.create({
            data: { code, discountType, value, expiresAt }
        });
        res.status(201).json(coupon);
    }
    catch (error) {
        res.status(500).json({ error: 'Internal server error' });
    }
};
exports.createCoupon = createCoupon;
// Products 
const createProduct = async (req, res) => {
    try {
        const { name, description, slug, category, isActive, variants, images } = req.body;
        // Auto-generate slug if not provided
        const generatedSlug = slug || name
            .toLowerCase()
            .trim()
            .replace(/[^a-z0-9]+/g, '-')
            .replace(/(^-|-$)+/g, '');
        const product = await db_1.default.product.create({
            data: {
                name,
                description,
                slug: generatedSlug,
                category,
                isActive: isActive !== undefined ? isActive : true,
                images: images || null,
                variants: {
                    create: variants && Array.isArray(variants) ? variants.map((v) => ({
                        sku: v.sku,
                        title: v.title || 'Standard',
                        price: Number(v.price),
                        compareAtPrice: v.compareAtPrice ? Number(v.compareAtPrice) : null,
                        stock: Number(v.stock),
                        imageUrl: v.imageUrl || null
                    })) : []
                }
            },
            include: {
                variants: true
            }
        });
        res.status(201).json(product);
    }
    catch (error) {
        console.error('Error creating product:', error);
        if (error.code === 'P2002') {
            res.status(400).json({ error: 'El nombre o el identificador (slug) del producto ya está en uso.' });
            return;
        }
        res.status(500).json({ error: 'Internal server error' });
    }
};
exports.createProduct = createProduct;
const getProductById = async (req, res) => {
    try {
        const { id } = req.params;
        const product = await db_1.default.product.findUnique({
            where: { id: Number(id) },
            include: { variants: true }
        });
        if (!product) {
            res.status(404).json({ error: 'Product not found' });
            return;
        }
        res.json(product);
    }
    catch (error) {
        res.status(500).json({ error: 'Internal server error' });
    }
};
exports.getProductById = getProductById;
const updateProduct = async (req, res) => {
    try {
        const { id } = req.params;
        const { name, description, slug, category, isActive, variants, images } = req.body;
        const productId = Number(id);
        // Auto-generate slug if not provided
        const generatedSlug = slug || name
            .toLowerCase()
            .trim()
            .replace(/[^a-z0-9]+/g, '-')
            .replace(/(^-|-$)+/g, '');
        // Transaction to update product details and variants
        const product = await db_1.default.$transaction(async (tx) => {
            // 1. Update product main fields
            const updatedProduct = await tx.product.update({
                where: { id: productId },
                data: {
                    name,
                    description,
                    slug: generatedSlug,
                    category,
                    isActive: isActive !== undefined ? isActive : true,
                    images: images || null
                }
            });
            // 2. Recreate variants (deleting old and creating new is the cleanest way)
            if (variants && Array.isArray(variants)) {
                await tx.productVariant.deleteMany({
                    where: { productId }
                });
                // Use create instead of createMany to avoid compatibility issues with some SQLite configurations, or createMany since we're using Postgres/MySQL
                for (const v of variants) {
                    await tx.productVariant.create({
                        data: {
                            productId,
                            sku: v.sku || `SKU-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
                            title: v.title || 'Standard',
                            price: Number(v.price),
                            compareAtPrice: v.compareAtPrice ? Number(v.compareAtPrice) : null,
                            stock: Number(v.stock),
                            imageUrl: v.imageUrl || null
                        }
                    });
                }
            }
            return updatedProduct;
        });
        res.json(product);
    }
    catch (error) {
        console.error('Error updating product:', error);
        if (error.code === 'P2002') {
            res.status(400).json({ error: 'El nombre o el identificador (slug) ya está en uso.' });
            return;
        }
        res.status(500).json({ error: 'Internal server error' });
    }
};
exports.updateProduct = updateProduct;
const refundOrder = async (req, res) => {
    try {
        const { id } = req.params;
        const { amount, reason, restock } = req.body;
        const orderId = Number(id);
        const order = await db_1.default.order.findUnique({
            where: { id: orderId },
            include: { items: true }
        });
        if (!order) {
            res.status(404).json({ error: 'Pedido no encontrado' });
            return;
        }
        const refundValue = Number(amount || order.total);
        await db_1.default.$transaction(async (tx) => {
            // 1. Update order details
            await tx.order.update({
                where: { id: orderId },
                data: {
                    refundedAmount: refundValue,
                    refundReason: reason || 'Reembolso administrativo',
                    status: refundValue >= Number(order.total) ? 'Cancelled' : order.status
                }
            });
            // 2. Restock items back if requested
            if (restock && order.items) {
                for (const item of order.items) {
                    await tx.productVariant.update({
                        where: { id: item.variantId },
                        data: {
                            stock: { increment: item.quantity }
                        }
                    });
                }
            }
            // 3. Log finance cost
            await tx.financeLog.create({
                data: {
                    type: 'PAYOUT',
                    amount: refundValue,
                    description: `Reembolso de pedido #${orderId} - Razón: ${reason || 'Cliente desistió'}`
                }
            });
        });
        res.json({ message: 'Reembolso procesado con éxito.' });
    }
    catch (error) {
        console.error('Error refunding order:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
};
exports.refundOrder = refundOrder;
const captureOrderPayment = async (req, res) => {
    try {
        const { id } = req.params;
        const orderId = Number(id);
        const updated = await db_1.default.order.update({
            where: { id: orderId },
            data: {
                paymentCaptured: true,
                status: 'Paid'
            }
        });
        res.json({ message: 'Pago capturado con éxito.', order: updated });
    }
    catch (error) {
        console.error('Error capturing payment:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
};
exports.captureOrderPayment = captureOrderPayment;
const createDraftOrder = async (req, res) => {
    try {
        const { email, fullName, items, discountAmount } = req.body;
        if (!email || !fullName || !items || !Array.isArray(items) || items.length === 0) {
            res.status(400).json({ error: 'Falta información obligatoria (email, nombre, productos).' });
            return;
        }
        // 1. Find or create customer
        let user = await db_1.default.user.findUnique({
            where: { email: email.trim().toLowerCase() }
        });
        if (!user) {
            user = await db_1.default.user.create({
                data: {
                    email: email.trim().toLowerCase(),
                    fullName: fullName.trim(),
                    passwordHash: null,
                    role: 'CUSTOMER'
                }
            });
        }
        // Calculate prices
        let subtotal = 0;
        const preparedItems = [];
        for (const item of items) {
            const variant = await db_1.default.productVariant.findUnique({
                where: { id: Number(item.variantId) }
            });
            if (!variant) {
                res.status(404).json({ error: `Variante ID ${item.variantId} no encontrada.` });
                return;
            }
            const price = item.customPrice !== undefined ? Number(item.customPrice) : Number(variant.price);
            subtotal += price * Number(item.quantity);
            preparedItems.push({
                variantId: variant.id,
                quantity: Number(item.quantity),
                priceAtPurchase: price
            });
        }
        const discount = discountAmount ? Number(discountAmount) : 0;
        const shippingCost = subtotal > 1000 ? 0 : 99;
        const total = Math.max(0, subtotal - discount + shippingCost);
        // 2. Create the draft order in transaction
        const draftOrder = await db_1.default.$transaction(async (tx) => {
            const order = await tx.order.create({
                data: {
                    userId: user.id,
                    status: 'Pending',
                    subtotal,
                    discount,
                    shippingCost,
                    total,
                    isDraft: true,
                    paymentCaptured: false,
                    shippingAddress: 'Dirección por confirmar'
                }
            });
            for (const item of preparedItems) {
                await tx.orderItem.create({
                    data: {
                        orderId: order.id,
                        variantId: item.variantId,
                        quantity: item.quantity,
                        priceAtPurchase: item.priceAtPurchase
                    }
                });
            }
            return order;
        });
        // Generate mock payment link
        const protocol = req.headers['x-forwarded-proto'] || req.protocol;
        const host = req.headers['x-forwarded-host'] || req.get('host');
        const paymentLink = `${protocol}://${host}/checkout?draftId=${draftOrder.id}`;
        res.status(201).json({
            message: 'Borrador de pedido creado.',
            order: draftOrder,
            paymentLink
        });
    }
    catch (error) {
        console.error('Error creating draft order:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
};
exports.createDraftOrder = createDraftOrder;
