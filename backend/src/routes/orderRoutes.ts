import { Router } from 'express';
import { createCheckoutSession, getMyOrders, placeOrder } from '../controllers/orderController';
import { authMiddleware } from '../middlewares/authMiddleware';
import { optionalAuthMiddleware } from '../middlewares/optionalAuthMiddleware';

const router = Router();

router.post('/checkout', createCheckoutSession);
router.post('/place-order', optionalAuthMiddleware, placeOrder);
router.get('/my-orders', authMiddleware, getMyOrders);

export default router;
