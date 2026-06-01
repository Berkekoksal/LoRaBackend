const jwt = require('jsonwebtoken');
const { JWT_SECRET } = require('../../config/env');
const { error } = require('../utils/response');

function jwtAuth(req, res, next) {
  const header = req.headers.authorization;

  if (!header || !header.startsWith('Bearer ')) {
    return error(res, 'Token bulunamadi', 401);
  }

  const token = header.split(' ')[1];

  if (!JWT_SECRET) {
    return error(res, 'JWT yapilandirilmamis', 500);
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.user = decoded;
    next();
  } catch (err) {
    return error(res, 'Gecersiz token', 401);
  }
}

module.exports = jwtAuth;
