const gatewayService = require('./gateway.service');
const { success } = require('../../shared/utils/response');

async function receiveTelemetry(req, res) {
  const result = await gatewayService.processTelemetry(req.body);
  return success(res, result, 201);
}

async function health(req, res) {
  return success(res, {
    status: 'ok',
    timestamp: new Date().toISOString(),
  });
}

module.exports = {
  receiveTelemetry,
  health,
};
