const prisma = require('../../config/prisma');

async function createLog(data, tx = prisma) {
  return tx.systemLog.create({
    data: {
      source: data.source,
      level: data.level,
      message: data.message,
    },
  });
}

module.exports = {
  createLog,
};

