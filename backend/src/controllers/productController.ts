import { Request, Response } from 'express';
import prisma from '../utils/db';

export const getProducts = async (req: Request, res: Response) => {
  try {
    const products = await prisma.product.findMany({
      include: {
        variants: true
      }
    });
    res.json(products);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch products' });
  }
};

export const getProductBySlug = async (req: Request, res: Response) => {
  try {
    const { slug } = req.params;
    const product = await prisma.product.findUnique({
      where: { slug: slug as string },
      include: {
        variants: true
      }
    });

    if (!product) {
      return res.status(404).json({ error: 'Product not found' });
    }

    res.json(product);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch product' });
  }
};

export const getOffers = async (req: Request, res: Response) => {
  try {
    const productsWithOffers = await prisma.product.findMany({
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
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch offers' });
  }
};

export const getRecommendations = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user?.id;
    if (!userId) {
      // Return random products if not authenticated or error
      const randomProducts = await prisma.product.findMany({ take: 4, include: { variants: true } });
      return res.json(randomProducts);
    }

    // Algorithm: Find categories in user's past orders and wishlist
    const wishlist = await prisma.wishlistItem.findMany({
      where: { userId },
      include: { product: true }
    });
    const orders = await prisma.order.findMany({
      where: { userId },
      include: { items: { include: { variant: { include: { product: true } } } } }
    });

    const categoryCounts: Record<string, number> = {};
    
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
    const whereClause: any = {};
    if (topCategory) {
      whereClause.category = topCategory;
    }

    const recommended = await prisma.product.findMany({
      where: whereClause,
      include: { variants: true },
      take: 4,
      orderBy: { createdAt: 'desc' } // Just a way to randomize or get latest
    });

    res.json(recommended);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch recommendations' });
  }
};

export const getReviews = async (req: Request, res: Response) => {
  try {
    const { slug } = req.params;
    
    const product = await prisma.product.findUnique({
      where: { slug: slug as string }
    });
    if (!product) return res.status(404).json({ error: 'Product not found' });

    const reviews = await prisma.review.findMany({
      where: { productId: product.id },
      include: {
        user: {
          select: { fullName: true }
        }
      },
      orderBy: { createdAt: 'desc' }
    });
    res.json(reviews);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch reviews' });
  }
};

export const addReview = async (req: Request, res: Response) => {
  try {
    const { slug } = req.params;
    const { rating, comment } = req.body;
    const userId = (req as any).user?.id || null;

    const product = await prisma.product.findUnique({
      where: { slug: slug as string }
    });
    if (!product) return res.status(404).json({ error: 'Product not found' });

    const review = await prisma.review.create({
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
  } catch (error) {
    res.status(500).json({ error: 'Failed to add review' });
  }
};
