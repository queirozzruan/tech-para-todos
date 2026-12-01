const { ApplicationError } = require('../../errors/ApplicationError');

class UpdateWorkshopUseCase {
  constructor(workshopRepository) {
    this.workshopRepository = workshopRepository;
  }

  async execute(id, changes) {
    const workshop = await this.workshopRepository.findById(id);

    if (!workshop) {
      throw new ApplicationError('RESOURCE_NOT_FOUND');
    }

    workshop.update(changes);
    return this.workshopRepository.update(workshop);
  }
}

module.exports = { UpdateWorkshopUseCase };
