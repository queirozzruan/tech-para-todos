const { randomUUID } = require('node:crypto');

const { WorkshopStatus } = require('../enums/WorkshopStatus');
const { InvalidWorkshopError } = require('../errors/InvalidWorkshopError');
const { createWorkshopState } = require('../states/createWorkshopState');

const EDITABLE_FIELDS = Object.freeze([
  'title',
  'description',
  'topic',
  'instructorName',
  'location',
  'capacity',
  'registrationDeadline',
  'startsAt',
  'endsAt',
]);

class Workshop {
  #properties;
  #state;

  constructor(properties) {
    const normalized = Workshop.normalize(properties);

    Workshop.validate(normalized);

    this.#state = createWorkshopState(normalized.status);
    this.#properties = normalized;

    // Keep property reads compatible with mappers without exposing mutable data.
    for (const field of Object.keys(normalized)) {
      Object.defineProperty(this, field, {
        enumerable: true,
        get: () => {
          const value = this.#properties[field];
          return value instanceof Date ? new Date(value) : value;
        },
      });
    }
    Object.freeze(this);
  }

  static normalize(properties = {}) {
    Workshop.validatePropertyObject(properties);
    const createdAt = Workshop.toDate(
      properties.createdAt === undefined ? new Date() : properties.createdAt,
      'Data de criação'
    );

    return {
      id: properties.id === undefined ? randomUUID() : properties.id,
      title: typeof properties.title === 'string' ? properties.title.trim() : properties.title,
      description:
        typeof properties.description === 'string'
          ? properties.description.trim()
          : properties.description,
      topic: typeof properties.topic === 'string' ? properties.topic.trim() : properties.topic,
      instructorName:
        typeof properties.instructorName === 'string'
          ? properties.instructorName.trim()
          : properties.instructorName,
      location:
        typeof properties.location === 'string' ? properties.location.trim() : properties.location,
      capacity: properties.capacity,
      registrationDeadline: Workshop.toDate(properties.registrationDeadline, 'Prazo de inscrição'),
      startsAt: Workshop.toDate(properties.startsAt, 'Data inicial'),
      endsAt: Workshop.toDate(properties.endsAt, 'Data final'),
      status: properties.status === undefined ? WorkshopStatus.PLANNED : properties.status,
      createdAt,
      updatedAt: Workshop.toDate(
        properties.updatedAt === undefined ? createdAt : properties.updatedAt,
        'Data de atualização'
      ),
    };
  }

  static toDate(value, fieldName) {
    // Text dates use ISO 8601 with timezone; Prisma supplies Date objects.
    if (!(value instanceof Date)) {
      const parts =
        typeof value === 'string' &&
        /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2}):(\d{2})(?:\.\d+)?(?:Z|[+-]\d{2}:\d{2})$/.exec(
          value
        );

      if (!parts) {
        throw new InvalidWorkshopError(`${fieldName} inválida.`);
      }

      const [, year, month, day, hour, minute, second] = parts.map(Number);
      const leapYear = year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0);
      const daysInMonth = [31, leapYear ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
      if (
        month < 1 ||
        month > 12 ||
        day < 1 ||
        day > daysInMonth[month - 1] ||
        hour > 23 ||
        minute > 59 ||
        second > 59
      ) {
        throw new InvalidWorkshopError(`${fieldName} inválida.`);
      }
    }

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) {
      throw new InvalidWorkshopError(`${fieldName} inválida.`);
    }

    return date;
  }

  static validate(properties) {
    if (typeof properties.id !== 'string' || properties.id.trim().length === 0) {
      throw new InvalidWorkshopError('Identificador de oficina inválido.');
    }
    Workshop.validateText(properties.title, 'Título', 3, 100);
    Workshop.validateText(properties.description, 'Descrição', 1, 1000);
    Workshop.validateText(properties.topic, 'Tema', 1, 100);
    Workshop.validateText(properties.instructorName, 'Nome do instrutor', 1, 100);
    Workshop.validateText(properties.location, 'Local', 1, 150);

    if (!Number.isInteger(properties.capacity) || properties.capacity <= 0) {
      throw new InvalidWorkshopError('A capacidade deve ser um número inteiro maior que zero.');
    }

    if (properties.endsAt <= properties.startsAt) {
      throw new InvalidWorkshopError('A data final deve ser posterior à data inicial.');
    }

    if (properties.registrationDeadline > properties.startsAt) {
      throw new InvalidWorkshopError(
        'O prazo de inscrição não pode ser posterior ao início da oficina.'
      );
    }
  }

  static validateText(value, fieldName, minimumLength, maximumLength) {
    if (typeof value !== 'string' || value.length < minimumLength || value.length > maximumLength) {
      throw new InvalidWorkshopError(
        `${fieldName} deve possuir entre ${minimumLength} e ${maximumLength} caracteres.`
      );
    }
  }

  static validatePropertyObject(properties) {
    if (
      !properties ||
      typeof properties !== 'object' ||
      ![Object.prototype, null].includes(Object.getPrototypeOf(properties))
    ) {
      throw new InvalidWorkshopError('Os dados da oficina devem ser um objeto.');
    }
  }

  update(changes, changedAt = new Date()) {
    Workshop.validatePropertyObject(changes);
    const fields = Reflect.ownKeys(changes);
    if (fields.some((field) => !EDITABLE_FIELDS.includes(field))) {
      throw new InvalidWorkshopError('A atualização contém campos não permitidos.');
    }
    if (fields.length === 0) return;

    const normalized = Workshop.normalize({
      ...this.#properties,
      ...changes,
      updatedAt: changedAt,
    });
    Workshop.validate(normalized);
    // Commit only after all invariants have passed; failures preserve the entity.
    this.#properties = normalized;
  }

  changeStatus(nextStatus, changedAt = new Date()) {
    const nextState = createWorkshopState(nextStatus);
    this.#state.assertCanTransitionTo(nextStatus);
    const updatedAt = Workshop.toDate(changedAt, 'Data de atualização');
    this.#state = nextState;
    this.#properties = { ...this.#properties, status: nextStatus, updatedAt };
  }

  canReceiveEnrollment(at = new Date()) {
    return this.#state.canReceiveEnrollment(this, Workshop.toDate(at, 'Data de consulta'));
  }

  canRecordAttendance() {
    return this.#state.canRecordAttendance();
  }

  toJSON() {
    return {
      id: this.id,
      title: this.title,
      description: this.description,
      topic: this.topic,
      instructorName: this.instructorName,
      location: this.location,
      capacity: this.capacity,
      registrationDeadline: this.registrationDeadline,
      startsAt: this.startsAt,
      endsAt: this.endsAt,
      status: this.status,
      createdAt: this.createdAt,
      updatedAt: this.updatedAt,
    };
  }
}

module.exports = { Workshop };
