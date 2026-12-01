const request = require('supertest');
const { createApp } = require('../../src/app');
const { createContainer } = require('../../src/config/container');
const { Workshop } = require('../../src/domain/entities/Workshop');
const { WorkshopStatus } = require('../../src/domain/enums/WorkshopStatus');
const { InMemoryWorkshopRepository } = require('../helpers/InMemoryWorkshopRepository');
const { InMemoryParticipantRepository } = require('../helpers/InMemoryParticipantRepository');
const { InMemoryEnrollmentRepository } = require('../helpers/InMemoryEnrollmentRepository');

describe('Enrollment HTTP API', () => {
  let app;
  let workshop;
  let workshopRepository;

  beforeEach(() => {
    workshop = new Workshop({
      id: 'workshop-id',
      title: 'JavaScript',
      description: 'Oficina prática',
      topic: 'Programação',
      instructorName: 'Equipe',
      location: 'Sala',
      capacity: 1,
      registrationDeadline: '2026-12-02T23:59:59-03:00',
      startsAt: '2026-12-03T14:00:00-03:00',
      endsAt: '2026-12-03T16:00:00-03:00',
    });
    workshop.changeStatus(WorkshopStatus.REGISTRATION_OPEN, '2026-12-01T10:00:00-03:00');
    workshopRepository = new InMemoryWorkshopRepository([workshop]);
    app = createApp({
      container: createContainer({
        workshopRepository,
        participantRepository: new InMemoryParticipantRepository(),
        enrollmentRepository: new InMemoryEnrollmentRepository(),
        clock: () => new Date('2026-12-01T12:00:00-03:00'),
      }),
    });
  });

  const participant = (email) => ({
    participant: { fullName: 'Pessoa Participante', email, phone: '88999999999' },
  });

  it('confirms a seat, waitlists the next person and promotes after cancellation', async () => {
    const first = await request(app)
      .post('/api/v1/workshops/workshop-id/enrollments')
      .send(participant('one@example.com'));
    const second = await request(app)
      .post('/api/v1/workshops/workshop-id/enrollments')
      .send(participant('two@example.com'));
    expect(first.body.data.status).toBe('CONFIRMED');
    expect(second.body.data.status).toBe('WAITLISTED');

    expect(
      (await request(app).patch(`/api/v1/enrollments/${first.body.data.id}/cancel`)).status
    ).toBe(200);
    const listed = await request(app).get('/api/v1/workshops/workshop-id/enrollments');
    expect(listed.body.data.find((item) => item.id === second.body.data.id).status).toBe(
      'CONFIRMED'
    );
  });

  it('rejects duplicate enrollment', async () => {
    const body = participant('same@example.com');
    await request(app).post('/api/v1/workshops/workshop-id/enrollments').send(body);
    const response = await request(app)
      .post('/api/v1/workshops/workshop-id/enrollments')
      .send(body);
    expect(response.status).toBe(409);
  });

  it('rejects enrollment after the workshop has started', async () => {
    await request(app)
      .patch('/api/v1/workshops/workshop-id/status')
      .send({ status: WorkshopStatus.IN_PROGRESS });

    const response = await request(app)
      .post('/api/v1/workshops/workshop-id/enrollments')
      .send(participant('late@example.com'));

    expect(response.status).toBe(422);
    expect(response.body.error.code).toBe('WORKSHOP_NOT_OPEN');
  });

  it('records attendance only after the workshop begins', async () => {
    const enrollment = await request(app)
      .post('/api/v1/workshops/workshop-id/enrollments')
      .send(participant('attendance@example.com'));
    const attendanceUrl = `/api/v1/enrollments/${enrollment.body.data.id}/attendance`;

    const tooEarly = await request(app).patch(attendanceUrl).send({ attendance: 'PRESENT' });
    expect(tooEarly.status).toBe(422);
    expect(tooEarly.body.error.code).toBe('ATTENDANCE_NOT_ALLOWED');

    await request(app)
      .patch('/api/v1/workshops/workshop-id/status')
      .send({ status: WorkshopStatus.IN_PROGRESS });

    const response = await request(app).patch(attendanceUrl).send({ attendance: 'PRESENT' });
    expect(response.status).toBe(200);
    expect(response.body.data.attendance).toBe('PRESENT');
  });
});
