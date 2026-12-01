const request = require('supertest');

const { createApp } = require('../../src/app');
const { createContainer } = require('../../src/config/container');
const { InMemoryWorkshopRepository } = require('../helpers/InMemoryWorkshopRepository');

function validWorkshop(overrides = {}) {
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

describe('Workshop HTTP API', () => {
  let app;

  beforeEach(() => {
    const workshopRepository = new InMemoryWorkshopRepository();
    app = createApp({ container: createContainer({ workshopRepository }) });
  });

  async function createWorkshop(overrides = {}) {
    return request(app).post('/api/v1/workshops').send(validWorkshop(overrides));
  }

  it('creates and retrieves a workshop', async () => {
    const created = await createWorkshop();

    expect(created.status).toBe(201);
    expect(created.body.data.status).toBe('PLANNED');

    const retrieved = await request(app).get(`/api/v1/workshops/${created.body.data.id}`);
    expect(retrieved.status).toBe(200);
    expect(retrieved.body.data.title).toBe('Introdução ao JavaScript');
  });

  it('lists workshops using a status filter', async () => {
    const created = await createWorkshop();
    await request(app)
      .patch(`/api/v1/workshops/${created.body.data.id}/status`)
      .send({ status: 'REGISTRATION_OPEN' });

    const response = await request(app)
      .get('/api/v1/workshops')
      .query({ status: 'REGISTRATION_OPEN' });

    expect(response.status).toBe(200);
    expect(response.body.data).toHaveLength(1);
  });

  it('updates workshop details', async () => {
    const created = await createWorkshop();
    const response = await request(app)
      .put(`/api/v1/workshops/${created.body.data.id}`)
      .send({ location: 'Laboratório 2' });

    expect(response.status).toBe(200);
    expect(response.body.data.location).toBe('Laboratório 2');
  });

  it('deletes a planned workshop', async () => {
    const created = await createWorkshop();
    const response = await request(app).delete(`/api/v1/workshops/${created.body.data.id}`);

    expect(response.status).toBe(204);
  });

  it('returns 400 for an invalid payload', async () => {
    const response = await request(app).post('/api/v1/workshops').send({ title: 'Inválida' });

    expect(response.status).toBe(400);
    expect(response.body.error.code).toBe('VALIDATION_ERROR');
  });

  it('returns 404 for a missing workshop', async () => {
    const response = await request(app).get('/api/v1/workshops/missing');

    expect(response.status).toBe(404);
    expect(response.body.error.code).toBe('RESOURCE_NOT_FOUND');
  });
});
