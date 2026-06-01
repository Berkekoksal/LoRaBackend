const { NODE_ENV } = require('../../config/env');

function errorHandler(err, req, res, next) {
  const statusCode = err.statusCode || 500;
  const message = err.message || 'Sunucu hatasi';

  const response = {
    success: false,
    message,
  };

  if (NODE_ENV === 'development' && err.stack) {
    response.stack = err.stack;
  }

  res.status(statusCode).json(response);
}

module.exports = errorHandler;
