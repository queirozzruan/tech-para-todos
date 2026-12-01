const {
  ChangeWorkshopStatusUseCase,
} = require('../../../../src/application/useCases/workshops/ChangeWorkshopStatusUseCase');
const {
  CreateWorkshopUseCase,
} = require('../../../../src/application/useCases/workshops/CreateWorkshopUseCase');
const {
  DeleteWorkshopUseCase,
} = require('../../../../src/application/useCases/workshops/DeleteWorkshopUseCase');
const {
  GetWorkshopUseCase,
} = require('../../../../src/application/useCases/workshops/GetWorkshopUseCase');
const {
  ListWorkshopsUseCase,
} = require('../../../../src/application/useCases/workshops/ListWorkshopsUseCase');
const {
  UpdateWorkshopUseCase,
} = require('../../../../src/application/useCases/workshops/UpdateWorkshopUseCase');
const { ApplicationError } = require('../../../../src/application/errors/ApplicationError');
const { Workshop } = require('../../../../src/domain/entities/Workshop');
const { WorkshopStatus } = require('../../../../src/domain/enums/WorkshopStatus');
const { InMemoryWorkshopRepository } = require('../../../helpers/InMemoryWorkshopRepository');

function workshopInput(overrides = {}) {
  return {
    title: 'Introdução ao JavaScript',
    description: 'Oficina gratuita para iniciantes.',
    topic: 'Programação',
    instructorName: 'Equipe TechParaTodos',
    location: 'Sala comunitária',
    capacity: 20,
    registrationDeadline: '2026-12-02T23:59:59-03:00',
    startsAt: '2026-12-03T14:00:00-03:00',
    endsAt: '2026-12-03T16:00:00-03:00',
    ...overrides,
  };
}

describe('Workshop use cases', () => {
  let repository;

  beforeEach(() => {
    repository = new InMemoryWorkshopRepository();
  });

  it('creates a workshop', async () => {
    const result = await new CreateWorkshopUseCase(repository).execute(workshopInput());

    expect(result).toBeInstanceOf(Workshop);
    expect(repository.workshops).toHaveLength(1);
  });

  it('gets a workshop by id', async () => {
    const workshop = new Workshop(workshopInput({ id: 'workshop-id' }));
    repository.workshops.push(workshop);

    await expect(new GetWorkshopUseCase(repository).execute('workshop-id')).resolves.toBe(workshop);
  });

  it('reports a missing workshop', async () => {
    await expect(new GetWorkshopUseCase(repository).execute('missing')).rejects.toMatchObject({
      code: 'RESOURCE_NOT_FOUND',
    });
  });

  it('lists workshops with filters', async () => {
    repository.workshops.push(
      new Workshop(workshopInput({ id: 'javascript', topic: 'JavaScript' })),
      new Workshop(workshopInput({ id: 'security', topic: 'Segurança digital' }))
    );

    const result = await new ListWorkshopsUseCase(repository).execute({ topic: 'JavaScript' });

    expect(result).toHaveLength(1);
    expect(result[0].id).toBe('javascript');
  });

  it('updates a workshop', async () => {
    const workshop = new Workshop(workshopInput({ id: 'workshop-id' }));
    repository.workshops.push(workshop);

    const result = await new UpdateWorkshopUseCase(repository).execute('workshop-id', {
      location: 'Laboratório 2',
    });

    expect(result.location).toBe('Laboratório 2');
  });

  it('changes a workshop status', async () => {
    const workshop = new Workshop(workshopInput({ id: 'workshop-id' }));
    repository.workshops.push(workshop);

    const result = await new ChangeWorkshopStatusUseCase(repository).execute(
      'workshop-id',
      WorkshopStatus.REGISTRATION_OPEN
    );

    expect(result.status).toBe(WorkshopStatus.REGISTRATION_OPEN);
  });

  it('deletes only planned workshops', async () => {
    const planned = new Workshop(workshopInput({ id: 'planned' }));
    const open = new Workshop(workshopInput({ id: 'open' }));
    open.changeStatus(WorkshopStatus.REGISTRATION_OPEN);
    repository.workshops.push(planned, open);
    const useCase = new DeleteWorkshopUseCase(repository);

    await useCase.execute('planned');
    expect(repository.workshops.map((workshop) => workshop.id)).not.toContain('planned');
    await expect(useCase.execute('open')).rejects.toBeInstanceOf(ApplicationError);
  });
});
