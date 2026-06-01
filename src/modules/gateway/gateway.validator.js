const { error } = require('../../shared/utils/response');

const REQUIRED_STRING_FIELDS = ['gateway_id', 'device_id'];
const REQUIRED_NUMBER_FIELDS = ['voltage', 'current', 'power', 'energy'];
const ALLOWED_DEVICE_IDS = ['METER_001', 'METER_002', 'SAYAC_001', 'SAYAC_002'];

function isNonEmptyString(value) {
  return typeof value === 'string' && value.trim().length > 0;
}

function isValidNumber(value) {
  return typeof value === 'number' && !Number.isNaN(value);
}

function validateTelemetryPayload(body) {
  const errors = [];

  if (!body || typeof body !== 'object') {
    return ['Gecersiz JSON govdesi'];
  }

  for (const field of REQUIRED_STRING_FIELDS) {
    if (!isNonEmptyString(body[field])) {
      errors.push(`${field} zorunlu ve bos olmayan bir metin olmalidir`);
    }
  }

  if (isNonEmptyString(body.device_id) && !ALLOWED_DEVICE_IDS.includes(body.device_id.trim())) {
    errors.push(`device_id izin verilen cihazlardan biri olmalidir: ${ALLOWED_DEVICE_IDS.join(', ')}`);
  }

  for (const field of REQUIRED_NUMBER_FIELDS) {
    if (!isValidNumber(body[field])) {
      errors.push(`${field} gecerli bir sayi olmalidir`);
    }
  }

  if (isValidNumber(body.voltage) && (body.voltage < 0 || body.voltage > 300)) {
    errors.push('voltage 0-300 V araliginda olmalidir');
  }

  if (isValidNumber(body.current) && (body.current < 0 || body.current > 100)) {
    errors.push('current 0-100 A araliginda olmalidir');
  }

  if (isValidNumber(body.power) && body.power < 0) {
    errors.push('power 0 dan kucuk olamaz');
  }

  if (isValidNumber(body.energy) && body.energy < 0) {
    errors.push('energy 0 dan kucuk olamaz');
  }

  if (body.rssi !== undefined && body.rssi !== null) {
    if (!Number.isInteger(body.rssi)) {
      errors.push('rssi tam sayi olmalidir');
    }
  }

  return errors;
}

function validateTelemetry(req, res, next) {
  const errors = validateTelemetryPayload(req.body);

  if (errors.length > 0) {
    return res.status(400).json({
      success: false,
      message: 'Gecersiz telemetri verisi',
      errors,
    });
  }

  next();
}

module.exports = {
  validateTelemetry,
  validateTelemetryPayload,
};
