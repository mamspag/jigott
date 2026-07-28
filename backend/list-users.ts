import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();

async function main() {
  const users = await prisma.user.findMany({
    select: {
      id: true,
      email: true,
      role: true,
      fullName: true
    }
  });
  console.log("Users:", users);
}
main().catch(console.error).finally(() => prisma.$disconnect());
