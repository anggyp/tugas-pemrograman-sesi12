const winston = require('winston');

const logger = winston.createLogger({
  level: 'info',
  transports: [new winston.transports.Console()]
});

exports.notFoundHandler = (req, res, next) => {
  res.status(404).json({ ok: false, error: 'Not Found' });
};

exports.errorHandler = (err, req, res, next) => {
  logger.error(err.stack || err.message || err);
  const status = err.response && err.response.status ? err.response.status : 500;
  const message = err.response && err.response.data ? err.response.data : err.message || 'Internal Server Error';
  res.status(status).json({ ok: false, error: message });
};
