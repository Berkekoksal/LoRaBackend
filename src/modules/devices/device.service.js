const deviceRepository = require('./device.repository');

async function upsertDevice(deviceId, tx) {
  return deviceRepository.upsertByDeviceId(deviceId, tx);
}

async function listDevices() {
  return deviceRepository.findAll();
}

async function getDeviceById(deviceId) {
  return deviceRepository.findByDeviceId(deviceId);
}

module.exports = {
  upsertDevice,
  listDevices,
  getDeviceById,
};
