const telemetryService = require('./telemetry.service');
const { success, error } = require('../../shared/utils/response');

async function getLatestAll(req, res) {
  const data = await telemetryService.getLatestByAllDevices();
  return success(res, data);
}

async function getLatestByDevice(req, res) {
  const { deviceId } = req.params;
  const result = await telemetryService.getLatestByDeviceId(deviceId);

  if (!result) {
    return error(res, 'Cihaz bulunamadi', 404);
  }

  return success(res, result);
}

async function getHistoryByDevice(req, res) {
  const { deviceId } = req.params;
  const result = await telemetryService.getHistoryByDeviceId(deviceId, req.query.limit);

  if (!result) {
    return error(res, 'Cihaz bulunamadi', 404);
  }

  return success(res, result);
}

module.exports = {
  getLatestAll,
  getLatestByDevice,
  getHistoryByDevice,
};
