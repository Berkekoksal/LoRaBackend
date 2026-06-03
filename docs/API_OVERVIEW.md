# API Overview

Bu dokuman LoRaBackend REST API ozetini icerir.

## Auth API

- **POST** `/api/auth/register`
  - **Body**: `email`, `password`, `displayName?`
  - **201**: `{ user, token }`

- **POST** `/api/auth/login`
  - **Body**: `email`, `password`
  - **200**: `{ user, token }`

Demo kullanicilar (seed):

- `kullanici1@enerji.com` / `123456` — Kullanıcı 1
- `kullanici2@enerji.com` / `123456` — Kullanıcı 2

## Gateway API

- **POST** `/api/gateway/telemetry`
  - **Auth**: `x-gateway-key` (Gateway API key)
  - **Body**: `gateway_id`, `device_id`, `voltage`, `current`, `power`, `energy`, `rssi?`
  - **device_id**: `METER_001`, `METER_002`, `SAYAC_001`, `SAYAC_002`
  - **201**: kayit basarili + Socket.IO `new-reading` yayini
  - **400**: payload dogrulama hatasi
  - **401**: yetkisiz gateway istegi

- **GET** `/api/gateway/health`
  - Gateway erisim testi

## Devices

- **GET** `/api/devices`
  - Cihaz listesi (Device Registry) — acik endpoint

## Telemetry (JWT gerekli)

- **GET** `/api/telemetry/latest`
  - **Auth**: `Authorization: Bearer <token>`
- **GET** `/api/telemetry/devices/:deviceId/latest`
- **GET** `/api/telemetry/devices/:deviceId?limit=10`

## Alerts

- **GET** `/api/alerts/active`
- **PATCH** `/api/alerts/:id/resolve`

## Mobile (JWT gerekli)

Tum `/api/mobile/*` endpointleri JWT ile korunur.

- **GET** `/api/mobile/dashboard`
- **GET** `/api/mobile/devices`
- **GET** `/api/mobile/devices/:deviceId`
- **GET** `/api/mobile/devices/:deviceId/readings`
- **GET** `/api/mobile/devices/:deviceId/chart`

## Analytics

- **GET** `/api/analytics/summary`
- **GET** `/api/analytics/summary?device_id=METER_001`

## Health

- **GET** `/api/health` — Railway health check
- **GET** `/health` — Uygulama + veritabani durumu (DB kapali ise 503)

## Socket.IO

- **URL**: Backend origin (ornek: `http://192.168.1.42:3000`)
- **Event**: `new-reading`
- **Payload** (snake_case):

```json
{
  "device_id": "METER_001",
  "gateway_id": "GATEWAY_001",
  "voltage": 220.4,
  "current": 1.25,
  "power": 275.5,
  "energy": 3.42,
  "rssi": -78,
  "created_at": "2026-05-29T12:00:00.000Z"
}
```

Mobil uygulama bu eventi dinleyerek dashboard'u anlik gunceller.
