const { randomUUID } = require('node:crypto');
const { DomainError } = require('../errors/DomainError');
const { EnrollmentStatus, ENROLLMENT_STATUSES } = require('../enums/EnrollmentStatus');
const { AttendanceStatus, ATTENDANCE_STATUSES } = require('../enums/AttendanceStatus');

class Enrollment {
  #properties;

  constructor(properties = {}) {
    const createdAt = Enrollment.toDate(properties.createdAt || new Date());
    const normalized = {
      id: properties.id || randomUUID(),
      workshopId: properties.workshopId,
      participantId: properties.participantId,
      status: properties.status || EnrollmentStatus.CONFIRMED,
      attendance: properties.attendance || AttendanceStatus.PENDING,
      canceledAt: properties.canceledAt ? Enrollment.toDate(properties.canceledAt) : null,
      createdAt,
      updatedAt: Enrollment.toDate(properties.updatedAt || createdAt),
    };
    Enrollment.validate(normalized);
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

  static toDate(value) {
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) {
      throw new DomainError('INVALID_ENROLLMENT', 'Data de inscrição inválida.');
    }
    return date;
  }

  static validate(properties) {
    for (const field of ['id', 'workshopId', 'participantId']) {
      if (typeof properties[field] !== 'string' || !properties[field].trim()) {
        throw new DomainError('INVALID_ENROLLMENT', 'Identificadores da inscrição são inválidos.');
      }
    }
    if (!ENROLLMENT_STATUSES.includes(properties.status)) {
      throw new DomainError('INVALID_ENROLLMENT', 'Status de inscrição inválido.');
    }
    if (!ATTENDANCE_STATUSES.includes(properties.attendance)) {
      throw new DomainError('INVALID_ENROLLMENT', 'Status de presença inválido.');
    }
  }

  cancel(changedAt = new Date()) {
    if (this.status === EnrollmentStatus.CANCELED) {
      throw new DomainError('ENROLLMENT_ALREADY_CANCELED', 'A inscrição já está cancelada.');
    }
    const date = Enrollment.toDate(changedAt);
    this.#properties = {
      ...this.#properties,
      status: EnrollmentStatus.CANCELED,
      canceledAt: date,
      updatedAt: date,
    };
  }

  confirm(changedAt = new Date()) {
    if (this.status !== EnrollmentStatus.WAITLISTED) {
      throw new DomainError(
        'ENROLLMENT_NOT_WAITLISTED',
        'A inscrição não está na lista de espera.'
      );
    }
    this.#properties = {
      ...this.#properties,
      status: EnrollmentStatus.CONFIRMED,
      updatedAt: Enrollment.toDate(changedAt),
    };
  }

  recordAttendance(attendance, changedAt = new Date()) {
    if (this.status !== EnrollmentStatus.CONFIRMED) {
      throw new DomainError(
        'ATTENDANCE_NOT_ALLOWED',
        'A presença só pode ser registrada para inscrição confirmada.'
      );
    }
    if (![AttendanceStatus.PRESENT, AttendanceStatus.ABSENT].includes(attendance)) {
      throw new DomainError('INVALID_ATTENDANCE', 'Status de presença inválido.');
    }
    this.#properties = {
      ...this.#properties,
      attendance,
      updatedAt: Enrollment.toDate(changedAt),
    };
  }

  toJSON() {
    return { ...this.#properties };
  }
}

module.exports = { Enrollment };
