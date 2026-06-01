const { Router } = require('express');
const asyncHandler = require('../../shared/utils/asyncHandler');
const { validateRegister, validateLogin } = require('./auth.validator');
const authController = require('./auth.controller');

const router = Router();

router.post('/register', validateRegister, asyncHandler(authController.register));
router.post('/login', validateLogin, asyncHandler(authController.login));

module.exports = router;
