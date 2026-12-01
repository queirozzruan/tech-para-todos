const { ApplicationError } = require('../../../src/application/errors/ApplicationError');

describe('ApplicationError', () => {
  it.each([
    ['VALIDATION_ERROR', 'Dados de entrada inválidos.'],
    ['RESOURCE_NOT_FOUND', 'Recurso não encontrado.'],
    ['CONFLICT', 'A operação conflita com os dados existentes.'],
  ])('provides a safe, transport-independent contract for %s', (code, message) => {
    const error = new ApplicationError(code);
    expect(error).toBeInstanceOf(Error);
    expect(error.name).toBe('ApplicationError');
    expect(error.code).toBe(code);
    expect(error.message).toBe(message);
    expect(error.details).toEqual([]);
    expect(error.status).toBeUndefined();
    expect(error.statusCode).toBeUndefined();
  });

  it.each(['UNKNOWN', 'toString', 'constructor', null, undefined])(
    'rejects unsupported application error code %p',
    (code) => {
      expect(() => new ApplicationError(code)).toThrow(TypeError);
    }
  );
});
