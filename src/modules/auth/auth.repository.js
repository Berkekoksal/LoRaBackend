const prisma = require('../../config/prisma');

async function findByEmail(email) {
  return prisma.user.findUnique({
    where: { email: email.toLowerCase().trim() },
  });
}

async function createUser({ email, passwordHash, displayName }) {
  return prisma.user.create({
    data: {
      email: email.toLowerCase().trim(),
      passwordHash,
      displayName: displayName?.trim() || null,
    },
  });
}

module.exports = {
  findByEmail,
  createUser,
};
