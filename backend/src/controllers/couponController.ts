import { Request, Response } from 'express';
import prisma from '../utils/db';

export const validateCoupon = async (req: Request, res: Response): Promise<void> => {
  try {
    const { code } = req.body;

    if (!code) {
      res.status(400).json({ error: 'El código del cupón es requerido' });
      return;
    }

    const coupon = await prisma.coupon.findUnique({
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
  } catch (error) {
    console.error('Error validating coupon:', error);
    res.status(500).json({ error: 'Error interno del servidor' });
  }
};
