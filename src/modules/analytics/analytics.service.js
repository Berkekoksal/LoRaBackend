const prisma = require('../../config/prisma');
const { DEVICE_OFFLINE_MINUTES } = require('../../shared/constants/thresholds');
const deviceService = require('../devices/device.service');
const analyticsRepository = require('./analytics.repository');

function getDateKey(date) {
  return date.toISOString().split('T')[0];
}

function computeVoltageStats(readings) {
  if (readings.length === 0) {
    return null;
  }

  const voltages = readings.map((reading) => reading.voltage);
  const min = Math.min(...voltages);
  const max = Math.max(...voltages);
  const avg = voltages.reduce((sum, value) => sum + value, 0) / voltages.length;

  return {
    min: Number(min.toFixed(2)),
    max: Number(max.toFixed(2)),
    avg: Number(avg.toFixed(2)),
  };
}

function computeAverageCurrent(readings) {
  if (readings.length === 0) {
    return null;
  }

  const total = readings.reduce((sum, reading) => sum + reading.current, 0);
  return Number((total / readings.length).toFixed(2));
}

function computeDailyEnergy(readings) {
  const byDeviceAndDate = {};

  for (const reading of readings) {
    const dateKey = getDateKey(reading.createdAt);
    const key = `${reading.deviceId}|${dateKey}`;

    if (!byDeviceAndDate[key]) {
      byDeviceAndDate[key] = [];
    }

    byDeviceAndDate[key].push(reading.energy);
  }

  const byDate = {};

  for (const [key, energies] of Object.entries(byDeviceAndDate)) {
    const dateKey = key.split('|')[1];
    const delta = Math.max(...energies) - Math.min(...energies);

    byDate[dateKey] = (byDate[dateKey] || 0) + delta;
  }

  return Object.entries(byDate)
    .map(([date, energy]) => ({
      date,
      energy: Number(energy.toFixed(2)),
    }))
    .sort((a, b) => a.date.localeCompare(b.date));
}

async function getSummary(deviceId) {
  if (deviceId) {
    const device = await deviceService.getDeviceById(deviceId);

    if (!device) {
      return null;
    }
  }

  const since24h = new Date(Date.now() - 24 * 60 * 60 * 1000);
  const readings24h = await analyticsRepository.findReadingsSince(since24h, deviceId);
  const readings7d = await analyticsRepository.findReadingsSinceDays(7, deviceId);

  const summary = {
    device_id: deviceId || null,
    last_24h_power: readings24h.map((reading) => ({
      timestamp: reading.createdAt,
      power: reading.power,
    })),
    voltage_stats: computeVoltageStats(readings24h),
    average_current: computeAverageCurrent(readings24h),
    daily_energy: computeDailyEnergy(readings7d),
    readings_count_24h: readings24h.length,
  };

  if (!deviceId) {
    const offlineThreshold = new Date(
      Date.now() - DEVICE_OFFLINE_MINUTES * 60 * 1000
    );

    summary.active_devices = await prisma.device.count({
      where: {
        lastSeenAt: { gte: offlineThreshold },
      },
    });
  }

  return summary;
}

module.exports = {
  getSummary,
};
