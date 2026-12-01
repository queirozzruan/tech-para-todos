const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const path = require('node:path');

const { createContainer } = require('./config/container');
const { createApiRouter } = require('./interfaces/http/routes');
const { notFoundHandler } = require('./interfaces/http/middlewares/notFoundHandler');
const { errorHandler } = require('./interfaces/http/middlewares/errorHandler');

function createApp(options = {}) {
  const app = express();
  const container = options.container || createContainer();
  const apiRouter = createApiRouter(container);

  app.disable('x-powered-by');
  app.use(helmet());
  app.use(cors());
  app.use(express.json({ limit: '100kb' }));
  app.use(express.static(path.resolve(__dirname, '../public')));

  app.use('/api/v1', apiRouter);

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}

module.exports = { createApp };
