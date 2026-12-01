const { ApplicationError } = require('../../errors/ApplicationError');

class GetParticipantUseCase {
  constructor(repository) {
    this.repository = repository;
  }

  async execute(id) {
    const participant = await this.repository.findById(id);
    if (!participant) throw new ApplicationError('RESOURCE_NOT_FOUND');
    return participant;
  }
}

module.exports = { GetParticipantUseCase };
