const { Router } = require('express');
const { asyncHandler } = require('../middlewares/asyncHandler');
const { validateRequest } = require('../middlewares/validateRequest');
const {
  createWorkshopSchema,
  listWorkshopsSchema,
  updateWorkshopSchema,
  workshopIdSchema,
  workshopStatusSchema,
} = require('../schemas/workshopSchemas');

function createWorkshopRouter(controller) {
  const router = Router();

  router.post(
    '/',
    validateRequest({ body: createWorkshopSchema }),
    asyncHandler(controller.create)
  );
  router.get('/', validateRequest({ query: listWorkshopsSchema }), asyncHandler(controller.list));
  router.get(
    '/:id',
    validateRequest({ params: workshopIdSchema }),
    asyncHandler(controller.getById)
  );
  router.put(
    '/:id',
    validateRequest({ params: workshopIdSchema, body: updateWorkshopSchema }),
    asyncHandler(controller.update)
  );
  router.delete(
    '/:id',
    validateRequest({ params: workshopIdSchema }),
    asyncHandler(controller.delete)
  );
  router.patch(
    '/:id/status',
    validateRequest({ params: workshopIdSchema, body: workshopStatusSchema }),
    asyncHandler(controller.changeStatus)
  );

  return router;
}

module.exports = { createWorkshopRouter };
