const {
  ChangeWorkshopStatusUseCase,
} = require('../application/useCases/workshops/ChangeWorkshopStatusUseCase');
const {
  CreateWorkshopUseCase,
} = require('../application/useCases/workshops/CreateWorkshopUseCase');
const {
  DeleteWorkshopUseCase,
} = require('../application/useCases/workshops/DeleteWorkshopUseCase');
const { GetWorkshopUseCase } = require('../application/useCases/workshops/GetWorkshopUseCase');
const { ListWorkshopsUseCase } = require('../application/useCases/workshops/ListWorkshopsUseCase');
const {
  UpdateWorkshopUseCase,
} = require('../application/useCases/workshops/UpdateWorkshopUseCase');
const { prismaClient } = require('../infrastructure/database/prismaClient');
const {
  PrismaWorkshopRepository,
} = require('../infrastructure/repositories/PrismaWorkshopRepository');
const { WorkshopController } = require('../interfaces/http/controllers/WorkshopController');
const {
  CreateParticipantUseCase,
} = require('../application/useCases/participants/CreateParticipantUseCase');
const {
  DeleteParticipantUseCase,
} = require('../application/useCases/participants/DeleteParticipantUseCase');
const {
  GetParticipantUseCase,
} = require('../application/useCases/participants/GetParticipantUseCase');
const {
  ListParticipantsUseCase,
} = require('../application/useCases/participants/ListParticipantsUseCase');
const {
  UpdateParticipantUseCase,
} = require('../application/useCases/participants/UpdateParticipantUseCase');
const {
  PrismaParticipantRepository,
} = require('../infrastructure/repositories/PrismaParticipantRepository');
const { ParticipantController } = require('../interfaces/http/controllers/ParticipantController');
const {
  PrismaEnrollmentRepository,
} = require('../infrastructure/repositories/PrismaEnrollmentRepository');
const { InMemoryEventPublisher } = require('../infrastructure/events/InMemoryEventPublisher');
const {
  PromoteWaitlistedParticipantObserver,
} = require('../application/observers/PromoteWaitlistedParticipantObserver');
const {
  EnrollParticipantUseCase,
} = require('../application/useCases/enrollments/EnrollParticipantUseCase');
const {
  CancelEnrollmentUseCase,
} = require('../application/useCases/enrollments/CancelEnrollmentUseCase');
const {
  ListWorkshopEnrollmentsUseCase,
} = require('../application/useCases/enrollments/ListWorkshopEnrollmentsUseCase');
const {
  RecordAttendanceUseCase,
} = require('../application/useCases/enrollments/RecordAttendanceUseCase');
const { EnrollmentController } = require('../interfaces/http/controllers/EnrollmentController');

function createContainer({
  workshopRepository,
  participantRepository,
  enrollmentRepository,
  eventPublisher,
  clock,
} = {}) {
  const repository = workshopRepository || new PrismaWorkshopRepository(prismaClient);
  const participants = participantRepository || new PrismaParticipantRepository(prismaClient);
  const enrollments = enrollmentRepository || new PrismaEnrollmentRepository(prismaClient);
  const events = eventPublisher || new InMemoryEventPublisher();

  const workshopController = new WorkshopController({
    createWorkshop: new CreateWorkshopUseCase(repository),
    getWorkshop: new GetWorkshopUseCase(repository),
    listWorkshops: new ListWorkshopsUseCase(repository),
    updateWorkshop: new UpdateWorkshopUseCase(repository),
    deleteWorkshop: new DeleteWorkshopUseCase(repository),
    changeWorkshopStatus: new ChangeWorkshopStatusUseCase(repository),
  });

  const participantController = new ParticipantController({
    createParticipant: new CreateParticipantUseCase(participants),
    getParticipant: new GetParticipantUseCase(participants),
    listParticipants: new ListParticipantsUseCase(participants),
    updateParticipant: new UpdateParticipantUseCase(participants),
    deleteParticipant: new DeleteParticipantUseCase(participants),
  });

  const promotionObserver = new PromoteWaitlistedParticipantObserver(enrollments);
  events.subscribe('ConfirmedEnrollmentCanceled', promotionObserver.handle.bind(promotionObserver));
  const enrollmentController = new EnrollmentController({
    enrollParticipant: new EnrollParticipantUseCase({
      workshopRepository: repository,
      participantRepository: participants,
      enrollmentRepository: enrollments,
      clock,
    }),
    cancelEnrollment: new CancelEnrollmentUseCase(enrollments, events),
    listWorkshopEnrollments: new ListWorkshopEnrollmentsUseCase(repository, enrollments),
    recordAttendance: new RecordAttendanceUseCase(repository, enrollments),
  });

  return { workshopController, participantController, enrollmentController };
}

module.exports = { createContainer };
