# Railway Deployment

Backend root directory: `LoRaBackend`

## Adimlar

1. [Railway](https://railway.app) uzerinde yeni proje olustur
2. **Deploy from GitHub** — repo bagla
3. **Root Directory:** `LoRaBackend`
4. **PostgreSQL** plugin ekle — `DATABASE_URL` otomatik atanir
5. **Variables** ekle:

| Variable | Ornek |
|----------|-------|
| `NODE_ENV` | `production` |
| `JWT_SECRET` | uzun rastgele string |
| `GATEWAY_API_KEY` | uzun rastgele string |
| `SOCKET_CORS_ORIGIN` | `*` |
| `CLIENT_ORIGIN` | `*` |

6. Deploy sonrasi public domain olustur
7. Health check: `GET https://<app>.up.railway.app/api/health`

## Build

Railway deploy sirasinda otomatik calisir:

```bash
npm install
npx prisma generate
npx prisma migrate deploy
npm start
```

## Seed (ilk kurulum)

Railway shell veya local:

```bash
npm run db:seed
```

Demo kullanicilar (seed):

- `kullanici1@enerji.com` / `123456`
- `kullanici2@enerji.com` / `123456`

## Mobil production

`.env` veya EAS secrets:

```
EXPO_PUBLIC_PROD_API_URL=https://<app>.up.railway.app
EXPO_PUBLIC_PROD_SOCKET_URL=https://<app>.up.railway.app
```

## ESP32 production

`firmware/gateway/config.h`:

```cpp
#define SERVER_URL "https://<app>.up.railway.app/api/gateway/telemetry"
#define USE_HTTPS true
#define GATEWAY_API_KEY "<GATEWAY_API_KEY from Railway>"
```

## Test

```powershell
# Health
curl https://<app>.up.railway.app/api/health

# Login
curl -X POST https://<app>.up.railway.app/api/auth/login `
  -H "Content-Type: application/json" `
  -d '{"email":"kullanici1@enerji.com","password":"123456"}'

# Telemetry (gateway key)
curl -X POST https://<app>.up.railway.app/api/gateway/telemetry `
  -H "Content-Type: application/json" `
  -H "x-gateway-key: <GATEWAY_API_KEY>" `
  -d '{"gateway_id":"GATEWAY_001","device_id":"METER_001","voltage":220.4,"current":1.25,"power":275.5,"energy":3.42,"rssi":-78}'
```
