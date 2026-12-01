const request = require('supertest');

const { createApp } = require('../../src/app');

describe('Swagger documentation', () => {
  const app = createApp();

  it('serves Swagger UI at /api-docs', async () => {
    const response = await request(app).get('/api-docs/');

    expect(response.status).toBe(200);
    expect(response.type).toMatch(/html/);
    expect(response.text).toContain('<title>Tech para Todos API</title>');
  });

  it('exposes the generated OpenAPI contract', async () => {
    const response = await request(app).get('/api-docs/swagger.json');

    expect(response.status).toBe(200);
    expect(response.body.openapi).toBe('3.0.3');
    expect(Object.keys(response.body.paths)).toHaveLength(9);
    expect(response.body.paths).toHaveProperty('/api/v1/workshops');
    expect(response.body.paths).toHaveProperty('/api/v1/participants');
    expect(response.body.paths).toHaveProperty('/api/v1/workshops/{workshopId}/enrollments');
  });
});
