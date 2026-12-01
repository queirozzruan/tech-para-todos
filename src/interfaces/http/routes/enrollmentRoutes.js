const { Router } = require('express');
const { asyncHandler } = require('../middlewares/asyncHandler');
const { validateRequest } = require('../middlewares/validateRequest');
const {
  enrollmentBodySchema,
  workshopEnrollmentParamsSchema,
  enrollmentParamsSchema,
  enrollmentQuerySchema,
  attendanceBodySchema,
} = require('../schemas/enrollmentSchemas');

function createWorkshopEnrollmentRouter(controller) {
  const router = Router({ mergeParams: true });
  router.post(
    '/',
    validateRequest({ params: workshopEnrollmentParamsSchema, body: enrollmentBodySchema }),
    asyncHandler(controller.create)
  );
  router.get(
    '/',
    validateRequest({ params: workshopEnrollmentParamsSchema, query: enrollmentQuerySchema }),
    asyncHandler(controller.listByWorkshop)
  );
  return router;
}
function createEnrollmentRouter(controller) {
  const router = Router();
  router.patch(
    '/:id/cancel',
    validateRequest({ params: enrollmentParamsSchema }),
    asyncHandler(controller.cancel)
  );
  router.patch(
    '/:id/attendance',
    validateRequest({ params: enrollmentParamsSchema, body: attendanceBodySchema }),
    asyncHandler(controller.recordAttendance)
  );
  return router;
}

module.exports = { createWorkshopEnrollmentRouter, createEnrollmentRouter };
