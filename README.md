# LoRa Backend — Elektrik Tuketimi Izleme Sistemi

LoRa tabanli elektrik tuketimi izleme sistemi icin Node.js + Express backend.

Gateway ESP32 cihazlari telemetri verisini HTTP POST ile gonderir; mobil uygulama JWT ile REST API ve Socket.IO uzerinden anlik veri okur.

## Teknolojiler

- Node.js + Express 5
- PostgreSQL + Prisma 6
- Socket.IO (anlik `new-reading` yayini)
- JWT auth (mobil kullanicilar)
- Gateway API key (ESP32)

## Kurulum

```powershell
npm install
Copy-Item .env.example .env
npm run db:migrate
npm run db:seed
npm run dev
```

## Ortam Degiskenleri

| Degisken | Aciklama |
|----------|----------|
| `PORT` | Sunucu portu (varsayilan: 3000) |
| `DATABASE_URL` | PostgreSQL baglanti adresi |
| `GATEWAY_API_KEY` | Gateway ESP32 API anahtari |
| `JWT_SECRET` | Mobil JWT imza anahtari |
| `JWT_EXPIRES_IN` | Token suresi (varsayilan: 7d) |
| `SOCKET_CORS_ORIGIN` | Socket.IO CORS (varsayilan: *) |
| `CLIENT_ORIGIN` | Express CORS (varsayilan: *) |

## Auth

```powershell
# Login
$body = '{"email":"kullanici1@enerji.com","password":"123456"}'
$r = Invoke-RestMethod -Uri "http://localhost:3000/api/auth/login" -Method POST -ContentType "application/json" -Body $body
$token = $r.data.token

# JWT ile mobile API
$headers = @{ Authorization = "Bearer $token" }
Invoke-RestMethod -Uri "http://localhost:3000/api/mobile/devices" -Headers $headers
```

## Socket.IO

Telemetri kaydedildiginde `new-reading` eventi yayinlanir. Mobil uygulama ayni origin uzerinden baglanir.

## Demo kullanicilar (seed)

| E-posta | Sifre | displayName |
|---------|-------|-------------|
| `kullanici1@enerji.com` | `123456` | Kullanıcı 1 |
| `kullanici2@enerji.com` | `123456` | Kullanıcı 2 |

Olusturma: `npm run db:seed` (upsert — yoksa ekler, varsa gunceller)

## Render Deploy

Detaylar: [docs/RENDER_DEPLOY.md](docs/RENDER_DEPLOY.md)

## Railway Deploy

Detaylar: [docs/RAILWAY_DEPLOY.md](docs/RAILWAY_DEPLOY.md)

- Root directory: `LoRaBackend`
- Health check: `GET /api/health`
- Build: `prisma migrate deploy` otomatik (`railway.json`)

## Dokumanlar

- [docs/API_OVERVIEW.md](docs/API_OVERVIEW.md)
- [docs/ESP32_GATEWAY.md](docs/ESP32_GATEWAY.md)
- [docs/RAILWAY_DEPLOY.md](docs/RAILWAY_DEPLOY.md)
- [../firmware/README.md](../firmware/README.md)

## Calistirma

```bash
npm run dev    # gelistirme (nodemon)
npm start      # production
```

Sunucu `0.0.0.0` adresinde dinler; ESP32 gateway ayni agdan veya internet uzerinden erisebilir.

## Sprint 2 — Veritabani Kurulumu

PostgreSQL servisinin calistigindan emin olun. Veritabani yoksa olusturun:

```sql
CREATE DATABASE lora_energy_db;
```

Migration uygulama:

```powershell
npm run db:migrate
```

Alternatif (production / CI):

```powershell
npx prisma migrate deploy
```

Prisma Studio ile tablolari inceleme:

```powershell
npm run db:studio
```

Tablolar: `Gateway`, `Device`, `TelemetryReading`, `Alert`, `SystemLog`

## Health Test (Sprint 2)

```powershell
npm run dev
Invoke-RestMethod -Uri "http://localhost:3000/health"
```

PostgreSQL bagli iken beklenen cevap:

```json
{
  "success": true,
  "data": {
    "status": "ok",
    "database": "connected",
    "timestamp": "2026-05-26T..."
  }
}
```

PostgreSQL kapali iken: `503` ve `"Veritabani baglantisi kurulamadi"`

## Sprint 3 — Gateway Telemetry API

### Endpointler

| Method | Endpoint | Auth | Aciklama |
|--------|----------|------|----------|
| POST | `/api/gateway/telemetry` | `x-gateway-key` | Telemetri kaydi |
| GET | `/api/gateway/health` | Hayir | Gateway baglanti testi |
| GET | `/health` | Hayir | Uygulama + veritabani durumu |

### Telemetri gonderme (PowerShell)

```powershell
$headers = @{
  "Content-Type" = "application/json"
  "x-gateway-key" = "bitirme-gateway-key-123"
}
$body = '{"gateway_id":"GATEWAY_001","device_id":"SAYAC_001","voltage":220.4,"current":1.25,"power":275.5,"energy":12.84,"rssi":-72}'
Invoke-RestMethod -Uri "http://localhost:3000/api/gateway/telemetry" -Method POST -Headers $headers -Body $body
```

