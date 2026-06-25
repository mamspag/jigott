import prisma from '../utils/db';

const VALID_TRANSITIONS: Record<string, string[]> = {
  Pending: ['Paid', 'Cancelled'],
  Paid: ['Processing', 'Cancelled'],
  Processing: ['Shipped', 'Cancelled'],
  Shipped: ['Delivered', 'Cancelled'],
  Delivered: [],
  Cancelled: [],
};

export class OMSService {
  static async updateOrderStatus(orderId: number, newStatus: string) {
    const order = await prisma.order.findUnique({ where: { id: orderId } });
    
    if (!order) {
      throw new Error('Order not found');
    }

    const allowed = VALID_TRANSITIONS[order.status];
    if (!allowed || !allowed.includes(newStatus)) {
      throw new Error(`Invalid state transition from ${order.status} to ${newStatus}`);
    }

    return await prisma.order.update({
      where: { id: orderId },
      data: { status: newStatus }
    });
  }
}
