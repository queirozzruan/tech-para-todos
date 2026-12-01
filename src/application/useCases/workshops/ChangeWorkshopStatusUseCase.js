const { ApplicationError } = require('../../errors/ApplicationError');

class ChangeWorkshopStatusUseCase {
  constructor(workshopRepository) {
    this.workshopRepository = workshopRepository;
  }

  async execute(id, status) {
    const workshop = await this.workshopRepository.findById(id);

    if (!workshop) {
      throw new ApplicationError('RESOURCE_NOT_FOUND');
    }

    workshop.changeStatus(status);
    return this.workshopRepository.update(workshop);
  }
}

module.exports = { ChangeWorkshopStatusUseCase };
