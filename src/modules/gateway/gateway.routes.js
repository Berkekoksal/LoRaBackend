const { Router } = require('express');
const gatewayAuth = require('../../shared/middlewares/gatewayAuth');
const asyncHandler = require('../../shared/utils/asyncHandler');
const { validateTelemetry } = require('./gateway.validator');
const gatewayController = require('./gateway.controller');

const router = Router();

router.get('/health', asyncHandler(gatewayController.health));

router.post(
  '/telemetry',
  gatewayAuth,
  validateTelemetry,
  asyncHandler(gatewayController.receiveTelemetry)
);

module.exports = router;
