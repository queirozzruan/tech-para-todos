const { z } = require('zod');
const { ENROLLMENT_STATUSES } = require('../../../domain/enums/EnrollmentStatus');
const { AttendanceStatus } = require('../../../domain/enums/AttendanceStatus');

const participantData = z
  .object({
    fullName: z.string().trim().min(3).max(120),
    email: z.string().trim().email().max(254),
    phone: z.string().trim().min(8).max(20).optional(),
    age: z.number().int().min(5).max(120).optional(),
  })
  .strict();

const enrollmentBodySchema = z.union([
  z.object({ participantId: z.string().trim().min(1) }).strict(),
  z.object({ participant: participantData }).strict(),
]);
const workshopEnrollmentParamsSchema = z.object({ workshopId: z.string().trim().min(1) }).strict();
const enrollmentParamsSchema = z.object({ id: z.string().trim().min(1) }).strict();
const enrollmentQuerySchema = z.object({ status: z.enum(ENROLLMENT_STATUSES).optional() }).strict();
const attendanceBodySchema = z
  .object({
    attendance: z.enum([AttendanceStatus.PRESENT, AttendanceStatus.ABSENT]),
  })
  .strict();

module.exports = {
  enrollmentBodySchema,
  workshopEnrollmentParamsSchema,
  enrollmentParamsSchema,
  enrollmentQuerySchema,
  attendanceBodySchema,
};
