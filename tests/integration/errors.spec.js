const express = require('express');
const request = require('supertest');
const { z } = require('zod');
const { createApp } = require('../../src/app');
const { ApplicationError } = require('../../src/application/errors/ApplicationError');
const { InvalidWorkshopError } = require('../../src/domain/errors/InvalidWorkshopError');
const { errorHandler } = require('../../src/interfaces/http/middlewares/errorHandler');

describe('HTTP error contracts', () => {
  let log;
  beforeEach(() => {
    log = jest.spyOn(console, 'error').mockImplementation(() => {});
  });
  afterEach(() => jest.restoreAllMocks());

  it('returns a safe 400 for malformed JSON through the real app', async () => {
    const response = await request(createApp())
      .post('/api/v1/health')
      .set('Content-Type', 'application/json')
      .send('{"email":"private@example.test","token":"synthetic-secret",');
    expect(response.status).toBe(400);
    expect(response.type).toBe('application/json');
    expect(response.body).toEqual({
      error: {
        code: 'INVALID_JSON',
        message: 'O corpo da requisição contém JSON inválido.',
        details: [],
      },
    });
    expect(log).toHaveBeenCalledWith({ event: 'http_error', status: 400, code: 'INVALID_JSON' });
  });

  it('returns a safe 413 when the real app payload limit is exceeded', async () => {
    const response = await request(createApp())
      .post('/api/v1/health')
      .send({ email: 'private@example.test', value: 'a'.repeat(103000) });
    expect(response.status).toBe(413);
    expect(response.body).toEqual({
      error: {
        code: 'PAYLOAD_TOO_LARGE',
        message: 'O corpo da requisição excede o limite permitido.',
        details: [],
      },
    });
    expect(log).toHaveBeenCalledWith({
      event: 'http_error',
      status: 413,
      code: 'PAYLOAD_TOO_LARGE',
    });
  });

  it.each([
    [() => new ApplicationError('VALIDATION_ERROR'), 400, 'VALIDATION_ERROR'],
    [() => new ApplicationError('RESOURCE_NOT_FOUND'), 404, 'RESOURCE_NOT_FOUND'],
    [() => new ApplicationError('CONFLICT'), 409, 'CONFLICT'],
    [() => new InvalidWorkshopError('A capacidade deve ser positiva.'), 422, 'INVALID_WORKSHOP'],
    [() => z.string().safeParse(42).error, 400, 'VALIDATION_ERROR'],
    [() => new Error('Internal synthetic-secret'), 500, 'INTERNAL_SERVER_ERROR'],
  ])('serializes known and unexpected errors as JSON: %#', async (makeError, status, code) => {
    // Test-only middleware; no production endpoints are introduced.
    const app = express();
    app.use((req, res, next) => next(makeError()));
    app.use(errorHandler);
    const response = await request(app).get('/');
    expect(response.status).toBe(status);
    expect(response.type).toBe('application/json');
    expect(response.body).toEqual({
      error: { code, message: expect.any(String), details: [] },
    });
    expect(JSON.stringify(response.body)).not.toContain('synthetic-secret');
    expect(JSON.stringify(log.mock.calls)).not.toContain('synthetic-secret');
  });
});
