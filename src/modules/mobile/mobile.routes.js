const { Router } = require('express');
const jwtAuth = require('../../shared/middlewares/jwtAuth');
const asyncHandler = require('../../shared/utils/asyncHandler');
const mobileController = require('./mobile.controller');

const router = Router();

router.use(jwtAuth);

router.get('/dashboard', asyncHandler(mobileController.getDashboard));
router.get('/devices', asyncHandler(mobileController.getDevices));
router.get(
  '/devices/:deviceId/chart',
  asyncHandler(mobileController.getDeviceChart)
);
router.get(
  '/devices/:deviceId/readings',
  asyncHandler(mobileController.getDeviceReadings)
);
router.get('/devices/:deviceId', asyncHandler(mobileController.getDeviceById));

module.exports = router;
