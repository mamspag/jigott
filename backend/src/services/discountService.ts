import prisma from '../utils/db';

export class DiscountService {
  static async applyCoupon(code: string, subtotal: number): Promise<{ discountAmount: number; couponId: number }> {
    const coupon = await prisma.coupon.findUnique({ where: { code } });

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
    } else if (coupon.discountType === 'FIXED') {
      discountAmount = value;
    }

    // Ensure discount doesn't exceed subtotal
    if (discountAmount > subtotal) {
      discountAmount = subtotal;
    }

    return { discountAmount, couponId: coupon.id };
  }
}
