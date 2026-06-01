function mapDevice(device) {
  return {
    device_id: device.deviceId,
    name: device.name,
    location: device.location,
    status: device.status,
    last_seen_at: device.lastSeenAt,
    created_at: device.createdAt,
    updated_at: device.updatedAt,
  };
}

function mapReading(reading) {
  if (!reading) {
    return null;
  }

  return {
    device_id: reading.deviceId,
    gateway_id: reading.gatewayId,
    voltage: reading.voltage,
    current: reading.current,
    power: reading.power,
    energy: reading.energy,
    rssi: reading.rssi,
    created_at: reading.createdAt,
  };
}

module.exports = {
  mapDevice,
  mapReading,
};
