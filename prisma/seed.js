const bcrypt = require('bcryptjs');
const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function main() {
  const email = 'demo@enerji.com';
  const password = '123456';
  const passwordHash = await bcrypt.hash(password, 10);

  await prisma.user.upsert({
    where: { email },
    update: { passwordHash, displayName: 'Kullanıcı' },
    create: {
      email,
      passwordHash,
      displayName: 'Kullanıcı',
    },
  });

  console.log('Seed: demo user ready (demo@enerji.com / 123456)');
}

main()
  .catch((err) => {
    console.error(err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
