const { Router } = require('express');
const jwtAuth = require('../../shared/middlewares/jwtAuth');
const asyncHandler = require('../../shared/utils/asyncHandler');
const telemetryController = require('./telemetry.controller');

const router = Router();

router.use(jwtAuth);

router.get('/latest', asyncHandler(telemetryController.getLatestAll));
router.get(
  '/devices/:deviceId/latest',
  asyncHandler(telemetryController.getLatestByDevice)
);
router.get(
  '/devices/:deviceId',
  asyncHandler(telemetryController.getHistoryByDevice)
);

module.exports = router;
