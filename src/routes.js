const { Router } = require('express');
const prisma = require('./config/prisma');
const asyncHandler = require('./shared/utils/asyncHandler');
const { success, error } = require('./shared/utils/response');

const gatewayRoutes = require('./modules/gateway/gateway.routes');
const deviceRoutes = require('./modules/devices/device.routes');
const telemetryRoutes = require('./modules/telemetry/telemetry.routes');
const alertRoutes = require('./modules/alerts/alert.routes');
const mobileRoutes = require('./modules/mobile/mobile.routes');
const analyticsRoutes = require('./modules/analytics/analytics.routes');
const authRoutes = require('./modules/auth/auth.routes');

const router = Router();

router.use('/api/auth', authRoutes);
router.use('/api/gateway', gatewayRoutes);
router.use('/api/devices', deviceRoutes);
router.use('/api/telemetry', telemetryRoutes);
router.use('/api/alerts', alertRoutes);
router.use('/api/mobile', mobileRoutes);
router.use('/api/analytics', analyticsRoutes);

router.get('/api/health', (req, res) => {
  return success(res, {
    status: 'ok',
    message: 'LoRa Energy Backend calisiyor',
    time: new Date().toISOString(),
  });
});

router.get(
  '/health',
  asyncHandler(async (req, res) => {
    try {
      await prisma.$queryRaw`SELECT 1`;
    } catch (err) {
      return error(res, 'Veritabani baglantisi kurulamadi', 503);
    }

    return success(res, {
      status: 'ok',
      database: 'connected',
      timestamp: new Date().toISOString(),
    });
  })
);

module.exports = router;
