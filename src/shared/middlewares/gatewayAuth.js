const { GATEWAY_API_KEY } = require('../../config/env');
const { error } = require('../utils/response');

function gatewayAuth(req, res, next) {
  if (!GATEWAY_API_KEY) {
    return error(res, 'Gateway API key yapilandirilmamis', 500);
  }

  const gatewayKey = req.headers['x-gateway-key'];

  if (gatewayKey !== GATEWAY_API_KEY) {
    return error(res, 'Yetkisiz gateway istegi', 401);
  }

  next();
}

module.exports = gatewayAuth;