Beklenen cevap (`201`):

```json
{
  "success": true,
  "data": {
    "gateway_id": "GATEWAY_001",
    "device_id": "SAYAC_001",
    "reading_id": 1,
    "created_at": "2026-05-26T..."
  }
}
```

### Gateway health testi

```powershell
Invoke-RestMethod -Uri "http://localhost:3000/api/gateway/health"
```

## Sprint 4 — Device Registry ve Telemetry Okuma API

### Endpointler

| Method | Endpoint | Aciklama |
|--------|----------|----------|
| GET | `/api/devices` | Tum cihazlar |
| GET | `/api/telemetry/latest` | Tum cihazlarin son olcumu |
| GET | `/api/telemetry/devices/:deviceId/latest` | Cihazin son olcumu |
| GET | `/api/telemetry/devices/:deviceId?limit=10` | Gecmis olcumler (varsayilan 50, max 200) |

### Okuma testleri (PowerShell)

Once telemetri gonderin (Sprint 3), ardindan:

```powershell
Invoke-RestMethod -Uri "http://localhost:3000/api/devices"
Invoke-RestMethod -Uri "http://localhost:3000/api/telemetry/latest"
Invoke-RestMethod -Uri "http://localhost:3000/api/telemetry/devices/SAYAC_001/latest"
Invoke-RestMethod -Uri "http://localhost:3000/api/telemetry/devices/SAYAC_001?limit=10"
```

Bilinmeyen cihaz: `404` ve `"Cihaz bulunamadi"`

## Sprint 7 — Final Notlari

- **Alert resolve**: `PATCH /api/alerts/:id/resolve`
- **SystemLog**: gateway telemetry alimi, alert olusumu ve resolve islemleri DB'ye loglanir
- **Dokumanlar**:
  - `docs/API_OVERVIEW.md`
  - `docs/ESP32_GATEWAY.md`

### Alert resolve testi (PowerShell)

> Once `GET /api/alerts/active` ile bir `id` alin.

```powershell
Invoke-RestMethod -Uri "http://localhost:3000/api/alerts/active"
Invoke-RestMethod -Uri "http://localhost:3000/api/alerts/1/resolve" -Method PATCH
Invoke-RestMethod -Uri "http://localhost:3000/api/alerts/active"
```

## Sprint 5 — Alert Modulu ve Mobile API

### Alert endpointleri

| Method | Endpoint | Aciklama |
|--------|----------|----------|
| GET | `/api/alerts/active` | Cozulmemis alarmlar |

Telemetri kaydindan sonra esik kurallari otomatik calisir (voltaj, akim, RSSI).

### Mobile endpointleri

| Method | Endpoint | Aciklama |
|--------|----------|----------|
| GET | `/api/mobile/dashboard` | Ozet kartlar + son olcumler |
| GET | `/api/mobile/devices` | Cihaz listesi |
| GET | `/api/mobile/devices/:deviceId` | Cihaz detayi |
| GET | `/api/mobile/devices/:deviceId/readings` | Gecmis olcumler |
| GET | `/api/mobile/devices/:deviceId/chart` | Son 24 saat guc grafigi |

### Alarm testi (yuksek voltaj)

```powershell
$headers = @{
  "Content-Type" = "application/json"
  "x-gateway-key" = "bitirme-gateway-key-123"
}
$body = '{"gateway_id":"GATEWAY_001","device_id":"SAYAC_001","voltage":260,"current":1.25,"power":275.5,"energy":12.84,"rssi":-72}'
Invoke-RestMethod -Uri "http://localhost:3000/api/gateway/telemetry" -Method POST -Headers $headers -Body $body
Invoke-RestMethod -Uri "http://localhost:3000/api/alerts/active"
```

### Mobile testi

```powershell
Invoke-RestMethod -Uri "http://localhost:3000/api/mobile/dashboard"
Invoke-RestMethod -Uri "http://localhost:3000/api/mobile/devices"
Invoke-RestMethod -Uri "http://localhost:3000/api/mobile/devices/SAYAC_001"
Invoke-RestMethod -Uri "http://localhost:3000/api/mobile/devices/SAYAC_001/chart"
```

## Sprint 6 — Analytics Modulu

### Endpoint

| Method | Endpoint | Aciklama |
|--------|----------|----------|
| GET | `/api/analytics/summary` | Genel analitik ozet |
| GET | `/api/analytics/summary?device_id=SAYAC_001` | Cihaza ozel ozet |

Donen alanlar: `last_24h_power`, `voltage_stats`, `average_current`, `daily_energy`, `readings_count_24h`, `active_devices` (genel ozet).

### Test (PowerShell)

```powershell
Invoke-RestMethod -Uri "http://localhost:3000/api/analytics/summary"
Invoke-RestMethod -Uri "http://localhost:3000/api/analytics/summary?device_id=SAYAC_001"
```

Bilinmeyen cihaz: `404` ve `"Cihaz bulunamadi"`
# LoRaBackend
