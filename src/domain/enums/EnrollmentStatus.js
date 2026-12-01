const EnrollmentStatus = Object.freeze({
  CONFIRMED: 'CONFIRMED',
  WAITLISTED: 'WAITLISTED',
  CANCELED: 'CANCELED',
});

const ENROLLMENT_STATUSES = Object.freeze(Object.values(EnrollmentStatus));

module.exports = { EnrollmentStatus, ENROLLMENT_STATUSES };
