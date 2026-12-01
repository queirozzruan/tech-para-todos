class EnrollmentRepository {
  async create() {
    throw new Error('EnrollmentRepository.create must be implemented.');
  }
  async findById() {
    throw new Error('EnrollmentRepository.findById must be implemented.');
  }
  async findActiveByWorkshopAndParticipant() {
    throw new Error('EnrollmentRepository.findActiveByWorkshopAndParticipant must be implemented.');
  }
  async countConfirmedByWorkshop() {
    throw new Error('EnrollmentRepository.countConfirmedByWorkshop must be implemented.');
  }
  async findFirstWaitlisted() {
    throw new Error('EnrollmentRepository.findFirstWaitlisted must be implemented.');
  }
  async findConfirmedConflict() {
    throw new Error('EnrollmentRepository.findConfirmedConflict must be implemented.');
  }
  async findByWorkshop() {
    throw new Error('EnrollmentRepository.findByWorkshop must be implemented.');
  }
  async update() {
    throw new Error('EnrollmentRepository.update must be implemented.');
  }
}

module.exports = { EnrollmentRepository };
