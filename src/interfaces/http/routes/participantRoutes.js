const { Router } = require('express');
const { asyncHandler } = require('../middlewares/asyncHandler');
const { validateRequest } = require('../middlewares/validateRequest');
const {
  createParticipantSchema,
  updateParticipantSchema,
  participantIdSchema,
} = require('../schemas/participantSchemas');

function createParticipantRouter(controller) {
  const router = Router();
  router.post(
    '/',
    validateRequest({ body: createParticipantSchema }),
    asyncHandler(controller.create)
  );
  router.get('/', asyncHandler(controller.list));
  router.get(
    '/:id',
    validateRequest({ params: participantIdSchema }),
    asyncHandler(controller.getById)
  );
  router.put(
    '/:id',
    validateRequest({ params: participantIdSchema, body: updateParticipantSchema }),
    asyncHandler(controller.update)
  );
  router.delete(
    '/:id',
    validateRequest({ params: participantIdSchema }),
    asyncHandler(controller.delete)
  );
  return router;
}

module.exports = { createParticipantRouter };
