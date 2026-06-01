const prisma = require('../../config/prisma');

async function createAlert(data, tx = prisma) {
  return tx.alert.create({
    data: {
      deviceId: data.deviceId,
      type: data.type,
      message: data.message,
      severity: data.severity,
    },
  });
}

async function findById(id, tx = prisma) {
  return tx.alert.findUnique({
    where: { id },
  });
}

async function findActiveUnresolved(deviceId, type, tx = prisma) {
  return tx.alert.findFirst({
    where: {
      deviceId,
      type,
      isResolved: false,
    },
  });
}

async function findAllActive() {
  return prisma.alert.findMany({
    where: { isResolved: false },
    orderBy: { createdAt: 'desc' },
  });
}

async function resolveById(id, tx = prisma) {
  return tx.alert.update({
    where: { id },
    data: {
      isResolved: true,
      resolvedAt: new Date(),
    },
  });
}

module.exports = {
  createAlert,
  findById,
  findActiveUnresolved,
  findAllActive,
  resolveById,
};
