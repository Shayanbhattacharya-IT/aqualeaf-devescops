'use strict';

const client = require('@prometheus-io/client');

const register = new client.Registry();

client.collectDefaultMetrics({
  register,
  prefix: 'aqualeaf_',
});

const httpRequestsTotal = new client.Counter({
  name: 'aqualeaf_http_requests_total',
  help: 'Total number of HTTP requests',
  labelNames: ['method', 'route', 'status_code'],
  registers: [register],
});

const httpRequestDuration = new client.Histogram({
  name: 'aqualeaf_http_request_duration_seconds',
  help: 'HTTP request duration in seconds',
  labelNames: ['method', 'route', 'status_code'],
  buckets: [0.005, 0.01, 0.025, 0.05, 0.1, 0.25, 0.5, 1, 2, 5],
  registers: [register],
});

const businessEventsTotal = new client.Counter({
  name: 'aqualeaf_business_events_total',
  help: 'Total number of AquaLeaf business events',
  labelNames: ['operation', 'outcome'],
  registers: [register],
});

const businessOperationDuration = new client.Histogram({
  name: 'aqualeaf_business_operation_duration_seconds',
  help: 'Duration of AquaLeaf business operations in seconds',
  labelNames: ['operation', 'outcome'],
  buckets: [0.01, 0.05, 0.1, 0.25, 0.5, 1, 2, 5, 10],
  registers: [register],
});

function metricsMiddleware(req, res, next) {
  if (req.path === '/metrics') return next();

  const start = process.hrtime.bigint();

  res.on('finish', () => {
    const route = req.route?.path
      ? `${req.baseUrl || ''}${req.route.path}`
      : req.path;

    const labels = {
      method: req.method,
      route: route || 'unknown',
      status_code: String(res.statusCode),
    };

    httpRequestsTotal.inc(labels);

    const duration = Number(process.hrtime.bigint() - start) / 1e9;
    httpRequestDuration.observe(labels, duration);
  });

  next();
}

module.exports = {
  register,
  metricsMiddleware,
  businessEventsTotal,
  businessOperationDuration,
};
