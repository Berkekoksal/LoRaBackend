const { Router } = require('express');
const asyncHandler = require('../../shared/utils/asyncHandler');
const alertController = require('./alert.controller');

const router = Router();

router.get('/active', asyncHandler(alertController.listActive));
router.patch('/:id/resolve', asyncHandler(alertController.resolve));

module.exports = router;
