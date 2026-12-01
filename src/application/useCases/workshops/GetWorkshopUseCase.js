const { ApplicationError } = require('../../errors/ApplicationError');

class GetWorkshopUseCase {
  constructor(workshopRepository) {
    this.workshopRepository = workshopRepository;
  }

  async execute(id) {
    const workshop = await this.workshopRepository.findById(id);

    if (!workshop) {
      throw new ApplicationError('RESOURCE_NOT_FOUND');
    }

    return workshop;
  }
}

module.exports = { GetWorkshopUseCase };
