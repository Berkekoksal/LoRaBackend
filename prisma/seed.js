const bcrypt = require('bcryptjs');
const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

const USERS = [
  { email: 'kullanici1@enerji.com', password: '123456', displayName: 'Kullanıcı 1' },
  { email: 'kullanici2@enerji.com', password: '123456', displayName: 'Kullanıcı 2' },
];

async function main() {
  for (const u of USERS) {
    const passwordHash = await bcrypt.hash(u.password, 10);

    await prisma.user.upsert({
      where: { email: u.email },
      update: { passwordHash, displayName: u.displayName },
      create: {
        email: u.email,
        passwordHash,
        displayName: u.displayName,
      },
    });

    console.log(`Seed: ${u.email} / ${u.password} (${u.displayName})`);
  }
}

main()
  .catch((err) => {
    console.error(err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
