"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const authMiddleware_1 = require("../middlewares/authMiddleware");
const db_1 = __importDefault(require("../utils/db"));
const router = (0, express_1.Router)();
// Get user wishlist
router.get('/', authMiddleware_1.authMiddleware, async (req, res) => {
    try {
        const userId = req.user.id;
        const wishlist = await db_1.default.wishlistItem.findMany({
            where: { userId },
            include: {
                product: {
                    include: {
                        variants: true
                    }
                }
            },
            orderBy: { createdAt: 'desc' }
        });
        res.json(wishlist);
    }
    catch (error) {
        console.error('Error fetching wishlist:', error);
        res.status(500).json({ error: 'Failed to fetch wishlist' });
    }
});
// Add to wishlist
router.post('/:productId', authMiddleware_1.authMiddleware, async (req, res) => {
    try {
        const userId = req.user.id;
        const productId = parseInt(req.params.productId);
        // Check if product exists
        const product = await db_1.default.product.findUnique({ where: { id: productId } });
        if (!product) {
            res.status(404).json({ error: 'Product not found' });
            return;
        }
        // Upsert to prevent duplicates causing errors
        const item = await db_1.default.wishlistItem.upsert({
            where: {
                userId_productId: {
                    userId,
                    productId
                }
            },
            update: {},
            create: {
                userId,
                productId
            }
        });
        res.json({ message: 'Added to wishlist', item });
    }
    catch (error) {
        console.error('Error adding to wishlist:', error);
        res.status(500).json({ error: 'Failed to add to wishlist' });
    }
});
// Remove from wishlist
router.delete('/:productId', authMiddleware_1.authMiddleware, async (req, res) => {
    try {
        const userId = req.user.id;
        const productId = parseInt(req.params.productId);
        await db_1.default.wishlistItem.delete({
            where: {
                userId_productId: {
                    userId,
                    productId
                }
            }
        });
        res.json({ message: 'Removed from wishlist' });
    }
    catch (error) {
        // If it doesn't exist, we don't care, just return 200
        res.json({ message: 'Removed from wishlist' });
    }
});
exports.default = router;
