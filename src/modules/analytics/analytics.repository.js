const prisma = require('../../config/prisma');

async function findReadingsSince(since, deviceId) {
  return prisma.telemetryReading.findMany({
    where: {
      createdAt: { gte: since },
      ...(deviceId ? { deviceId } : {}),
    },
    orderBy: { createdAt: 'asc' },
    select: {
      deviceId: true,
      createdAt: true,
      power: true,
      voltage: true,
      current: true,
      energy: true,
    },
  });
}

async function findReadingsSinceDays(days, deviceId) {
  const since = new Date(Date.now() - days * 24 * 60 * 60 * 1000);
  return findReadingsSince(since, deviceId);
}

module.exports = {
  findReadingsSince,
  findReadingsSinceDays,
};
