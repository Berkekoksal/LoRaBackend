const authService = require('./auth.service');
const { success, error } = require('../../shared/utils/response');

async function register(req, res) {
  try {
    const data = await authService.register(req.body);
    return success(res, data, 201);
  } catch (err) {
    return error(res, err.message, err.statusCode || 500);
  }
}

async function login(req, res) {
  try {
    const data = await authService.login(req.body);
    return success(res, data);
  } catch (err) {
    return error(res, err.message, err.statusCode || 500);
  }
}

module.exports = {
  register,
  login,
};
