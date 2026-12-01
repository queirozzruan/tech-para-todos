const { ApplicationError } = require('../../errors/ApplicationError');
const { DomainError } = require('../../../domain/errors/DomainError');

class RecordAttendanceUseCase {
  constructor(workshopRepository, enrollmentRepository) {
    this.workshopRepository = workshopRepository;
    this.enrollmentRepository = enrollmentRepository;
  }
  async execute(id, attendance) {
    const enrollment = await this.enrollmentRepository.findById(id);
    if (!enrollment) throw new ApplicationError('RESOURCE_NOT_FOUND');
    const workshop = await this.workshopRepository.findById(enrollment.workshopId);
    if (!workshop) throw new ApplicationError('RESOURCE_NOT_FOUND');
    if (!workshop.canRecordAttendance()) {
      throw new DomainError(
        'ATTENDANCE_NOT_ALLOWED',
        'A oficina ainda não permite registro de presença.'
      );
    }
    enrollment.recordAttendance(attendance);
    return this.enrollmentRepository.update(enrollment);
  }
}

module.exports = { RecordAttendanceUseCase };
