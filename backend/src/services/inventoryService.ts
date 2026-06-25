import prisma from '../utils/db';

export class InventoryService {
  /**
   * Reservers stock for an order using row-level locking.
   * This prevents concurrent transactions from overselling the same variant.
   */
  static async reserveStock(items: { variantId: number; quantity: number }[]) {
    // In Prisma, raw queries can be used for explicit locking (SELECT ... FOR UPDATE)
    // For this example, we use sequential updates within a transaction.
    return await prisma.$transaction(async (tx) => {
      for (const item of items) {
        // Find variant and lock row
        const variant = await tx.$queryRaw<{ stock: number }[]>`
          SELECT stock FROM ProductVariant
          WHERE id = ${item.variantId}
          FOR UPDATE
        `;

        if (!variant || variant.length === 0) {
          throw new Error(`Variant ${item.variantId} not found`);
        }

        if (variant[0].stock < item.quantity) {
          throw new Error(`Insufficient stock for variant ${item.variantId}`);
        }

        // Decrement stock
        await tx.productVariant.update({
          where: { id: item.variantId },
          data: { stock: { decrement: item.quantity } }
        });
      }
      return true;
    });
  }

  static async releaseStock(items: { variantId: number; quantity: number }[]) {
    return await prisma.$transaction(
      items.map((item) =>
        prisma.productVariant.update({
          where: { id: item.variantId },
          data: { stock: { increment: item.quantity } }
        })
      )
    );
  }
}
