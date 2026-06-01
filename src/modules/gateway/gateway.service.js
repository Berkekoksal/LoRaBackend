const prisma = require('../../config/prisma');
const deviceService = require('../devices/device.service');
const telemetryService = require('../telemetry/telemetry.service');
const alertService = require('../alerts/alert.service');
const systemlogService = require('../systemlog/systemlog.service');
const { mapReading } = require('../../shared/utils/mappers');
const { getIO } = require('../../config/socket');

async function upsertGateway(gatewayId, tx) {
  const now = new Date();

  return tx.gateway.upsert({
    where: { gatewayId },
    update: { lastSeenAt: now },
    create: { gatewayId, lastSeenAt: now },
  });
}

async function processTelemetry(payload) {
  const { gateway_id, device_id, voltage, current, power, energy, rssi } = payload;

  return prisma.$transaction(async (tx) => {
    await upsertGateway(gateway_id, tx);
    await deviceService.upsertDevice(device_id, tx);

    const reading = await telemetryService.createReading(
      {
        deviceId: device_id,
        gatewayId: gateway_id,
        voltage,
        current,
        power,
        energy,
        rssi: rssi ?? null,
      },
      tx
    );

    await systemlogService.logEvent(
      {
        source: 'gateway',
        level: 'INFO',
        message: `Telemetry received: gatewayId=${gateway_id} deviceId=${device_id} readingId=${reading.id}`,
      },
      tx
    );

    const createdAlerts = await alertService.evaluateTelemetry(
      {
        device_id,
        voltage,
        current,
        rssi: rssi ?? null,
      },
      tx
    );

    for (const alert of createdAlerts) {
      await systemlogService.logEvent(
        {
          source: 'alerts',
          level: alert.severity,
          message: `Alert created: id=${alert.id} deviceId=${alert.deviceId} type=${alert.type}`,
        },
        tx
      );
    }

    return reading;
  }).then((reading) => {
    const payload = mapReading(reading);
    try {
      getIO().emit('new-reading', payload);
      console.log(
        `[READING] ${reading.deviceId} - ${reading.power} W - ${new Date().toISOString()}`
      );
    } catch (err) {
      console.error('[ERROR] Socket emit failed:', err.message);
    }

    return {
      gateway_id: reading.gatewayId,
      device_id: reading.deviceId,
      reading_id: reading.id,
      created_at: reading.createdAt,
    };
  });
}

module.exports = {
  processTelemetry,
};
