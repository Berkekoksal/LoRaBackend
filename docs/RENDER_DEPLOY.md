# Render Deployment

Backend root directory: `LoRaBackend`

Production URL (ornek): `https://lorabackend.onrender.com`

## Adimlar

1. [Render](https://render.com) uzerinde **Web Service** olustur
2. Repo bagla; **Root Directory:** `LoRaBackend`
3. **PostgreSQL** ekle — `DATABASE_URL` Environment'a bagla
4. **Environment Variables:**

| Variable | Aciklama |
|----------|----------|
| `NODE_ENV` | `production` |
| `JWT_SECRET` | uzun rastgele string |
| `GATEWAY_API_KEY` | firmware `config.h` ile **ayni** deger |
| `SOCKET_CORS_ORIGIN` | `*` |
| `CLIENT_ORIGIN` | `*` |

5. **Build Command:**

```bash
npm install && npx prisma generate && npx prisma migrate deploy
```

6. **Start Command:** `npm start`
7. Health: `GET https://lorabackend.onrender.com/api/health`
8. DB + kullanicilar: `GET https://lorabackend.onrender.com/health` (503 = DB bagli degil)

## Seed (ilk kurulum — zorunlu)

Render Shell veya lokal (production `DATABASE_URL` ile):

```bash
npm run db:seed
```

Demo kullanicilar (upsert):

- `kullanici1@enerji.com` / `123456` — Kullanıcı 1
- `kullanici2@enerji.com` / `123456` — Kullanıcı 2

## Mobil uygulama

`mobile-app/.env`:

```
EXPO_PUBLIC_API_BASE_URL=https://lorabackend.onrender.com
EXPO_PUBLIC_SOCKET_URL=https://lorabackend.onrender.com
EXPO_PUBLIC_PROD_API_URL=https://lorabackend.onrender.com
EXPO_PUBLIC_PROD_SOCKET_URL=https://lorabackend.onrender.com
```

Mock flag'leri kapali tutun. `.env` degisince Metro'yu yeniden baslatin.

## ESP32 gateway

`firmware/gateway/config.h`:

```cpp
#define SERVER_URL "https://lorabackend.onrender.com/api/gateway/telemetry"
#define USE_HTTPS true
#define GATEWAY_API_KEY "<Render GATEWAY_API_KEY>"
```

## Test (PowerShell)

```powershell
Invoke-RestMethod https://lorabackend.onrender.com/api/health

$body = '{"email":"kullanici1@enerji.com","password":"123456"}'
$r = Invoke-RestMethod -Uri "https://lorabackend.onrender.com/api/auth/login" -Method POST -ContentType "application/json" -Body $body
$h = @{ Authorization = "Bearer $($r.data.token)" }
Invoke-RestMethod -Uri "https://lorabackend.onrender.com/api/mobile/devices" -Headers $h
```

**Not:** Free tier ilk istekte uyku modundan cikabilir (30–60 sn gecikme normal).
