import { Router } from 'express';
import { 
  getOrders, 
  updateOrderStatus, 
  getCoupons, 
  createCoupon, 
  createProduct, 
  getProductById, 
  updateProduct,
  refundOrder,
  captureOrderPayment,
  createDraftOrder
} from '../controllers/adminController';
import { getDashboardStats } from '../controllers/dashboardController';
import { getCustomers, updateCustomerCRM } from '../controllers/crmController';
import { getDiscounts, createDiscount, deleteDiscount } from '../controllers/discountRuleController';
import { getFinanceMetrics, logPayout, logCost } from '../controllers/financeController';
import { generateShippingLabel, getAbandonedCheckouts, recoverAbandonedCheckout } from '../controllers/logisticsController';
import { authMiddleware } from '../middlewares/authMiddleware';
import multer from 'multer';
import path from 'path';

const router = Router();

// Configure Multer Disk Storage
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, path.join(__dirname, '../../uploads'));
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
    cb(null, uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // limit 5MB
  fileFilter: (req, file, cb) => {
    const allowedTypes = /jpeg|jpg|png|webp|gif|mp4|webm|ogg|mov/;
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    const isImageOrVideo = file.mimetype.startsWith('image/') || file.mimetype.startsWith('video/');
    if (extname && isImageOrVideo) {
      return cb(null, true);
    }
    cb(new Error('Only images and videos are allowed!'));
  }
});

router.use(authMiddleware);

// Dashboard
router.get('/dashboard-stats', getDashboardStats);

// Orders
router.get('/orders', getOrders);
router.put('/orders/:id/status', updateOrderStatus);
router.post('/orders/:id/refund', refundOrder);
router.post('/orders/:id/capture', captureOrderPayment);
router.post('/orders/drafts', createDraftOrder);

// Logistics
router.post('/orders/shipping-label', generateShippingLabel);
router.get('/orders/abandoned', getAbandonedCheckouts);
router.post('/orders/abandoned/:id/recover', recoverAbandonedCheckout);

// CRM / Customers
router.get('/customers', getCustomers);
router.put('/customers/:id', updateCustomerCRM);

// Advanced Discounts
router.get('/discounts', getDiscounts);
router.post('/discounts', createDiscount);
router.delete('/discounts/:id', deleteDiscount);

// Legacy coupons (for compatibility)
router.get('/coupons', getCoupons);
router.post('/coupons', createCoupon);

// Products
router.get('/products/:id', getProductById);
router.post('/products', createProduct);
router.put('/products/:id', updateProduct);

// Finances
router.get('/finances', getFinanceMetrics);
router.post('/finances/payouts', logPayout);
router.post('/finances/costs', logCost);

// Upload endpoint
router.post('/upload', upload.single('image'), (req, res) => {
  try {
    if (!req.file) {
      res.status(400).json({ error: 'No file uploaded' });
      return;
    }
    const protocol = req.headers['x-forwarded-proto'] || req.protocol;
    const host = req.headers['x-forwarded-host'] || req.get('host');
    const fileUrl = `${protocol}://${host}/uploads/${req.file.filename}`;
    res.json({ imageUrl: fileUrl });
  } catch (error: any) {
    res.status(500).json({ error: error.message || 'Error uploading file' });
  }
});

export default router;
