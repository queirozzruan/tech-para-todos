const request = require('supertest');
const { createApp } = require('../../src/app');
const { createContainer } = require('../../src/config/container');
const { InMemoryWorkshopRepository } = require('../helpers/InMemoryWorkshopRepository');
const { InMemoryParticipantRepository } = require('../helpers/InMemoryParticipantRepository');

describe('Participant HTTP API', () => {
  let app;
  beforeEach(() => {
    app = createApp({
      container: createContainer({
        workshopRepository: new InMemoryWorkshopRepository(),
        participantRepository: new InMemoryParticipantRepository(),
      }),
    });
  });

  const payload = { fullName: 'Maria Silva', email: 'maria@example.com', phone: '88999999999' };

  it('performs the participant CRUD flow', async () => {
    const created = await request(app).post('/api/v1/participants').send(payload);
    expect(created.status).toBe(201);
    expect(created.body.data.email).toBe('maria@example.com');

    const id = created.body.data.id;
    expect((await request(app).get(`/api/v1/participants/${id}`)).status).toBe(200);

    const listed = await request(app).get('/api/v1/participants');
    expect(listed.body.data).toHaveLength(1);

    const updated = await request(app)
      .put(`/api/v1/participants/${id}`)
      .send({ fullName: 'Maria da Silva' });
    expect(updated.body.data.fullName).toBe('Maria da Silva');

    expect((await request(app).delete(`/api/v1/participants/${id}`)).status).toBe(204);
  });

  it('rejects duplicate e-mail addresses', async () => {
    await request(app).post('/api/v1/participants').send(payload);
    const response = await request(app).post('/api/v1/participants').send(payload);
    expect(response.status).toBe(409);
  });

  it('validates participant input', async () => {
    const response = await request(app)
      .post('/api/v1/participants')
      .send({ fullName: 'X', email: 'invalid' });
    expect(response.status).toBe(400);
  });
});
