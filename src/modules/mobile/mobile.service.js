const prisma = require('../../config/prisma');
const { DEVICE_OFFLINE_MINUTES } = require('../../shared/constants/thresholds');
const deviceService = require('../devices/device.service');
const telemetryService = require('../telemetry/telemetry.service');
const { mapDevice } = require('../../shared/utils/mappers');

function buildLatestReadingEntry(device, reading) {
  if (!reading) {
    return {
      device_id: device.device_id,
      name: device.name,
      voltage: null,
      current: null,
      power: null,
      energy: null,
      rssi: null,
      status: device.status,
      last_seen_at: device.last_seen_at,
    };
  }

  return {
    device_id: device.device_id,
    name: device.name,
    voltage: reading.voltage,
    current: reading.current,
    power: reading.power,
    energy: reading.energy,
    rssi: reading.rssi,
    status: device.status,
    last_seen_at: device.last_seen_at,
  };
}

function buildDeviceSummary(device, reading) {
  return {
    ...device,
    power: reading?.power ?? null,
    energy: reading?.energy ?? null,
    voltage: reading?.voltage ?? null,
    rssi: reading?.rssi ?? null,
  };
}

async function getDashboard() {
  const offlineThreshold = new Date(Date.now() - DEVICE_OFFLINE_MINUTES * 60 * 1000);

  const [totalDevices, activeDevices, latestData] = await Promise.all([
    prisma.device.count(),
    prisma.device.count({
      where: {
        lastSeenAt: { gte: offlineThreshold },
      },
    }),
    telemetryService.getLatestByAllDevices(),
  ]);

  const latestReadings = latestData.map((item) =>
    buildLatestReadingEntry(item, item.latest_reading)
  );

  const totalEnergy = latestData.reduce((sum, item) => {
    const energy = item.latest_reading?.energy ?? 0;
    return sum + energy;
  }, 0);

  return {
    total_devices: totalDevices,
    active_devices: activeDevices,
    total_energy: Number(totalEnergy.toFixed(2)),
    latest_readings: latestReadings,
  };
}

async function getDevices() {
  const latestData = await telemetryService.getLatestByAllDevices();

  return latestData.map((item) =>
    buildDeviceSummary(
      {
        device_id: item.device_id,
        name: item.name,
        location: item.location,
        status: item.status,
        last_seen_at: item.last_seen_at,
      },
      item.latest_reading
    )
  );
}

async function getDeviceById(deviceId) {
  const device = await deviceService.getDeviceById(deviceId);

  if (!device) {
    return null;
  }

  const latest = await telemetryService.getLatestByDeviceId(deviceId);

  return {
    ...mapDevice(device),
    latest_reading: latest.latest_reading,
  };
}

async function getDeviceReadings(deviceId, limitParam) {
  return telemetryService.getHistoryByDeviceId(deviceId, limitParam);
}

async function getDeviceChart(deviceId) {
  return telemetryService.getChartByDeviceId(deviceId);
}

module.exports = {
  getDashboard,
  getDevices,
  getDeviceById,
  getDeviceReadings,
  getDeviceChart,
};
