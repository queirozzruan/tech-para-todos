const { ParticipantRepository } = require('../../application/ports/ParticipantRepository');
const { PrismaParticipantMapper } = require('../mappers/PrismaParticipantMapper');

class PrismaParticipantRepository extends ParticipantRepository {
  constructor(prisma) {
    super();
    if (!prisma?.participant) {
      throw new TypeError('A Prisma client with a participant model is required.');
    }
    this.prisma = prisma;
  }

  async create(participant) {
    const record = await this.prisma.participant.create({
      data: PrismaParticipantMapper.toPersistence(participant),
    });
    return PrismaParticipantMapper.toDomain(record);
  }

  async findById(id) {
    return PrismaParticipantMapper.toDomain(
      await this.prisma.participant.findUnique({ where: { id } })
    );
  }

  async findByEmail(email) {
    return PrismaParticipantMapper.toDomain(
      await this.prisma.participant.findUnique({ where: { email: email.toLowerCase() } })
    );
  }

  async findAll() {
    const records = await this.prisma.participant.findMany({ orderBy: { fullName: 'asc' } });
    return records.map(PrismaParticipantMapper.toDomain);
  }

  async update(participant) {
    const persisted = PrismaParticipantMapper.toPersistence(participant);
    const { id } = persisted;
    const data = { ...persisted };
    delete data.id;
    delete data.createdAt;
    const record = await this.prisma.participant.update({ where: { id }, data });
    return PrismaParticipantMapper.toDomain(record);
  }

  async delete(id) {
    const record = await this.prisma.participant.delete({ where: { id } });
    return PrismaParticipantMapper.toDomain(record);
  }
}

module.exports = { PrismaParticipantRepository };
