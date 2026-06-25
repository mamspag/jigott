import { Router, Response } from 'express';
import { authMiddleware } from '../middlewares/authMiddleware';
import prisma from '../utils/db';

const router = Router();

// Get user wishlist
router.get('/', authMiddleware, async (req: any, res: Response): Promise<void> => {
  try {
    const userId = req.user!.id;
    const wishlist = await prisma.wishlistItem.findMany({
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
  } catch (error) {
    console.error('Error fetching wishlist:', error);
    res.status(500).json({ error: 'Failed to fetch wishlist' });
  }
});

// Add to wishlist
router.post('/:productId', authMiddleware, async (req: any, res: Response): Promise<void> => {
  try {
    const userId = req.user!.id;
    const productId = parseInt(req.params.productId);

    // Check if product exists
    const product = await prisma.product.findUnique({ where: { id: productId } });
    if (!product) {
      res.status(404).json({ error: 'Product not found' });
      return;
    }

    // Upsert to prevent duplicates causing errors
    const item = await prisma.wishlistItem.upsert({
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
  } catch (error) {
    console.error('Error adding to wishlist:', error);
    res.status(500).json({ error: 'Failed to add to wishlist' });
  }
});

// Remove from wishlist
router.delete('/:productId', authMiddleware, async (req: any, res: Response): Promise<void> => {
  try {
    const userId = req.user!.id;
    const productId = parseInt(req.params.productId);

    await prisma.wishlistItem.delete({
      where: {
        userId_productId: {
          userId,
          productId
        }
      }
    });

    res.json({ message: 'Removed from wishlist' });
  } catch (error) {
    // If it doesn't exist, we don't care, just return 200
    res.json({ message: 'Removed from wishlist' });
  }
});

export default router;
