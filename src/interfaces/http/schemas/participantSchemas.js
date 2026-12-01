const { z } = require('zod');

const participantFields = {
  fullName: z.string().trim().min(3).max(120),
  email: z.string().trim().email().max(254),
  phone: z.string().trim().min(8).max(20).optional(),
  age: z.number().int().min(5).max(120).optional(),
};

const createParticipantSchema = z.object(participantFields).strict();
const updateParticipantSchema = z
  .object(participantFields)
  .partial()
  .strict()
  .refine((body) => Object.keys(body).length > 0, 'Informe ao menos um campo.');
const participantIdSchema = z.object({ id: z.string().trim().min(1).max(100) }).strict();

module.exports = { createParticipantSchema, updateParticipantSchema, participantIdSchema };
