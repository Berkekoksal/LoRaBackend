const { Router } = require('express');
const asyncHandler = require('../../shared/utils/asyncHandler');
const analyticsController = require('./analytics.controller');

const router = Router();

router.get('/summary', asyncHandler(analyticsController.getSummary));

module.exports = router;
