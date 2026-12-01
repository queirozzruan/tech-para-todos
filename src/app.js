const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const path = require('node:path');
const swaggerUi = require('swagger-ui-express');

const { createContainer } = require('./config/container');
const swaggerDocument = require('../swagger.json');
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

  app.get('/api-docs/swagger.json', (_request, response) => response.json(swaggerDocument));

  app.use(
    '/api-docs',
    (_request, response, next) => {
      response.removeHeader('Content-Security-Policy');
      next();
    },
    swaggerUi.serve,
    swaggerUi.setup(swaggerDocument, {
      customSiteTitle: 'Tech para Todos API',
      swaggerOptions: { displayRequestDuration: true },
    })
  );

  app.use('/api/v1', apiRouter);

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}

module.exports = { createApp };
