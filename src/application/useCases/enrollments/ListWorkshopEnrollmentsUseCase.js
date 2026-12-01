const { ApplicationError } = require('../../errors/ApplicationError');

class ListWorkshopEnrollmentsUseCase {
  constructor(workshopRepository, enrollmentRepository) {
    this.workshopRepository = workshopRepository;
    this.enrollmentRepository = enrollmentRepository;
  }
  async execute(workshopId, status) {
    if (!(await this.workshopRepository.findById(workshopId)))
      throw new ApplicationError('RESOURCE_NOT_FOUND');
    return this.enrollmentRepository.findByWorkshop(workshopId, status);
  }
}

module.exports = { ListWorkshopEnrollmentsUseCase };
