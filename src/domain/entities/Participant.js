const { randomUUID } = require('node:crypto');
const { DomainError } = require('../errors/DomainError');

const EDITABLE_FIELDS = Object.freeze(['fullName', 'email', 'phone', 'age']);

class Participant {
  #properties;

  constructor(properties) {
    const normalized = Participant.normalize(properties);
    Participant.validate(normalized);
    this.#properties = normalized;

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
    if (!properties || typeof properties !== 'object' || Array.isArray(properties)) {
      throw new DomainError('INVALID_PARTICIPANT', 'Os dados do participante são inválidos.');
    }

    const createdAt = Participant.toDate(properties.createdAt || new Date());
    return {
      id: properties.id || randomUUID(),
      fullName:
        typeof properties.fullName === 'string' ? properties.fullName.trim() : properties.fullName,
      email:
        typeof properties.email === 'string'
          ? properties.email.trim().toLowerCase()
          : properties.email,
      phone: typeof properties.phone === 'string' ? properties.phone.trim() || null : null,
      age: properties.age ?? null,
      createdAt,
      updatedAt: Participant.toDate(properties.updatedAt || createdAt),
    };
  }

  static toDate(value) {
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) {
      throw new DomainError('INVALID_PARTICIPANT', 'Data do participante inválida.');
    }
    return date;
  }

  static validate(properties) {
    if (typeof properties.id !== 'string' || !properties.id.trim()) {
      throw new DomainError('INVALID_PARTICIPANT', 'Identificador de participante inválido.');
    }
    if (
      typeof properties.fullName !== 'string' ||
      properties.fullName.length < 3 ||
      properties.fullName.length > 120
    ) {
      throw new DomainError('INVALID_PARTICIPANT', 'O nome deve possuir entre 3 e 120 caracteres.');
    }
    if (
      typeof properties.email !== 'string' ||
      properties.email.length > 254 ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(properties.email)
    ) {
      throw new DomainError('INVALID_PARTICIPANT', 'E-mail inválido.');
    }
    if (
      properties.phone !== null &&
      (properties.phone.length < 8 || properties.phone.length > 20)
    ) {
      throw new DomainError('INVALID_PARTICIPANT', 'Telefone inválido.');
    }
    if (
      properties.age !== null &&
      (!Number.isInteger(properties.age) || properties.age < 5 || properties.age > 120)
    ) {
      throw new DomainError('INVALID_PARTICIPANT', 'Idade inválida.');
    }
  }

  update(changes, changedAt = new Date()) {
    if (!changes || typeof changes !== 'object' || Array.isArray(changes)) {
      throw new DomainError('INVALID_PARTICIPANT', 'A atualização é inválida.');
    }
    const fields = Reflect.ownKeys(changes);
    if (fields.length === 0 || fields.some((field) => !EDITABLE_FIELDS.includes(field))) {
      throw new DomainError('INVALID_PARTICIPANT', 'A atualização contém campos não permitidos.');
    }

    const normalized = Participant.normalize({
      ...this.#properties,
      ...changes,
      updatedAt: changedAt,
    });
    Participant.validate(normalized);
    this.#properties = normalized;
  }

  toJSON() {
    return {
      id: this.id,
      fullName: this.fullName,
      email: this.email,
      phone: this.phone,
      age: this.age,
      createdAt: this.createdAt,
      updatedAt: this.updatedAt,
    };
  }
}

module.exports = { Participant };
