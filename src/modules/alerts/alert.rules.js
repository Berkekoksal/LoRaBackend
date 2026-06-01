const {
  HIGH_VOLTAGE,
  LOW_VOLTAGE,
  HIGH_CURRENT,
  WEAK_SIGNAL_RSSI,
} = require('../../shared/constants/thresholds');

function evaluateAlertRules({ device_id, voltage, current, rssi }) {
  const alerts = [];

  if (voltage > HIGH_VOLTAGE) {
    alerts.push({
      deviceId: device_id,
      type: 'HIGH_VOLTAGE',
      message: `Yuksek voltaj: ${voltage}V (esik: ${HIGH_VOLTAGE}V)`,
      severity: 'WARNING',
    });
  }

  if (voltage < LOW_VOLTAGE) {
    alerts.push({
      deviceId: device_id,
      type: 'LOW_VOLTAGE',
      message: `Dusuk voltaj: ${voltage}V (esik: ${LOW_VOLTAGE}V)`,
      severity: 'WARNING',
    });
  }

  if (current > HIGH_CURRENT) {
    alerts.push({
      deviceId: device_id,
      type: 'HIGH_CURRENT',
      message: `Yuksek akim: ${current}A (esik: ${HIGH_CURRENT}A)`,
      severity: 'CRITICAL',
    });
  }

  if (rssi !== null && rssi !== undefined && rssi < WEAK_SIGNAL_RSSI) {
    alerts.push({
      deviceId: device_id,
      type: 'WEAK_SIGNAL',
      message: `Zayif LoRa sinyali: ${rssi} dBm (esik: ${WEAK_SIGNAL_RSSI} dBm)`,
      severity: 'INFO',
    });
  }

  return alerts;
}

module.exports = {
  evaluateAlertRules,
};
