const { Router } = require('express');
const asyncHandler = require('../../shared/utils/asyncHandler');
const deviceController = require('./device.controller');

const router = Router();

router.get('/', asyncHandler(deviceController.listDevices));

module.exports = router;
