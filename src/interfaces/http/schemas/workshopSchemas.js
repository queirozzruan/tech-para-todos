const { z } = require('zod');
const { WORKSHOP_STATUSES } = require('../../../domain/enums/WorkshopStatus');

const isoDateTime = z.string().datetime({ offset: true });

const workshopFields = {
  title: z.string().trim().min(3).max(100),
  description: z.string().trim().min(1).max(1000),
  topic: z.string().trim().min(1).max(100),
  instructorName: z.string().trim().min(1).max(100),
  location: z.string().trim().min(1).max(150),
  capacity: z.number().int().positive(),
  registrationDeadline: isoDateTime,
  startsAt: isoDateTime,
  endsAt: isoDateTime,
};

const createWorkshopSchema = z.object(workshopFields).strict();

const updateWorkshopSchema = z
  .object(workshopFields)
  .partial()
  .strict()
  .refine((body) => Object.keys(body).length > 0, 'Informe ao menos um campo para atualização.');

const workshopIdSchema = z.object({ id: z.string().trim().min(1).max(100) }).strict();

const workshopStatusSchema = z.object({ status: z.enum(WORKSHOP_STATUSES) }).strict();

const listWorkshopsSchema = z
  .object({
    status: z.enum(WORKSHOP_STATUSES).optional(),
    topic: z.string().trim().min(1).max(100).optional(),
    from: isoDateTime.optional(),
    to: isoDateTime.optional(),
  })
  .strict();

module.exports = {
  createWorkshopSchema,
  updateWorkshopSchema,
  workshopIdSchema,
  workshopStatusSchema,
  listWorkshopsSchema,
};
