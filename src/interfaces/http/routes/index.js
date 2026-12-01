const { Router } = require('express');
const { createWorkshopRouter } = require('./workshopRoutes');
const { createParticipantRouter } = require('./participantRoutes');

function createApiRouter({ workshopController, participantController }) {
  const apiRouter = Router();

  apiRouter.get('/health', (request, response) => {
    response.status(200).json({
      status: 'ok',
      service: 'tech-para-todos-api',
    });
  });

  apiRouter.use('/workshops', createWorkshopRouter(workshopController));
  apiRouter.use('/participants', createParticipantRouter(participantController));

  return apiRouter;
}

module.exports = { createApiRouter };
