const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();
async function main() {
  const prod = await prisma.product.findUnique({ where: { id: 85 } });
  console.log("Product 85:", prod);
  const prods = await prisma.product.findMany({ take: 2 });
  console.log("Some products:", prods);
}
main().catch(console.error).finally(() => prisma.$disconnect());
