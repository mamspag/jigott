"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.DiscountService = void 0;
const db_1 = __importDefault(require("../utils/db"));
class DiscountService {
    static async applyCoupon(code, subtotal) {
        const coupon = await db_1.default.coupon.findUnique({ where: { code } });
        if (!coupon || !coupon.isActive) {
            throw new Error('Invalid or inactive coupon');
        }
        if (coupon.expiresAt && new Date() > coupon.expiresAt) {
            throw new Error('Coupon expired');
        }
        let discountAmount = 0;
        const value = Number(coupon.value);
        if (coupon.discountType === 'PERCENTAGE') {
            discountAmount = subtotal * (value / 100);
        }
        else if (coupon.discountType === 'FIXED') {
            discountAmount = value;
        }
        // Ensure discount doesn't exceed subtotal
        if (discountAmount > subtotal) {
            discountAmount = subtotal;
        }
        return { discountAmount, couponId: coupon.id };
    }
}
exports.DiscountService = DiscountService;
