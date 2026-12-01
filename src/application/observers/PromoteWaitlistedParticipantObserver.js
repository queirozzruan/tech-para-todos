class PromoteWaitlistedParticipantObserver {
  constructor(enrollmentRepository) {
    this.enrollmentRepository = enrollmentRepository;
  }
  async handle(event) {
    const nextEnrollment = await this.enrollmentRepository.findFirstWaitlisted(event.workshopId);
    if (!nextEnrollment) return;
    nextEnrollment.confirm();
    await this.enrollmentRepository.update(nextEnrollment);
  }
}

module.exports = { PromoteWaitlistedParticipantObserver };
