const workshopExample = {
  id: 'cm4workshop01',
  title: 'Introdução à Programação Web',
  description: 'Oficina gratuita para a comunidade aprender os fundamentos da web.',
  topic: 'Programação Web',
  instructorName: 'Ruan Queiroz',
  location: 'Laboratório de Informática',
  capacity: 20,
  registrationDeadline: '2026-12-02T23:59:59.000Z',
  startsAt: '2026-12-03T18:00:00.000Z',
  endsAt: '2026-12-03T21:00:00.000Z',
  status: 'REGISTRATION_OPEN',
  createdAt: '2026-12-01T12:00:00.000Z',
  updatedAt: '2026-12-01T12:00:00.000Z',
};

const participantExample = {
  id: 'cm4participant01',
  fullName: 'Maria da Silva',
  email: 'maria@example.com',
  phone: '85999999999',
  age: 22,
  createdAt: '2026-12-01T12:00:00.000Z',
  updatedAt: '2026-12-01T12:00:00.000Z',
};

const enrollmentExample = {
  id: 'cm4enrollment01',
  workshopId: workshopExample.id,
  participantId: participantExample.id,
  status: 'CONFIRMED',
  attendance: 'PENDING',
  canceledAt: null,
  createdAt: '2026-12-01T12:00:00.000Z',
  updatedAt: '2026-12-01T12:00:00.000Z',
};

const dataResponse = (schema, example) => ({
  description: 'Operação realizada com sucesso.',
  content: {
    'application/json': {
      schema: { type: 'object', properties: { data: schema } },
      example: { data: example },
    },
  },
});

const listResponse = (schema, example) => ({
  description: 'Lista retornada com sucesso.',
  content: {
    'application/json': {
      schema: {
        type: 'object',
        properties: { data: { type: 'array', items: schema } },
      },
      example: { data: [example] },
    },
  },
});

const errorResponse = (description, status, code) => ({
  description,
  content: {
    'application/json': {
      schema: { $ref: '#/components/schemas/Error' },
      example: { error: { status, code, message: description } },
    },
  },
});

const idParameter = (name, description) => ({
  name,
  in: 'path',
  required: true,
  description,
  schema: { type: 'string' },
  example: `cm4${name}01`,
});

const validationError = errorResponse('Dados de entrada inválidos.', 400, 'VALIDATION_ERROR');
const notFoundError = errorResponse('Recurso não encontrado.', 404, 'RESOURCE_NOT_FOUND');
const conflictError = errorResponse('A operação viola uma regra de negócio.', 409, 'CONFLICT');
const internalError = errorResponse('Erro interno do servidor.', 500, 'INTERNAL_SERVER_ERROR');

const workshopRef = { $ref: '#/components/schemas/Workshop' };
const participantRef = { $ref: '#/components/schemas/Participant' };
const enrollmentRef = { $ref: '#/components/schemas/Enrollment' };

