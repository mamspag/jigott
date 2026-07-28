"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const adminController_1 = require("../controllers/adminController");
const dashboardController_1 = require("../controllers/dashboardController");
const crmController_1 = require("../controllers/crmController");
const discountRuleController_1 = require("../controllers/discountRuleController");
const financeController_1 = require("../controllers/financeController");
const logisticsController_1 = require("../controllers/logisticsController");
const authMiddleware_1 = require("../middlewares/authMiddleware");
const multer_1 = __importDefault(require("multer"));
const path_1 = __importDefault(require("path"));
const router = (0, express_1.Router)();
// Configure Multer Disk Storage
const storage = multer_1.default.diskStorage({
    destination: (req, file, cb) => {
        cb(null, path_1.default.join(__dirname, '../../uploads'));
    },
    filename: (req, file, cb) => {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
        cb(null, uniqueSuffix + path_1.default.extname(file.originalname));
    }
});
const upload = (0, multer_1.default)({
    storage,
    limits: { fileSize: 5 * 1024 * 1024 }, // limit 5MB
    fileFilter: (req, file, cb) => {
        const allowedTypes = /jpeg|jpg|png|webp|gif|mp4|webm|ogg|mov/;
        const extname = allowedTypes.test(path_1.default.extname(file.originalname).toLowerCase());
        const isImageOrVideo = file.mimetype.startsWith('image/') || file.mimetype.startsWith('video/');
        if (extname && isImageOrVideo) {
            return cb(null, true);
        }
        cb(new Error('Only images and videos are allowed!'));
    }
});
router.use(authMiddleware_1.authMiddleware);
// Dashboard
router.get('/dashboard-stats', dashboardController_1.getDashboardStats);
// Orders
router.get('/orders', adminController_1.getOrders);
router.put('/orders/:id/status', adminController_1.updateOrderStatus);
router.post('/orders/:id/refund', adminController_1.refundOrder);
router.post('/orders/:id/capture', adminController_1.captureOrderPayment);
router.post('/orders/drafts', adminController_1.createDraftOrder);
// Logistics
router.post('/orders/shipping-label', logisticsController_1.generateShippingLabel);
router.get('/orders/abandoned', logisticsController_1.getAbandonedCheckouts);
router.post('/orders/abandoned/:id/recover', logisticsController_1.recoverAbandonedCheckout);
// CRM / Customers
router.get('/customers', crmController_1.getCustomers);
router.put('/customers/:id', crmController_1.updateCustomerCRM);
// Advanced Discounts
router.get('/discounts', discountRuleController_1.getDiscounts);
router.post('/discounts', discountRuleController_1.createDiscount);
router.delete('/discounts/:id', discountRuleController_1.deleteDiscount);
// Legacy coupons (for compatibility)
router.get('/coupons', adminController_1.getCoupons);
router.post('/coupons', adminController_1.createCoupon);
// Products
router.get('/products/:id', adminController_1.getProductById);
router.post('/products', adminController_1.createProduct);
router.put('/products/:id', adminController_1.updateProduct);
// Finances
router.get('/finances', financeController_1.getFinanceMetrics);
router.post('/finances/payouts', financeController_1.logPayout);
router.post('/finances/costs', financeController_1.logCost);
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
    }
    catch (error) {
        res.status(500).json({ error: error.message || 'Error uploading file' });
    }
});
exports.default = router;
