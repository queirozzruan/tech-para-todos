const { ZodError } = require('zod');
const { Prisma } = require('@prisma/client');
const { ApplicationError } = require('../../../application/errors/ApplicationError');
const { DomainError } = require('../../../domain/errors/DomainError');

const APPLICATION_STATUS = Object.freeze({
  VALIDATION_ERROR: 400,
  RESOURCE_NOT_FOUND: 404,
  CONFLICT: 409,
});

const PRISMA_ERRORS = Object.freeze({
  P2002: { status: 409, code: 'CONFLICT', message: 'A operação conflita com os dados existentes.' },
  P2003: { status: 409, code: 'CONFLICT', message: 'O recurso possui vínculos ativos.' },
  P2014: { status: 409, code: 'CONFLICT', message: 'O recurso possui vínculos ativos.' },
  P2025: { status: 404, code: 'RESOURCE_NOT_FOUND', message: 'Recurso não encontrado.' },
});

function describeError(error) {
  if (error instanceof DomainError) {
    // DomainError messages/details are explicitly public business information.
    return {
      status: 422,
      code: error.code,
      message: error.message,
      details: error.details,
      logCode: 'DOMAIN_ERROR',
    };
  }

  if (error instanceof ApplicationError && Object.hasOwn(APPLICATION_STATUS, error.code)) {
    return { status: APPLICATION_STATUS[error.code], code: error.code, message: error.message };
  }

  if (
    error instanceof Prisma.PrismaClientKnownRequestError &&
    Object.hasOwn(PRISMA_ERRORS, error.code)
  ) {
    return { ...PRISMA_ERRORS[error.code], logCode: 'PERSISTENCE_ERROR' };
  }

  if (error instanceof ZodError) {
    return { status: 400, code: 'VALIDATION_ERROR', message: 'Dados de entrada inválidos.' };
  }

  if (
    error instanceof SyntaxError &&
    error.type === 'entity.parse.failed' &&
    error.status === 400
  ) {
    return {
      status: 400,
      code: 'INVALID_JSON',
      message: 'O corpo da requisição contém JSON inválido.',
    };
  }

  if (error instanceof Error && error.type === 'entity.too.large' && error.status === 413) {
    return {
      status: 413,
      code: 'PAYLOAD_TOO_LARGE',
      message: 'O corpo da requisição excede o limite permitido.',
    };
  }

  return { status: 500, code: 'INTERNAL_SERVER_ERROR', message: 'Ocorreu um erro interno.' };
}

function errorHandler(error, request, response, next) {
  void request;
  const { status, code, message, details = [], logCode = code } = describeError(error);

  // Never log the original error, its stack, request data or Prisma metadata.
  console.error({ event: 'http_error', status, code: logCode });

  if (response.headersSent) {
    // The fallback Express handler must not receive the original sensitive error.
    return next(new Error('Ocorreu um erro interno.'));
  }

  return response.status(status).json({
    error: { code, message, details },
  });
}

module.exports = { errorHandler };
