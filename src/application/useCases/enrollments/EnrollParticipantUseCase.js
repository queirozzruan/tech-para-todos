const { ApplicationError } = require('../../errors/ApplicationError');
const { Participant } = require('../../../domain/entities/Participant');
const { Enrollment } = require('../../../domain/entities/Enrollment');
const { DomainError } = require('../../../domain/errors/DomainError');
const { EnrollmentStatus } = require('../../../domain/enums/EnrollmentStatus');

class EnrollParticipantUseCase {
  constructor({
    workshopRepository,
    participantRepository,
    enrollmentRepository,
    clock = () => new Date(),
  }) {
    this.workshopRepository = workshopRepository;
    this.participantRepository = participantRepository;
    this.enrollmentRepository = enrollmentRepository;
    this.clock = clock;
  }

  async execute(workshopId, input) {
    const workshop = await this.workshopRepository.findById(workshopId);
    if (!workshop) throw new ApplicationError('RESOURCE_NOT_FOUND');
    if (!workshop.canReceiveEnrollment(this.clock())) {
      throw new DomainError('WORKSHOP_NOT_OPEN', 'A oficina não está aberta para inscrições.');
    }

    const participant = await this.resolveParticipant(input);
    if (
      await this.enrollmentRepository.findActiveByWorkshopAndParticipant(workshopId, participant.id)
    ) {
      throw new ApplicationError('CONFLICT');
    }

    const confirmedCount = await this.enrollmentRepository.countConfirmedByWorkshop(workshopId);
    const status =
      confirmedCount < workshop.capacity ? EnrollmentStatus.CONFIRMED : EnrollmentStatus.WAITLISTED;
    if (status === EnrollmentStatus.CONFIRMED) {
      const conflict = await this.enrollmentRepository.findConfirmedConflict(
        participant.id,
        workshop.startsAt,
        workshop.endsAt
      );
      if (conflict) throw new ApplicationError('CONFLICT');
    }

    return this.enrollmentRepository.create(
      new Enrollment({ workshopId, participantId: participant.id, status })
    );
  }

  async resolveParticipant(input) {
    if (input.participantId) {
      const participant = await this.participantRepository.findById(input.participantId);
      if (!participant) throw new ApplicationError('RESOURCE_NOT_FOUND');
      return participant;
    }
    const normalizedEmail = input.participant.email.trim().toLowerCase();
    const existing = await this.participantRepository.findByEmail(normalizedEmail);
    if (existing) return existing;
    return this.participantRepository.create(new Participant(input.participant));
  }
}

module.exports = { EnrollParticipantUseCase };
