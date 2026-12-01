const { EnrollmentStatus } = require('../../src/domain/enums/EnrollmentStatus');

class InMemoryEnrollmentRepository {
  constructor() {
    this.enrollments = [];
  }
  async create(enrollment) {
    this.enrollments.push(enrollment);
    return enrollment;
  }
  async findById(id) {
    return this.enrollments.find((item) => item.id === id) || null;
  }
  async findActiveByWorkshopAndParticipant(workshopId, participantId) {
    return (
      this.enrollments.find(
        (item) =>
          item.workshopId === workshopId &&
          item.participantId === participantId &&
          item.status !== EnrollmentStatus.CANCELED
      ) || null
    );
  }
  async countConfirmedByWorkshop(workshopId) {
    return this.enrollments.filter(
      (item) => item.workshopId === workshopId && item.status === EnrollmentStatus.CONFIRMED
    ).length;
  }
  async findFirstWaitlisted(workshopId) {
    return (
      this.enrollments
        .filter(
          (item) => item.workshopId === workshopId && item.status === EnrollmentStatus.WAITLISTED
        )
        .sort((a, b) => a.createdAt - b.createdAt)[0] || null
    );
  }
  async findConfirmedConflict(participantId, startsAt, endsAt) {
    return (
      this.enrollments.find(
        (item) =>
          item.participantId === participantId &&
          item.status === EnrollmentStatus.CONFIRMED &&
          item.workshop &&
          item.workshop.startsAt < endsAt &&
          item.workshop.endsAt > startsAt
      ) || null
    );
  }
  async findByWorkshop(workshopId, status) {
    return this.enrollments.filter(
      (item) => item.workshopId === workshopId && (!status || item.status === status)
    );
  }
  async update(enrollment) {
    const index = this.enrollments.findIndex((item) => item.id === enrollment.id);
    this.enrollments[index] = enrollment;
    return enrollment;
  }
}

module.exports = { InMemoryEnrollmentRepository };
