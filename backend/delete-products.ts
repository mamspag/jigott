import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('Deleting all products and related records...');
  
  // Need to delete OrderItems first due to onDelete: Restrict
  await prisma.orderItem.deleteMany({});
  console.log('Deleted all order items.');
  
  await prisma.order.deleteMany({});
  console.log('Deleted all orders.');
  
  await prisma.productVariant.deleteMany({});
  console.log('Deleted all product variants.');

  const result = await prisma.product.deleteMany({});
  console.log(`Deleted ${result.count} products.`);
  
  console.log('All products successfully removed.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
