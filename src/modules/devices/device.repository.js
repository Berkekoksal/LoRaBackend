const prisma = require('../../config/prisma');

async function upsertByDeviceId(deviceId, tx = prisma) {
  const now = new Date();

  return tx.device.upsert({
    where: { deviceId },
    update: {
      lastSeenAt: now,
      status: 'ACTIVE',
    },
    create: {
      deviceId,
      lastSeenAt: now,
      status: 'ACTIVE',
    },
  });
}

async function findAll() {
  return prisma.device.findMany({
    orderBy: { lastSeenAt: 'desc' },
  });
}

async function findByDeviceId(deviceId) {
  return prisma.device.findUnique({
    where: { deviceId },
  });
}

module.exports = {
  upsertByDeviceId,
  findAll,
  findByDeviceId,
};
