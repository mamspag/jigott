"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.OMSService = void 0;
const db_1 = __importDefault(require("../utils/db"));
const VALID_TRANSITIONS = {
    Pending: ['Paid', 'Cancelled'],
    Paid: ['Processing', 'Cancelled'],
    Processing: ['Shipped', 'Cancelled'],
    Shipped: ['Delivered', 'Cancelled'],
    Delivered: [],
    Cancelled: [],
};
class OMSService {
    static async updateOrderStatus(orderId, newStatus) {
        const order = await db_1.default.order.findUnique({ where: { id: orderId } });
        if (!order) {
            throw new Error('Order not found');
        }
        const allowed = VALID_TRANSITIONS[order.status];
        if (!allowed || !allowed.includes(newStatus)) {
            throw new Error(`Invalid state transition from ${order.status} to ${newStatus}`);
        }
        return await db_1.default.order.update({
            where: { id: orderId },
            data: { status: newStatus }
        });
    }
}
exports.OMSService = OMSService;
