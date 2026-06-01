const mobileService = require('./mobile.service');
const { success, error } = require('../../shared/utils/response');

async function getDashboard(req, res) {
  const data = await mobileService.getDashboard();
  return success(res, data);
}

async function getDevices(req, res) {
  const data = await mobileService.getDevices();
  return success(res, data);
}

async function getDeviceById(req, res) {
  const data = await mobileService.getDeviceById(req.params.deviceId);

  if (!data) {
    return error(res, 'Cihaz bulunamadi', 404);
  }

  return success(res, data);
}

async function getDeviceReadings(req, res) {
  const data = await mobileService.getDeviceReadings(
    req.params.deviceId,
    req.query.limit
  );

  if (!data) {
    return error(res, 'Cihaz bulunamadi', 404);
  }

  return success(res, data);
}

async function getDeviceChart(req, res) {
  const data = await mobileService.getDeviceChart(req.params.deviceId);

  if (!data) {
    return error(res, 'Cihaz bulunamadi', 404);
  }

  return success(res, data);
}

module.exports = {
  getDashboard,
  getDevices,
  getDeviceById,
  getDeviceReadings,
  getDeviceChart,
};
