"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.InventoryService = void 0;
const db_1 = __importDefault(require("../utils/db"));
class InventoryService {
    /**
     * Reservers stock for an order using row-level locking.
     * This prevents concurrent transactions from overselling the same variant.
     */
    static async reserveStock(items) {
        // In Prisma, raw queries can be used for explicit locking (SELECT ... FOR UPDATE)
        // For this example, we use sequential updates within a transaction.
        return await db_1.default.$transaction(async (tx) => {
            for (const item of items) {
                // Find variant and lock row
                const variant = await tx.$queryRaw `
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
    static async releaseStock(items) {
        return await db_1.default.$transaction(items.map((item) => db_1.default.productVariant.update({
            where: { id: item.variantId },
            data: { stock: { increment: item.quantity } }
        })));
    }
}
exports.InventoryService = InventoryService;
