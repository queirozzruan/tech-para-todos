const { Router } = require('express');
const { createWorkshopRouter } = require('./workshopRoutes');
const { createParticipantRouter } = require('./participantRoutes');
const { createWorkshopEnrollmentRouter, createEnrollmentRouter } = require('./enrollmentRoutes');

function createApiRouter({ workshopController, participantController, enrollmentController }) {
  const apiRouter = Router();

  apiRouter.get('/health', (request, response) => {
    response.status(200).json({
      status: 'ok',
      service: 'tech-para-todos-api',
    });
  });

  apiRouter.use('/workshops', createWorkshopRouter(workshopController));
  apiRouter.use('/participants', createParticipantRouter(participantController));
  apiRouter.use(
    '/workshops/:workshopId/enrollments',
    createWorkshopEnrollmentRouter(enrollmentController)
  );
  apiRouter.use('/enrollments', createEnrollmentRouter(enrollmentController));

  return apiRouter;
}

module.exports = { createApiRouter };
