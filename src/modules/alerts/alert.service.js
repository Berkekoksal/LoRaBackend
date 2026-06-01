const alertRepository = require('./alert.repository');
const { evaluateAlertRules } = require('./alert.rules');
const systemlogService = require('../systemlog/systemlog.service');

function mapAlert(alert) {
  return {
    id: alert.id,
    device_id: alert.deviceId,
    type: alert.type,
    message: alert.message,
    severity: alert.severity,
    is_resolved: alert.isResolved,
    created_at: alert.createdAt,
    resolved_at: alert.resolvedAt,
  };
}

async function evaluateTelemetry(reading, tx) {
  const rules = evaluateAlertRules({
    device_id: reading.device_id,
    voltage: reading.voltage,
    current: reading.current,
    rssi: reading.rssi,
  });

  const created = [];

  for (const rule of rules) {
    const existing = await alertRepository.findActiveUnresolved(
      rule.deviceId,
      rule.type,
      tx
    );

    if (existing) {
      continue;
    }

    const alert = await alertRepository.createAlert(rule, tx);
    created.push(alert);
  }

  return created;
}

async function listActiveAlerts() {
  const alerts = await alertRepository.findAllActive();
  return alerts.map(mapAlert);
}

async function resolveAlert(id) {
  const alertId = Number.parseInt(id, 10);

  if (Number.isNaN(alertId)) {
    return null;
  }

  const existing = await alertRepository.findById(alertId);

  if (!existing) {
    return null;
  }

  if (existing.isResolved) {
    return mapAlert(existing);
  }

  const resolved = await alertRepository.resolveById(alertId);

  await systemlogService.logEvent({
    source: 'alerts',
    level: 'INFO',
    message: `Alert resolved: id=${resolved.id} deviceId=${resolved.deviceId} type=${resolved.type}`,
  });

  return mapAlert(resolved);
}

module.exports = {
  evaluateTelemetry,
  listActiveAlerts,
  resolveAlert,
  mapAlert,
};
