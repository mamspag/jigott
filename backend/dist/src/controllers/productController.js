"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.addReview = exports.getReviews = exports.getRecommendations = exports.getOffers = exports.getProductBySlug = exports.getProducts = void 0;
const db_1 = __importDefault(require("../utils/db"));
const getProducts = async (req, res) => {
    try {
        const products = await db_1.default.product.findMany({
            include: {
                variants: true
            }
        });
        res.json(products);
    }
    catch (error) {
        res.status(500).json({ error: 'Failed to fetch products' });
    }
};
exports.getProducts = getProducts;
const getProductBySlug = async (req, res) => {
    try {
        const { slug } = req.params;
        const product = await db_1.default.product.findUnique({
            where: { slug: slug },
            include: {
                variants: true
            }
        });
        if (!product) {
            return res.status(404).json({ error: 'Product not found' });
        }
        res.json(product);
    }
    catch (error) {
        res.status(500).json({ error: 'Failed to fetch product' });
    }
};
exports.getProductBySlug = getProductBySlug;
const getOffers = async (req, res) => {
    try {
        const productsWithOffers = await db_1.default.product.findMany({
            where: {
                variants: {
                    some: {
                        compareAtPrice: { not: null }
                    }
                }
            },
            include: {
                variants: true
            },
            take: 10
        });
        res.json(productsWithOffers);
    }
    catch (error) {
        res.status(500).json({ error: 'Failed to fetch offers' });
    }
};
exports.getOffers = getOffers;
const getRecommendations = async (req, res) => {
    try {
        const userId = req.user?.id;
        if (!userId) {
            // Return random products if not authenticated or error
            const randomProducts = await db_1.default.product.findMany({ take: 4, include: { variants: true } });
            return res.json(randomProducts);
        }
        // Algorithm: Find categories in user's past orders and wishlist
        const wishlist = await db_1.default.wishlistItem.findMany({
            where: { userId },
            include: { product: true }
        });
        const orders = await db_1.default.order.findMany({
            where: { userId },
            include: { items: { include: { variant: { include: { product: true } } } } }
        });
        const categoryCounts = {};
        wishlist.forEach(w => {
            categoryCounts[w.product.category] = (categoryCounts[w.product.category] || 0) + 1;
        });
        orders.forEach(o => {
            o.items.forEach(i => {
                const cat = i.variant.product.category;
                categoryCounts[cat] = (categoryCounts[cat] || 0) + 1;
            });
        });
        // Determine top category
        let topCategory = null;
        let maxCount = 0;
        for (const cat in categoryCounts) {
            if (categoryCounts[cat] > maxCount) {
                maxCount = categoryCounts[cat];
                topCategory = cat;
            }
        }
        // Fetch recommendations from top category
        const whereClause = {};
        if (topCategory) {
            whereClause.category = topCategory;
        }
        const recommended = await db_1.default.product.findMany({
            where: whereClause,
            include: { variants: true },
            take: 4,
            orderBy: { createdAt: 'desc' } // Just a way to randomize or get latest
        });
        res.json(recommended);
    }
    catch (error) {
        res.status(500).json({ error: 'Failed to fetch recommendations' });
    }
};
exports.getRecommendations = getRecommendations;
const getReviews = async (req, res) => {
    try {
        const { slug } = req.params;
        const product = await db_1.default.product.findUnique({
            where: { slug: slug }
        });
        if (!product)
            return res.status(404).json({ error: 'Product not found' });
        const reviews = await db_1.default.review.findMany({
            where: { productId: product.id },
            include: {
                user: {
                    select: { fullName: true }
                }
            },
            orderBy: { createdAt: 'desc' }
        });
        res.json(reviews);
    }
    catch (error) {
        res.status(500).json({ error: 'Failed to fetch reviews' });
    }
};
exports.getReviews = getReviews;
const addReview = async (req, res) => {
    try {
        const { slug } = req.params;
        const { rating, comment } = req.body;
        const userId = req.user?.id || null;
        const product = await db_1.default.product.findUnique({
            where: { slug: slug }
        });
        if (!product)
            return res.status(404).json({ error: 'Product not found' });
        const review = await db_1.default.review.create({
            data: {
                productId: product.id,
                userId,
                rating: Number(rating),
                comment
            },
            include: {
                user: {
                    select: { fullName: true }
                }
            }
        });
        res.status(201).json(review);
    }
    catch (error) {
        res.status(500).json({ error: 'Failed to add review' });
    }
};
exports.addReview = addReview;
