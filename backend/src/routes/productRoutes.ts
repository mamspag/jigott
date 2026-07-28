import { Router } from 'express';
import { getProducts, getProductBySlug, getOffers, getRecommendations, getReviews, addReview } from '../controllers/productController';
import { searchProducts } from '../controllers/searchController';
import { optionalAuthMiddleware } from '../middlewares/optionalAuthMiddleware';

const router = Router();

router.get('/search', searchProducts);
router.get('/offers', getOffers);
router.get('/recommendations', optionalAuthMiddleware, getRecommendations);
router.get('/:slug/reviews', getReviews);
router.post('/:slug/reviews', optionalAuthMiddleware, addReview);
router.get('/', getProducts);
router.get('/:slug', getProductBySlug);

export default router;