const swaggerConfig = {
  openapi: '3.0.3',
  info: {
    title: 'Tech para Todos API',
    version: '1.0.0',
    description:
      'API RESTful para organizar oficinas gratuitas de tecnologia, participantes, inscrições, lista de espera e presença.',
  },
  servers: [{ url: 'http://localhost:3000', description: 'Ambiente local' }],
  tags: [
    { name: 'Sistema', description: 'Saúde da aplicação' },
    { name: 'Oficinas', description: 'Gestão das oficinas comunitárias' },
    { name: 'Participantes', description: 'Gestão dos participantes' },
    { name: 'Inscrições', description: 'Inscrições, lista de espera e presença' },
  ],
  components: {
    schemas: {
      WorkshopStatus: {
        type: 'string',
        enum: ['PLANNED', 'REGISTRATION_OPEN', 'IN_PROGRESS', 'COMPLETED', 'CANCELED'],
      },
      WorkshopInput: {
        type: 'object',
        required: [
          'title',
          'description',
          'topic',
          'instructorName',
          'location',
          'capacity',
          'registrationDeadline',
          'startsAt',
          'endsAt',
        ],
        properties: {
          title: { type: 'string', minLength: 3, maxLength: 100 },
          description: { type: 'string', minLength: 1, maxLength: 1000 },
          topic: { type: 'string', minLength: 1, maxLength: 100 },
          instructorName: { type: 'string', minLength: 1, maxLength: 100 },
          location: { type: 'string', minLength: 1, maxLength: 150 },
          capacity: { type: 'integer', minimum: 1 },
          registrationDeadline: { type: 'string', format: 'date-time' },
          startsAt: { type: 'string', format: 'date-time' },
          endsAt: { type: 'string', format: 'date-time' },
        },
        example: Object.fromEntries(
          Object.entries(workshopExample).filter(
            ([key]) => !['id', 'status', 'createdAt', 'updatedAt'].includes(key)
          )
        ),
      },
      Workshop: {
        allOf: [
          { $ref: '#/components/schemas/WorkshopInput' },
          {
            type: 'object',
            properties: {
              id: { type: 'string' },
              status: { $ref: '#/components/schemas/WorkshopStatus' },
              createdAt: { type: 'string', format: 'date-time' },
              updatedAt: { type: 'string', format: 'date-time' },
            },
          },
        ],
      },
      ParticipantInput: {
        type: 'object',
        required: ['fullName', 'email'],
        properties: {
          fullName: { type: 'string', minLength: 3, maxLength: 120 },
          email: { type: 'string', format: 'email', maxLength: 254 },
          phone: { type: 'string', minLength: 8, maxLength: 20 },
          age: { type: 'integer', minimum: 5, maximum: 120 },
        },
        example: {
          fullName: participantExample.fullName,
          email: participantExample.email,
          phone: participantExample.phone,
          age: participantExample.age,
        },
      },
      Participant: {
        allOf: [
          { $ref: '#/components/schemas/ParticipantInput' },
          {
            type: 'object',
            properties: {
              id: { type: 'string' },
              createdAt: { type: 'string', format: 'date-time' },
              updatedAt: { type: 'string', format: 'date-time' },
            },
          },
        ],
      },
      Enrollment: {
        type: 'object',
        properties: {
          id: { type: 'string' },
          workshopId: { type: 'string' },
          participantId: { type: 'string' },
          status: { type: 'string', enum: ['CONFIRMED', 'WAITLISTED', 'CANCELED'] },
          attendance: { type: 'string', enum: ['PENDING', 'PRESENT', 'ABSENT'] },
          canceledAt: { type: 'string', format: 'date-time', nullable: true },
          createdAt: { type: 'string', format: 'date-time' },
          updatedAt: { type: 'string', format: 'date-time' },
        },
      },
      Error: {
        type: 'object',
        properties: {
          error: {
            type: 'object',
            properties: {
              status: { type: 'integer' },
              code: { type: 'string' },
              message: { type: 'string' },
              details: { type: 'array', items: { type: 'object' } },
            },
          },
        },
      },
    },
  },
  paths: {
    '/api/v1/health': {
      get: {
        tags: ['Sistema'],
        summary: 'Verificar a saúde da API',
        responses: {
          200: {
            description: 'API disponível.',
            content: { 'application/json': { example: { status: 'ok' } } },
          },
          500: internalError,
        },
      },
    },
    '/api/v1/workshops': {
      post: {
        tags: ['Oficinas'],
        summary: 'Criar uma oficina',
        requestBody: {
          required: true,
          content: {
            'application/json': { schema: { $ref: '#/components/schemas/WorkshopInput' } },
          },
        },
        responses: {
          201: dataResponse(workshopRef, workshopExample),
          400: validationError,
          500: internalError,
        },
      },
      get: {
        tags: ['Oficinas'],
        summary: 'Listar oficinas',
        parameters: [
          { name: 'status', in: 'query', schema: { $ref: '#/components/schemas/WorkshopStatus' } },
          { name: 'topic', in: 'query', schema: { type: 'string' } },
          { name: 'from', in: 'query', schema: { type: 'string', format: 'date-time' } },
          { name: 'to', in: 'query', schema: { type: 'string', format: 'date-time' } },
        ],
        responses: {
          200: listResponse(workshopRef, workshopExample),
          400: validationError,
          500: internalError,
        },
      },
    },
    '/api/v1/workshops/{id}': {
      get: {
        tags: ['Oficinas'],
        summary: 'Buscar uma oficina por ID',
        parameters: [idParameter('id', 'ID da oficina')],
        responses: {
          200: dataResponse(workshopRef, workshopExample),
          404: notFoundError,
          500: internalError,
        },
      },
      put: {
        tags: ['Oficinas'],
        summary: 'Atualizar uma oficina',
        parameters: [idParameter('id', 'ID da oficina')],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/WorkshopInput' },
              example: { title: 'Programação Web para Iniciantes' },
            },
          },
        },
        responses: {
          200: dataResponse(workshopRef, workshopExample),
          400: validationError,
          404: notFoundError,
          409: conflictError,
          500: internalError,
        },
      },
      delete: {
        tags: ['Oficinas'],
        summary: 'Excluir uma oficina',
        parameters: [idParameter('id', 'ID da oficina')],
        responses: {
          204: { description: 'Oficina excluída.' },
          404: notFoundError,
          409: conflictError,
          500: internalError,
        },
      },
    },
    '/api/v1/workshops/{id}/status': {
      patch: {
        tags: ['Oficinas'],
        summary: 'Alterar o status de uma oficina',
        parameters: [idParameter('id', 'ID da oficina')],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['status'],
                properties: { status: { $ref: '#/components/schemas/WorkshopStatus' } },
              },
              example: { status: 'REGISTRATION_OPEN' },
            },
          },
        },
        responses: {
          200: dataResponse(workshopRef, workshopExample),
          400: validationError,
          404: notFoundError,
          409: conflictError,
          500: internalError,
        },
      },
    },
    '/api/v1/participants': {
      post: {
        tags: ['Participantes'],
        summary: 'Cadastrar um participante',
        requestBody: {
          required: true,
          content: {
            'application/json': { schema: { $ref: '#/components/schemas/ParticipantInput' } },
          },
        },
        responses: {
          201: dataResponse(participantRef, participantExample),
          400: validationError,
          409: conflictError,
          500: internalError,
        },
      },
      get: {
        tags: ['Participantes'],
        summary: 'Listar participantes',
        responses: { 200: listResponse(participantRef, participantExample), 500: internalError },
      },
    },
    '/api/v1/participants/{id}': {
      get: {
        tags: ['Participantes'],
        summary: 'Buscar um participante por ID',
        parameters: [idParameter('id', 'ID do participante')],
        responses: {
          200: dataResponse(participantRef, participantExample),
          404: notFoundError,
          500: internalError,
        },
      },
      put: {
        tags: ['Participantes'],
        summary: 'Atualizar um participante',
        parameters: [idParameter('id', 'ID do participante')],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/ParticipantInput' },
              example: { phone: '85988888888' },
            },
          },
        },
        responses: {
          200: dataResponse(participantRef, participantExample),
          400: validationError,
          404: notFoundError,
          409: conflictError,
          500: internalError,
        },
      },
      delete: {
        tags: ['Participantes'],
        summary: 'Excluir um participante',
        parameters: [idParameter('id', 'ID do participante')],
        responses: {
          204: { description: 'Participante excluído.' },
          404: notFoundError,
          409: conflictError,
          500: internalError,
        },
      },
    },
    '/api/v1/workshops/{workshopId}/enrollments': {
      post: {
        tags: ['Inscrições'],
        summary: 'Inscrever um participante em uma oficina',
        description:
          'Confirma a inscrição quando houver vaga ou adiciona o participante à lista de espera quando a capacidade estiver esgotada.',
        parameters: [idParameter('workshopId', 'ID da oficina')],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                oneOf: [
                  {
                    type: 'object',
                    required: ['participantId'],
                    properties: { participantId: { type: 'string' } },
                  },
                  {
                    type: 'object',
                    required: ['participant'],
                    properties: { participant: { $ref: '#/components/schemas/ParticipantInput' } },
                  },
                ],
              },
              example: { participant: participantExample },
            },
          },
        },
        responses: {
          201: dataResponse(enrollmentRef, enrollmentExample),
          400: validationError,
          404: notFoundError,
          409: conflictError,
          500: internalError,
        },
      },
      get: {
        tags: ['Inscrições'],
        summary: 'Listar inscrições de uma oficina',
        parameters: [
          idParameter('workshopId', 'ID da oficina'),
          {
            name: 'status',
            in: 'query',
            schema: { type: 'string', enum: ['CONFIRMED', 'WAITLISTED', 'CANCELED'] },
          },
        ],
        responses: {
          200: listResponse(enrollmentRef, enrollmentExample),
          400: validationError,
          404: notFoundError,
          500: internalError,
        },
      },
    },
    '/api/v1/enrollments/{id}/cancel': {
      patch: {
        tags: ['Inscrições'],
        summary: 'Cancelar uma inscrição',
        description:
          'Ao cancelar uma inscrição confirmada, promove automaticamente a primeira pessoa da lista de espera.',
        parameters: [idParameter('id', 'ID da inscrição')],
        responses: {
          200: dataResponse(enrollmentRef, { ...enrollmentExample, status: 'CANCELED' }),
          400: validationError,
          404: notFoundError,
          409: conflictError,
          500: internalError,
        },
      },
    },
    '/api/v1/enrollments/{id}/attendance': {
      patch: {
        tags: ['Inscrições'],
        summary: 'Registrar presença ou ausência',
        parameters: [idParameter('id', 'ID da inscrição')],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['attendance'],
                properties: { attendance: { type: 'string', enum: ['PRESENT', 'ABSENT'] } },
              },
              example: { attendance: 'PRESENT' },
            },
          },
        },
        responses: {
          200: dataResponse(enrollmentRef, { ...enrollmentExample, attendance: 'PRESENT' }),
          400: validationError,
          404: notFoundError,
          409: conflictError,
          500: internalError,
        },
      },
    },
  },
};

module.exports = { swaggerConfig };
