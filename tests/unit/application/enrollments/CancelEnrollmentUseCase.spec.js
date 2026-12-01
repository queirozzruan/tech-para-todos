const {
  CancelEnrollmentUseCase,
} = require('../../../../src/application/useCases/enrollments/CancelEnrollmentUseCase');
const {
  InMemoryEventPublisher,
} = require('../../../../src/infrastructure/events/InMemoryEventPublisher');
const {
  PromoteWaitlistedParticipantObserver,
} = require('../../../../src/application/observers/PromoteWaitlistedParticipantObserver');

describe('CancelEnrollmentUseCase - TDD waitlist promotion', () => {
  it('promotes the first waitlisted enrollment after a confirmed cancellation', async () => {
    const confirmed = {
      id: 'confirmed',
      workshopId: 'workshop-id',
      status: 'CONFIRMED',
      cancel() {
        this.status = 'CANCELED';
      },
    };
    const firstWaitlisted = {
      id: 'first-waitlisted',
      status: 'WAITLISTED',
      confirm() {
        this.status = 'CONFIRMED';
      },
    };

    const repository = {
      findById: jest.fn().mockResolvedValue(confirmed),
      update: jest.fn(async (enrollment) => enrollment),
      findFirstWaitlisted: jest.fn().mockResolvedValue(firstWaitlisted),
    };
    const publisher = new InMemoryEventPublisher();
    const observer = new PromoteWaitlistedParticipantObserver(repository);
    publisher.subscribe('ConfirmedEnrollmentCanceled', observer.handle.bind(observer));
    const useCase = new CancelEnrollmentUseCase(repository, publisher);

    await useCase.execute('confirmed');

    expect(confirmed.status).toBe('CANCELED');
    expect(firstWaitlisted.status).toBe('CONFIRMED');
    expect(repository.findFirstWaitlisted).toHaveBeenCalledWith('workshop-id');
    expect(repository.update).toHaveBeenCalledWith(firstWaitlisted);
  });
});
