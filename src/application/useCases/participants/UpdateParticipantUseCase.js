const { ApplicationError } = require('../../errors/ApplicationError');

class UpdateParticipantUseCase {
  constructor(repository) {
    this.repository = repository;
  }

  async execute(id, changes) {
    const participant = await this.repository.findById(id);
    if (!participant) throw new ApplicationError('RESOURCE_NOT_FOUND');

    if (changes.email) {
      const existing = await this.repository.findByEmail(changes.email);
      if (existing && existing.id !== id) throw new ApplicationError('CONFLICT');
    }

    participant.update(changes);
    return this.repository.update(participant);
  }
}

module.exports = { UpdateParticipantUseCase };
