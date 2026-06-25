import { PrismaClient } from '@prisma/client';
import * as dotenv from 'dotenv';
dotenv.config();

const prisma = new PrismaClient({});

async function main() {
  // Clear existing
  await prisma.orderItem.deleteMany();
  await prisma.order.deleteMany();
  await prisma.productVariant.deleteMany();
  await prisma.product.deleteMany();

  // Create Product 1: Collagen Water Bomb Cream
  const collagenCream = await prisma.product.create({
    data: {
      name: 'JIGOTT Collagen Water Bomb Cream (150ml)',
      slug: 'jigott-collagen-water-bomb-cream-150ml',
      description: 'Hidratación profunda, tono rosa acento.',
      category: 'Skincare',
      variants: {
        create: [
          { sku: 'JIG-COL-150', title: '150ml', price: 45.00, stock: 100 }
        ]
      }
    }
  });

  // Create Product 2: Hyaluronic Acid Water Bomb Cream
  const hyaluronicCream = await prisma.product.create({
    data: {
      name: 'JIGOTT Hyaluronic Acid Water Bomb Cream (150ml)',
      slug: 'jigott-hyaluronic-acid-water-bomb-cream-150ml',
      description: 'Hidratación refrescante, tono azul acento.',
      category: 'Skincare',
      variants: {
        create: [
          { sku: 'JIG-HYA-150', title: '150ml', price: 45.00, stock: 80 }
        ]
      }
    }
  });

  // Create Product 3: Waterproof Cat's Eye Liquid Eye Liner
  const eyeliner = await prisma.product.create({
    data: {
      name: "JIGOTT Waterproof Cat's Eye Liquid Eye Liner (Black Brown)",
      slug: 'jigott-waterproof-cats-eye-liquid-eye-liner',
      description: 'Delineador líquido de alta precisión.',
      category: 'Makeup',
      variants: {
        create: [
          { sku: 'JIG-EYE-BB', title: 'Black Brown', price: 15.00, stock: 50 }
        ]
      }
    }
  });

  // Create Product 4: Cat's Eye Power Curling Mascara
  const mascara = await prisma.product.create({
    data: {
      name: "JIGOTT Cat's Eye Power Curling Mascara",
      slug: 'jigott-cats-eye-power-curling-mascara',
      description: 'Rímel de pestañas con empaque azul y diseño de gato estilizado.',
      category: 'Makeup',
      variants: {
        create: [
          { sku: 'JIG-MASC-BL', title: 'Standard', price: 18.00, stock: 60 }
        ]
      }
    }
  });

  // Create Coupons
  await prisma.coupon.deleteMany();
  await prisma.coupon.create({
    data: {
      code: 'BIENVENIDA10',
      discountType: 'PERCENTAGE',
      value: 10.00,
      isActive: true,
    }
  });
  await prisma.coupon.create({
    data: {
      code: 'JIGOTT50',
      discountType: 'FIXED',
      value: 50.00,
      isActive: true,
    }
  });

  console.log('Seeding completed successfully!');
}

main()
  .catch((e) => {
    console.error(e);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
