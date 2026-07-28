"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.getDashboardStats = void 0;
const db_1 = __importDefault(require("../utils/db"));
const getDashboardStats = async (req, res) => {
    try {
        // 1. Total Sales
        const salesAggregate = await db_1.default.order.aggregate({
            where: {
                status: { not: 'Cancelled' },
                isDraft: false
            },
            _sum: {
                total: true
            }
        });
        const totalSales = Number(salesAggregate._sum.total || 0);
        // 2. Total Orders
        const totalOrders = await db_1.default.order.count({
            where: { isDraft: false }
        });
        // 3. Abandoned Checkouts Count
        const totalAbandoned = await db_1.default.abandonedCheckout.count();
        // 4. Conversion Rate (orders / (orders + abandoned))
        let conversionRate = 0;
        if (totalOrders + totalAbandoned > 0) {
            conversionRate = (totalOrders / (totalOrders + totalAbandoned)) * 100;
        }
        else {
            conversionRate = 2.4; // default baseline fallback
        }
        // 5. Active Sessions (Mocked as real-time look between 5 and 32)
        const mockActiveVisits = Math.floor(Math.random() * 20) + 5;
        // 6. Pending Tasks
        // - Orders ready to prepare (Paid / Processing)
        const pendingOrdersCount = await db_1.default.order.count({
            where: {
                status: { in: ['Paid', 'Processing'] }
            }
        });
        // - Out of stock products
        const outOfStockCount = await db_1.default.productVariant.count({
            where: { stock: 0 }
        });
        // - Unresolved abandoned checkouts
        const pendingAbandonedCount = await db_1.default.abandonedCheckout.count({
            where: { recovered: false }
        });
        // 7. Recent Sales Chart Data (last 7 days aggregate)
        const sevenDaysAgo = new Date();
        sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
        const recentOrders = await db_1.default.order.findMany({
            where: {
                createdAt: { gte: sevenDaysAgo },
                status: { not: 'Cancelled' },
                isDraft: false
            },
            select: {
                total: true,
                createdAt: true
            }
        });
        // Group by day of week
        const dailyMap = {};
        for (let i = 6; i >= 0; i--) {
            const d = new Date();
            d.setDate(d.getDate() - i);
            const label = d.toLocaleDateString('es-ES', { weekday: 'short' });
            dailyMap[label] = 0;
        }
        recentOrders.forEach(o => {
            const label = new Date(o.createdAt).toLocaleDateString('es-ES', { weekday: 'short' });
            if (dailyMap[label] !== undefined) {
                dailyMap[label] += Number(o.total);
            }
        });
        const salesChart = Object.keys(dailyMap).map(key => ({
            name: key,
            ventas: parseFloat(dailyMap[key].toFixed(2))
        }));
        res.json({
            totalSales,
            totalOrders,
            conversionRate: parseFloat(conversionRate.toFixed(2)),
            activeVisits: mockActiveVisits,
            tasks: {
                pendingOrders: pendingOrdersCount,
                outOfStock: outOfStockCount,
                unrecoveredCheckouts: pendingAbandonedCount
            },
            salesChart
        });
    }
    catch (error) {
        console.error('Error fetching dashboard stats:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
};
exports.getDashboardStats = getDashboardStats;
