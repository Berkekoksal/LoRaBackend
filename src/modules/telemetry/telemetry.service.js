const deviceService = require('../devices/device.service');
const telemetryRepository = require('./telemetry.repository');
const { mapDevice, mapReading } = require('../../shared/utils/mappers');

const DEFAULT_LIMIT = 50;
const MAX_LIMIT = 200;

async function createReading(data, tx) {
  return telemetryRepository.createReading(data, tx);
}

function parseLimit(limitParam) {
  const parsed = parseInt(limitParam, 10);

  if (Number.isNaN(parsed) || parsed < 1) {
    return DEFAULT_LIMIT;
  }

  return Math.min(parsed, MAX_LIMIT);
}

async function getLatestByAllDevices() {
  const devices = await telemetryRepository.findLatestByAllDevices();

  return devices.map((device) => ({
    ...mapDevice(device),
    latest_reading: mapReading(device.readings[0] ?? null),
  }));
}

async function getHistoryByDeviceId(deviceId, limitParam) {
  const device = await deviceService.getDeviceById(deviceId);

  if (!device) {
    return null;
  }

  const limit = parseLimit(limitParam);
  const readings = await telemetryRepository.findHistoryByDeviceId(deviceId, limit);

  return {
    device_id: deviceId,
    readings: readings.map(mapReading),
  };
}

async function getLatestByDeviceId(deviceId) {
  const device = await deviceService.getDeviceById(deviceId);

  if (!device) {
    return null;
  }

  const reading = await telemetryRepository.findLatestByDeviceId(deviceId);

  return {
    device_id: deviceId,
    latest_reading: mapReading(reading),
  };
}

async function getChartByDeviceId(deviceId) {
  const device = await deviceService.getDeviceById(deviceId);

  if (!device) {
    return null;
  }

  const since = new Date(Date.now() - 24 * 60 * 60 * 1000);
  const readings = await telemetryRepository.findChartByDeviceId(deviceId, since);

  return {
    device_id: deviceId,
    points: readings.map((reading) => ({
      timestamp: reading.createdAt,
      power: reading.power,
      voltage: reading.voltage,
    })),
  };
}

module.exports = {
  createReading,
  getLatestByAllDevices,
  getHistoryByDeviceId,
  getLatestByDeviceId,
  getChartByDeviceId,
};
