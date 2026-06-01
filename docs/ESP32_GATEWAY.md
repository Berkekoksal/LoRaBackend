# ESP32 Gateway Entegrasyonu

Bu dokuman Gateway ESP32 cihazinin backend ile nasil konusacagini ozetler.

Firmware kaynak kodu: `../firmware/gateway/gateway.ino`

## Ag ve Dinleme Adresi

- Bilgisayar (backend) ve ESP32 gateway **ayni Wi-Fi aginda** olmali.
- Backend `0.0.0.0` uzerinden dinler (`src/server.js`).
- ESP32 tarafinda `localhost` kullanilmaz; bilgisayarin IP adresi veya Railway domain kullanilir.

Ornek (yerel):

```
http://BILGISAYAR_IP:3000/api/gateway/telemetry
```

Ornek (Railway):

```
https://your-app.up.railway.app/api/gateway/telemetry
```

## Header (API Key)

Her telemetri isteginde header gonderin:

- `Content-Type: application/json`
- `x-gateway-key: <GATEWAY_API_KEY>`

`GATEWAY_API_KEY` degeri backend `.env` / Railway variables icinde bulunur.

## Payload Ornegi

```json
{
  "gateway_id": "GATEWAY_001",
  "device_id": "METER_001",
  "voltage": 220.4,
  "current": 1.25,
  "power": 275.5,
  "energy": 12.84,
  "rssi": -72
}
```

Izin verilen `device_id` degerleri: `METER_001`, `METER_002`, `SAYAC_001`, `SAYAC_002`

## LoRa Verici Payload

Vericiler LoRa uzerinden kisa JSON gonderir:

```json
{"deviceId":"METER_001","voltage":220.4,"current":1.25,"power":275.5,"energy":3.42}
```

Gateway bunu alir, `device_id` ve `rssi` ekleyerek backend'e POST eder.

## Basit Test

Gateway baglanti test endpointi:

```
GET http://BILGISAYAR_IP:3000/api/gateway/health
```

Telemetri testi (PowerShell):

```powershell
$headers = @{
  "Content-Type" = "application/json"
  "x-gateway-key" = "bitirme-gateway-key-123"
}
$body = '{"gateway_id":"GATEWAY_001","device_id":"METER_001","voltage":220.4,"current":1.25,"power":275.5,"energy":3.42,"rssi":-78}'
Invoke-RestMethod -Uri "http://localhost:3000/api/gateway/telemetry" -Method POST -Headers $headers -Body $body
```

Basarili kayit sonrasi mobil uygulamada `new-reading` Socket.IO eventi ile anlik guncelleme yapilir.
