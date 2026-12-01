const { ApplicationError } = require('../../errors/ApplicationError');

class DeleteParticipantUseCase {
  constructor(repository) {
    this.repository = repository;
  }

  async execute(id) {
    if (!(await this.repository.findById(id))) {
      throw new ApplicationError('RESOURCE_NOT_FOUND');
    }
    await this.repository.delete(id);
  }
}

module.exports = { DeleteParticipantUseCase };
