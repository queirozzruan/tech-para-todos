class ListWorkshopsUseCase {
  constructor(workshopRepository) {
    this.workshopRepository = workshopRepository;
  }

  async execute(filters = {}) {
    return this.workshopRepository.findAll(filters);
  }
}

module.exports = { ListWorkshopsUseCase };
