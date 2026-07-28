"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.updateCustomerCRM = exports.getCustomers = void 0;
const db_1 = __importDefault(require("../utils/db"));
const getCustomers = async (req, res) => {
    try {
        const { search } = req.query;
        const whereClause = {
            role: 'CUSTOMER'
        };
        if (search) {
            whereClause.OR = [
                { email: { contains: String(search), mode: 'insensitive' } },
                { fullName: { contains: String(search), mode: 'insensitive' } },
                { tags: { contains: String(search), mode: 'insensitive' } }
            ];
        }
        const users = await db_1.default.user.findMany({
            where: whereClause,
            include: {
                orders: {
                    where: { status: { not: 'Cancelled' } }
                }
            }
        });
        const customers = users.map(u => {
            const totalSpent = u.orders.reduce((sum, o) => sum + Number(o.total), 0);
            const ordersCount = u.orders.length;
            return {
                id: u.id,
                email: u.email,
                fullName: u.fullName,
                tags: u.tags || '',
                notes: u.notes || '',
                shippingAddress: u.shippingAddress || '',
                totalSpent: parseFloat(totalSpent.toFixed(2)),
                ordersCount
            };
        });
        // Sort by total spent (LTV) descending by default
        customers.sort((a, b) => b.totalSpent - a.totalSpent);
        res.json(customers);
    }
    catch (error) {
        console.error('Error fetching CRM customers:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
};
exports.getCustomers = getCustomers;
const updateCustomerCRM = async (req, res) => {
    try {
        const { id } = req.params;
        const { tags, notes } = req.body;
        const updatedUser = await db_1.default.user.update({
            where: { id: Number(id) },
            data: {
                tags: tags !== undefined ? tags : undefined,
                notes: notes !== undefined ? notes : undefined
            }
        });
        res.json({
            id: updatedUser.id,
            email: updatedUser.email,
            fullName: updatedUser.fullName,
            tags: updatedUser.tags || '',
            notes: updatedUser.notes || ''
        });
    }
    catch (error) {
        console.error('Error updating customer CRM info:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
};
exports.updateCustomerCRM = updateCustomerCRM;
