"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.validateCoupon = void 0;
const db_1 = __importDefault(require("../utils/db"));
const validateCoupon = async (req, res) => {
    try {
        const { code } = req.body;
        if (!code) {
            res.status(400).json({ error: 'El código del cupón es requerido' });
            return;
        }
        const coupon = await db_1.default.coupon.findUnique({
            where: { code: code.toUpperCase() },
        });
        if (!coupon) {
            res.status(404).json({ error: 'Cupón no encontrado' });
            return;
        }
        if (!coupon.isActive) {
            res.status(400).json({ error: 'El cupón ya no está activo' });
            return;
        }
        if (coupon.expiresAt && new Date(coupon.expiresAt) < new Date()) {
            res.status(400).json({ error: 'El cupón ha expirado' });
            return;
        }
        res.status(200).json({
            code: coupon.code,
            discountType: coupon.discountType,
            value: Number(coupon.value),
        });
    }
    catch (error) {
        console.error('Error validating coupon:', error);
        res.status(500).json({ error: 'Error interno del servidor' });
    }
};
exports.validateCoupon = validateCoupon;
