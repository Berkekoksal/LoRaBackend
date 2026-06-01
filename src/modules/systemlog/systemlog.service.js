const systemlogRepository = require('./systemlog.repository');

async function logEvent(event, tx) {
  const payload = {
    source: event.source,
    level: event.level,
    message: event.message,
  };

  return systemlogRepository.createLog(payload, tx);
}

module.exports = {
  logEvent,
};

