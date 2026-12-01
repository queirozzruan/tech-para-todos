const { Workshop } = require('../../../domain/entities/Workshop');

class CreateWorkshopUseCase {
  constructor(workshopRepository) {
    this.workshopRepository = workshopRepository;
  }

  async execute(input) {
    const workshop = new Workshop(input);
    return this.workshopRepository.create(workshop);
  }
}

module.exports = { CreateWorkshopUseCase };
