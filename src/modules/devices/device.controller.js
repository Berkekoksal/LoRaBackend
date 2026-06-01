const deviceService = require('./device.service');
const { mapDevice } = require('../../shared/utils/mappers');
const { success } = require('../../shared/utils/response');

async function listDevices(req, res) {
  const devices = await deviceService.listDevices();
  const data = devices.map(mapDevice);
  return success(res, data);
}

module.exports = {
  listDevices,
};
