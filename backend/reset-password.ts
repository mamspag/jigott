import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  const email = 'admin@jigott.com';
  const newPassword = 'admin'; // Keeping it simple

  const passwordHash = await bcrypt.hash(newPassword, 10);
  
  await prisma.user.upsert({
    where: { email },
    update: { passwordHash },
    create: {
      email,
      fullName: 'Jigott Admin',
      passwordHash,
      role: 'ADMIN'
    }
  });

  console.log(`Password for ${email} reset to: ${newPassword}`);
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
