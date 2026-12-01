const { ApplicationError } = require('../../errors/ApplicationError');
const { WorkshopStatus } = require('../../../domain/enums/WorkshopStatus');

class DeleteWorkshopUseCase {
  constructor(workshopRepository) {
    this.workshopRepository = workshopRepository;
  }

  async execute(id) {
    const workshop = await this.workshopRepository.findById(id);

    if (!workshop) {
      throw new ApplicationError('RESOURCE_NOT_FOUND');
    }

    if (workshop.status !== WorkshopStatus.PLANNED) {
      throw new ApplicationError('CONFLICT');
    }

    await this.workshopRepository.delete(id);
  }
}

module.exports = { DeleteWorkshopUseCase };
