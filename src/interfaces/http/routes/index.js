const { Router } = require('express');
const { createWorkshopRouter } = require('./workshopRoutes');

function createApiRouter({ workshopController }) {
  const apiRouter = Router();

  apiRouter.get('/health', (request, response) => {
    response.status(200).json({
      status: 'ok',
      service: 'tech-para-todos-api',
    });
  });

  apiRouter.use('/workshops', createWorkshopRouter(workshopController));

  return apiRouter;
}

module.exports = { createApiRouter };
