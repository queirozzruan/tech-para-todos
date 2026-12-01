const { Participant } = require('../../domain/entities/Participant');

class PrismaParticipantMapper {
  static toDomain(record) {
    return record ? new Participant(record) : null;
  }

  static toPersistence(participant) {
    return participant.toJSON();
  }
}

module.exports = { PrismaParticipantMapper };
