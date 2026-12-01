const { EnrollmentRepository } = require('../../application/ports/EnrollmentRepository');
const { EnrollmentStatus } = require('../../domain/enums/EnrollmentStatus');
const { PrismaEnrollmentMapper } = require('../mappers/PrismaEnrollmentMapper');

class PrismaEnrollmentRepository extends EnrollmentRepository {
  constructor(prisma) {
    super();
    if (!prisma?.enrollment)
      throw new TypeError('A Prisma client with an enrollment model is required.');
    this.prisma = prisma;
  }

  async create(enrollment) {
    const record = await this.prisma.enrollment.create({
      data: PrismaEnrollmentMapper.toPersistence(enrollment),
    });
    return PrismaEnrollmentMapper.toDomain(record);
  }
  async findById(id) {
    return PrismaEnrollmentMapper.toDomain(
      await this.prisma.enrollment.findUnique({ where: { id } })
    );
  }
  async findActiveByWorkshopAndParticipant(workshopId, participantId) {
    return PrismaEnrollmentMapper.toDomain(
      await this.prisma.enrollment.findFirst({
        where: {
          workshopId,
          participantId,
          status: { in: [EnrollmentStatus.CONFIRMED, EnrollmentStatus.WAITLISTED] },
        },
      })
    );
  }
  async countConfirmedByWorkshop(workshopId) {
    return this.prisma.enrollment.count({
      where: { workshopId, status: EnrollmentStatus.CONFIRMED },
    });
  }
  async findFirstWaitlisted(workshopId) {
    return PrismaEnrollmentMapper.toDomain(
      await this.prisma.enrollment.findFirst({
        where: { workshopId, status: EnrollmentStatus.WAITLISTED },
        orderBy: { createdAt: 'asc' },
      })
    );
  }
  async findConfirmedConflict(participantId, startsAt, endsAt) {
    return PrismaEnrollmentMapper.toDomain(
      await this.prisma.enrollment.findFirst({
        where: {
          participantId,
          status: EnrollmentStatus.CONFIRMED,
          workshop: { startsAt: { lt: endsAt }, endsAt: { gt: startsAt } },
        },
      })
    );
  }
  async findByWorkshop(workshopId, status) {
    const records = await this.prisma.enrollment.findMany({
      where: { workshopId, ...(status && { status }) },
      orderBy: { createdAt: 'asc' },
    });
    return records.map(PrismaEnrollmentMapper.toDomain);
  }
  async update(enrollment) {
    const persisted = PrismaEnrollmentMapper.toPersistence(enrollment);
    const { id } = persisted;
    const data = { ...persisted };
    delete data.id;
    delete data.createdAt;
    return PrismaEnrollmentMapper.toDomain(
      await this.prisma.enrollment.update({ where: { id }, data })
    );
  }
}

module.exports = { PrismaEnrollmentRepository };
