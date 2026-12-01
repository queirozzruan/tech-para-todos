const MESSAGES = Object.freeze({
  VALIDATION_ERROR: 'Dados de entrada inválidos.',
  RESOURCE_NOT_FOUND: 'Recurso não encontrado.',
  CONFLICT: 'A operação conflita com os dados existentes.',
});

class ApplicationError extends Error {
  constructor(code) {
    if (typeof code !== 'string' || !Object.hasOwn(MESSAGES, code)) {
      throw new TypeError('Código de erro de aplicação inválido.');
    }

    // Public messages are defined here, never copied from persistence errors.
    super(MESSAGES[code]);
    this.name = this.constructor.name;
    this.code = code;
    this.details = [];
  }
}

module.exports = { ApplicationError };
