const alertService = require('./alert.service');
const { success, error } = require('../../shared/utils/response');

async function listActive(req, res) {
  const data = await alertService.listActiveAlerts();
  return success(res, data);
}

async function resolve(req, res) {
  const data = await alertService.resolveAlert(req.params.id);

  if (!data) {
    return error(res, 'Alert bulunamadi', 404);
  }

  return success(res, data);
}

module.exports = {
  listActive,
  resolve,
};
