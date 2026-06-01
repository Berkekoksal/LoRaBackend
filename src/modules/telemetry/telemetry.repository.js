const prisma = require('../../config/prisma');

async function createReading(data, tx = prisma) {
  return tx.telemetryReading.create({
    data: {
      deviceId: data.deviceId,
      gatewayId: data.gatewayId,
      voltage: data.voltage,
      current: data.current,
      power: data.power,
      energy: data.energy,
      rssi: data.rssi ?? null,
    },
  });
}

async function findLatestByAllDevices() {
  return prisma.device.findMany({
    include: {
      readings: {
        orderBy: { createdAt: 'desc' },
        take: 1,
      },
    },
    orderBy: { deviceId: 'asc' },
  });
}

async function findHistoryByDeviceId(deviceId, limit) {
  return prisma.telemetryReading.findMany({
    where: { deviceId },
    orderBy: { createdAt: 'desc' },
    take: limit,
  });
}

async function findLatestByDeviceId(deviceId) {
  return prisma.telemetryReading.findFirst({
    where: { deviceId },
    orderBy: { createdAt: 'desc' },
  });
}

async function findChartByDeviceId(deviceId, since) {
  return prisma.telemetryReading.findMany({
    where: {
      deviceId,
      createdAt: { gte: since },
    },
    orderBy: { createdAt: 'asc' },
    select: {
      createdAt: true,
      power: true,
      voltage: true,
    },
  });
}

module.exports = {
  createReading,
  findLatestByAllDevices,
  findHistoryByDeviceId,
  findLatestByDeviceId,
  findChartByDeviceId,
};
