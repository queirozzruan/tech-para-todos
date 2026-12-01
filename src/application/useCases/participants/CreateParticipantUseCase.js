const { ApplicationError } = require('../../errors/ApplicationError');
const { Participant } = require('../../../domain/entities/Participant');

class CreateParticipantUseCase {
  constructor(repository) {
    this.repository = repository;
  }

  async execute(input) {
    const participant = new Participant(input);
    if (await this.repository.findByEmail(participant.email)) {
      throw new ApplicationError('CONFLICT');
    }
    return this.repository.create(participant);
  }
}

module.exports = { CreateParticipantUseCase };
