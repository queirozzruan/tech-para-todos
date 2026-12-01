const { ApplicationError } = require('../../errors/ApplicationError');
const { EnrollmentStatus } = require('../../../domain/enums/EnrollmentStatus');

class CancelEnrollmentUseCase {
  constructor(enrollmentRepository, eventPublisher) {
    this.enrollmentRepository = enrollmentRepository;
    this.eventPublisher = eventPublisher;
  }
  async execute(id) {
    const enrollment = await this.enrollmentRepository.findById(id);
    if (!enrollment) throw new ApplicationError('RESOURCE_NOT_FOUND');
    const releasesSeat = enrollment.status === EnrollmentStatus.CONFIRMED;
    enrollment.cancel();
    const updated = await this.enrollmentRepository.update(enrollment);
    if (releasesSeat) {
      await this.eventPublisher.publish({
        name: 'ConfirmedEnrollmentCanceled',
        workshopId: enrollment.workshopId,
      });
    }
    return updated;
  }
}

module.exports = { CancelEnrollmentUseCase };
