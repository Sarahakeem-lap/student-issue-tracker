import { PrismaClient, Role } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  for (const name of ['Financial', 'Academic','Technical', 'General']) {
    await prisma.ticketCategory.upsert({
      where: { name },
      update: {},
      create: { name },
    });
  }

  // Fake test student, until real auth exists. Not a real national ID.
  const passwordHash = await bcrypt.hash('Test@12345', 10);
  await prisma.user.upsert({
    where: { email: 'student@test.local' },
    update: {},
    create: {
      name: 'Test Student',
      email: 'student@test.local',
      passwordHash,
      role: Role.STUDENT,
      studentProfile: {
        create: { nationalId: '29801011812345', studentCode: '20230001' },
      },
    },
  });
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());