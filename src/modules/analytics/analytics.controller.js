const analyticsService = require('./analytics.service');
const { success, error } = require('../../shared/utils/response');

async function getSummary(req, res) {
  const deviceId = req.query.device_id || null;
  const data = await analyticsService.getSummary(deviceId);

  if (!data) {
    return error(res, 'Cihaz bulunamadi', 404);
  }

  return success(res, data);
}

module.exports = {
  getSummary,
};
