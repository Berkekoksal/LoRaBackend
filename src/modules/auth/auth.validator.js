const { error } = require('../../shared/utils/response');

function validateRegister(req, res, next) {
  const { email, password, displayName } = req.body || {};
  const errors = [];

  if (!email || typeof email !== 'string' || !email.trim()) {
    errors.push('email zorunludur');
  }

  if (!password || typeof password !== 'string' || password.length < 6) {
    errors.push('password en az 6 karakter olmalidir');
  }

  if (displayName !== undefined && displayName !== null && typeof displayName !== 'string') {
    errors.push('displayName gecerli bir metin olmalidir');
  }

  if (errors.length > 0) {
    return error(res, errors.join('; '), 400);
  }

  next();
}

function validateLogin(req, res, next) {
  const { email, password } = req.body || {};
  const errors = [];

  if (!email || typeof email !== 'string' || !email.trim()) {
    errors.push('email zorunludur');
  }

  if (!password || typeof password !== 'string') {
    errors.push('password zorunludur');
  }

  if (errors.length > 0) {
    return error(res, errors.join('; '), 400);
  }

  next();
}

module.exports = {
  validateRegister,
  validateLogin,
};
