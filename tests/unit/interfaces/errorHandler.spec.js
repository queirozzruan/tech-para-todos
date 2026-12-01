const { z } = require('zod');
const { Prisma } = require('@prisma/client');
const { ApplicationError } = require('../../../src/application/errors/ApplicationError');
const { InvalidWorkshopError } = require('../../../src/domain/errors/InvalidWorkshopError');
const {
  InvalidWorkshopStatusTransitionError,
} = require('../../../src/domain/errors/InvalidWorkshopStatusTransitionError');
const { errorHandler } = require('../../../src/interfaces/http/middlewares/errorHandler');

function handle(error, overrides = {}) {
  const response = {
    headersSent: false,
    status: jest.fn().mockReturnThis(),
    json: jest.fn().mockReturnThis(),
    ...overrides,
  };
  const next = jest.fn();
  errorHandler(
    error,
    {
      body: { email: 'private@example.test' },
      headers: { authorization: 'synthetic-secret' },
      originalUrl: '/private@example.test?token=synthetic-secret',
    },
    response,
    next
  );
  return { response, next };
}

describe('errorHandler', () => {
  let log;
  beforeEach(() => {
    log = jest.spyOn(console, 'error').mockImplementation(() => {});
  });
  afterEach(() => jest.restoreAllMocks());

  it.each([
    ['VALIDATION_ERROR', 400, 'Dados de entrada inválidos.'],
    ['RESOURCE_NOT_FOUND', 404, 'Recurso não encontrado.'],
    ['CONFLICT', 409, 'A operação conflita com os dados existentes.'],
  ])('maps application error %s to %s', (code, status, message) => {
    const { response } = handle(new ApplicationError(code));
    expect(response.status).toHaveBeenCalledWith(status);
    expect(response.json).toHaveBeenCalledWith({ error: { code, message, details: [] } });
    expect(log).toHaveBeenCalledWith({ event: 'http_error', status, code });
  });

  it('maps domain errors to 422 without logging their messages or details', () => {
    const error = new InvalidWorkshopError('A capacidade deve ser positiva.', ['capacity']);
    const { response } = handle(error);
    expect(response.status).toHaveBeenCalledWith(422);
    expect(response.json).toHaveBeenCalledWith({
      error: { code: 'INVALID_WORKSHOP', message: error.message, details: ['capacity'] },
    });
    expect(log).toHaveBeenCalledWith({ event: 'http_error', status: 422, code: 'DOMAIN_ERROR' });
  });

  it('preserves the known invalid-transition domain error contract', () => {
    const error = new InvalidWorkshopStatusTransitionError('PLANNED', 'COMPLETED');
    const { response } = handle(error);
    expect(response.status).toHaveBeenCalledWith(422);
    expect(response.json).toHaveBeenCalledWith({
      error: { code: error.code, message: error.message, details: [] },
    });
  });

  it.each([
    ['P2002', 409, 'CONFLICT'],
    ['P2003', 409, 'CONFLICT'],
    ['P2014', 409, 'CONFLICT'],
    ['P2025', 404, 'RESOURCE_NOT_FOUND'],
  ])(
    'maps authentic Prisma error %s without exposing persistence details',
    (prismaCode, status, code) => {
      const error = new Prisma.PrismaClientKnownRequestError(
        'Prisma internal SQL synthetic-secret',
        {
          code: prismaCode,
          clientVersion: 'test-version',
          meta: { target: ['private@example.test'] },
        }
      );

      const { response } = handle(error);

      expect(response.status).toHaveBeenCalledWith(status);
      expect(response.json).toHaveBeenCalledWith({
        error: { code, message: expect.any(String), details: [] },
      });
      expect(JSON.stringify(response.json.mock.calls)).not.toContain('synthetic-secret');
      expect(log).toHaveBeenCalledWith({
        event: 'http_error',
        status,
        code: 'PERSISTENCE_ERROR',
      });
    }
  );

  it('returns 400 for Zod errors without exposing raw issue messages, paths or values', () => {
    const error = z
      .object({})
      .strict()
      .safeParse({ 'private@example.test': 'synthetic-secret' }).error;
    const { response } = handle(error);
    expect(response.status).toHaveBeenCalledWith(400);
    expect(response.json).toHaveBeenCalledWith({
      error: { code: 'VALIDATION_ERROR', message: 'Dados de entrada inválidos.', details: [] },
    });
    expect(log).toHaveBeenCalledWith({
      event: 'http_error',
      status: 400,
      code: 'VALIDATION_ERROR',
    });
  });

  it.each([
    new Error('Unexpected synthetic-secret for private@example.test'),
    Object.assign(new Error('Prisma internal SQL synthetic-secret'), {
      name: 'PrismaClientKnownRequestError',
      code: 'P2002',
      meta: { target: ['private@example.test'] },
      clientVersion: 'internal-version',
    }),
    { status: 409, code: 'CONFLICT', message: 'untrusted synthetic-secret' },
    { status: 400, type: 'entity.parse.failed', message: 'not a parser SyntaxError' },
    null,
    'synthetic-secret',
  ])('sanitizes unexpected errors instead of trusting arbitrary properties: %#', (error) => {
    const { response } = handle(error);
    expect(response.status).toHaveBeenCalledWith(500);
    expect(response.json).toHaveBeenCalledWith({
      error: {
        code: 'INTERNAL_SERVER_ERROR',
        message: 'Ocorreu um erro interno.',
        details: [],
      },
    });
    expect(log).toHaveBeenCalledTimes(1);
    expect(log).toHaveBeenCalledWith({
      event: 'http_error',
      status: 500,
      code: 'INTERNAL_SERVER_ERROR',
    });
  });

  it('delegates safely when headers were already sent', () => {
    const { response, next } = handle(new Error('synthetic-secret'), { headersSent: true });
    expect(response.status).not.toHaveBeenCalled();
    expect(response.json).not.toHaveBeenCalled();
    expect(next).toHaveBeenCalledWith(expect.any(Error));
    expect(next.mock.calls[0][0].message).toBe('Ocorreu um erro interno.');
    expect(JSON.stringify(log.mock.calls)).not.toContain('synthetic-secret');
  });
});
