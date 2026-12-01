const { Workshop } = require('../../../src/domain/entities/Workshop');
const { WorkshopStatus } = require('../../../src/domain/enums/WorkshopStatus');
const { InvalidWorkshopError } = require('../../../src/domain/errors/InvalidWorkshopError');
const { createWorkshopState } = require('../../../src/domain/states/createWorkshopState');

function makeProperties(overrides = {}) {
  return {
    id: 'workshop-id',
    title: 'Oficina de JavaScript',
    description: 'Introdução à programação.',
    topic: 'Programação',
    instructorName: 'Equipe',
    location: 'Sala comunitária',
    capacity: 20,
    registrationDeadline: '2026-12-10T10:00:00-03:00',
    startsAt: '2026-12-10T14:00:00-03:00',
    endsAt: '2026-12-10T16:00:00-03:00',
    createdAt: '2026-12-01T10:00:00-03:00',
    updatedAt: '2026-12-01T10:00:00-03:00',
    ...overrides,
  };
}

describe('Workshop regression: state and input validation', () => {
  it.each(['toString', 'constructor', '__proto__', 'UNKNOWN', '', null, 0, false, {}])(
    'rejects invalid status %p in the entity and state factory',
    (status) => {
      expect(() => new Workshop(makeProperties({ status }))).toThrow(InvalidWorkshopError);
      expect(() => createWorkshopState(status)).toThrow(InvalidWorkshopError);
    }
  );

  it.each(['registrationDeadline', 'startsAt', 'endsAt'])('rejects invalid %s', (field) => {
    for (const value of [null, undefined, '', 'invalid', new Date(NaN), 0, false, []]) {
      expect(() => Workshop.toDate(value, field)).toThrow(InvalidWorkshopError);
      expect(() => new Workshop(makeProperties({ [field]: value }))).toThrow(InvalidWorkshopError);
    }
  });

  it.each(['2026-02-30T12:00:00Z', '2026-04-31T12:00:00Z', '2026-12-01T24:00:00Z'])(
    'rejects impossible calendar dates instead of normalizing them: %s',
    (startsAt) => {
      expect(() => Workshop.toDate(startsAt, 'Data inicial')).toThrow(InvalidWorkshopError);
    }
  );

  it('accepts leap days and equivalent ISO instants with different offsets', () => {
    expect(Workshop.toDate('2028-02-29T12:00:00-03:00', 'Data')).toEqual(
      new Date('2028-02-29T15:00:00Z')
    );
  });

  it.each(['createdAt', 'updatedAt'])('rejects invalid supplied %s', (field) => {
    for (const value of [null, '', 'invalid', new Date(NaN), 0, false, []]) {
      expect(() => new Workshop(makeProperties({ [field]: value }))).toThrow(InvalidWorkshopError);
    }
  });

  it('generates identity and timestamps when omitted', () => {
    const now = new Date('2026-12-01T15:00:00Z');
    jest.useFakeTimers().setSystemTime(now);
    try {
      const workshop = new Workshop(
        makeProperties({ id: undefined, createdAt: undefined, updatedAt: undefined })
      );
      expect(workshop.id).toEqual(expect.any(String));
      expect(workshop.id).not.toBe('workshop-id');
      expect(workshop.createdAt).toEqual(now);
      expect(workshop.updatedAt).toEqual(now);
    } finally {
      jest.useRealTimers();
    }
  });

  it.each([null, '', 42, {}])('rejects invalid supplied identity %p', (id) => {
    expect(() => new Workshop(makeProperties({ id }))).toThrow(InvalidWorkshopError);
  });

  it.each([
    ['title', 3, 100],
    ['description', 1, 1000],
    ['topic', 1, 100],
    ['instructorName', 1, 100],
    ['location', 1, 150],
  ])('applies exactly the SDD text boundaries for %s', (field, minimum, maximum) => {
    for (const length of [minimum, maximum]) {
      const value = 'a'.repeat(length);
      expect(new Workshop(makeProperties({ [field]: ` ${value} ` }))[field]).toBe(value);
    }
    for (const value of ['a'.repeat(minimum - 1), 'a'.repeat(maximum + 1), '   ', null]) {
      expect(() => new Workshop(makeProperties({ [field]: value }))).toThrow(InvalidWorkshopError);
    }
  });

  it.each([null, [], 'invalid'])('rejects invalid property objects %p', (properties) => {
    expect(() => new Workshop(properties)).toThrow(InvalidWorkshopError);
  });
});

describe('Workshop regression: safe updates and encapsulation', () => {
  it('updates editable fields atomically, preserving identity, creation date and state', () => {
    const workshop = new Workshop(makeProperties({ status: WorkshopStatus.REGISTRATION_OPEN }));
    const changedAt = new Date('2026-12-02T15:00:00Z');
    workshop.update(
      {
        title: '  Nova oficina  ',
        description: 'D',
        topic: 'T',
        instructorName: 'I',
        location: 'L',
        capacity: 30,
        registrationDeadline: '2026-12-11T10:00:00-03:00',
        startsAt: '2026-12-11T14:00:00-03:00',
        endsAt: '2026-12-11T16:00:00-03:00',
      },
      changedAt
    );
    expect(workshop.title).toBe('Nova oficina');
    expect(workshop.capacity).toBe(30);
    expect(workshop.startsAt).toEqual(new Date('2026-12-11T14:00:00-03:00'));
    expect(workshop.id).toBe('workshop-id');
    expect(workshop.createdAt).toEqual(new Date(makeProperties().createdAt));
    expect(workshop.status).toBe(WorkshopStatus.REGISTRATION_OPEN);
    expect(workshop.canReceiveEnrollment('2026-12-11T09:00:00-03:00')).toBe(true);
    expect(workshop.updatedAt).toEqual(changedAt);
  });

  it.each([
    { title: 'New title', capacity: 0 },
    { startsAt: '2026-12-11T14:00:00-03:00' },
    { registrationDeadline: '2026-12-10T15:00:00-03:00' },
    { title: 'New title', endsAt: null },
  ])('leaves every field unchanged on invalid update %p', (changes) => {
    const workshop = new Workshop(makeProperties());
    const before = workshop.toJSON();
    expect(() => workshop.update(changes)).toThrow(InvalidWorkshopError);
    expect(workshop.toJSON()).toEqual(before);
  });

  it.each(['id', 'status', 'state', 'createdAt', 'updatedAt', 'unknown'])(
    'rejects protected or unknown update field %s without applying other changes',
    (field) => {
      const workshop = new Workshop(makeProperties());
      const before = workshop.toJSON();
      expect(() => workshop.update({ title: 'New title', [field]: 'replacement' })).toThrow(
        InvalidWorkshopError
      );
      expect(workshop.toJSON()).toEqual(before);
    }
  );

  it.each([null, undefined, [], 'invalid'])('rejects invalid update object %p', (changes) => {
    const workshop = new Workshop(makeProperties());
    expect(() => workshop.update(changes)).toThrow(InvalidWorkshopError);
  });

  it('treats an empty update as a no-op', () => {
    const workshop = new Workshop(makeProperties());
    const before = workshop.toJSON();
    workshop.update({});
    expect(workshop.toJSON()).toEqual(before);
  });

  it('uses the current time for successful updates and transitions', () => {
    const workshop = new Workshop(makeProperties());
    jest.useFakeTimers();
    try {
      const first = new Date('2026-12-02T15:00:00Z');
      jest.setSystemTime(first);
      workshop.update({ title: 'Nova oficina' });
      expect(workshop.updatedAt).toEqual(first);
      const second = new Date('2026-12-02T16:00:00Z');
      jest.setSystemTime(second);
      workshop.changeStatus(WorkshopStatus.REGISTRATION_OPEN);
      expect(workshop.updatedAt).toEqual(second);
    } finally {
      jest.useRealTimers();
    }
  });

  it.each([null, 'invalid', new Date(NaN)])(
    'rejects invalid operation time %p atomically',
    (at) => {
      const workshop = new Workshop(makeProperties());
      const before = workshop.toJSON();
      expect(() => workshop.update({ title: 'New title' }, at)).toThrow(InvalidWorkshopError);
      expect(workshop.toJSON()).toEqual(before);
      expect(() => workshop.changeStatus(WorkshopStatus.REGISTRATION_OPEN, at)).toThrow(
        InvalidWorkshopError
      );
      expect(workshop.toJSON()).toEqual(before);
      expect(workshop.canReceiveEnrollment()).toBe(false);
    }
  );

  it('prevents direct field replacement and state injection', () => {
    const workshop = new Workshop(makeProperties());
    const before = workshop.toJSON();
    for (const field of Object.keys(before)) {
      expect(Reflect.set(workshop, field, 'tampered')).toBe(false);
    }
    expect(Reflect.set(workshop, 'state', { canRecordAttendance: () => true })).toBe(false);
    expect(Reflect.defineProperty(workshop, 'status', { value: WorkshopStatus.COMPLETED })).toBe(
      false
    );
    expect(workshop.toJSON()).toEqual(before);
    expect(workshop.canRecordAttendance()).toBe(false);
  });

  it('does not leak mutable Date references through input, properties or serialization', () => {
    const properties = makeProperties();
    const dateFields = ['registrationDeadline', 'startsAt', 'endsAt', 'createdAt', 'updatedAt'];
    for (const field of dateFields) properties[field] = new Date(properties[field]);
    const workshop = new Workshop(properties);
    const before = JSON.stringify(workshop);
    const serialized = workshop.toJSON();
    for (const field of dateFields) {
      properties[field].setUTCFullYear(2000);
      workshop[field].setUTCFullYear(2001);
      serialized[field].setUTCFullYear(2002);
    }
    expect(JSON.stringify(workshop)).toBe(before);
    const at = new Date('2026-12-02T15:00:00Z');
    workshop.update({ title: 'Nova oficina' }, at);
    at.setUTCFullYear(2000);
    expect(workshop.updatedAt).toEqual(new Date('2026-12-02T15:00:00Z'));
  });

  it('preserves the complete transition matrix', () => {
    const allowed = {
      PLANNED: ['REGISTRATION_OPEN', 'CANCELED'],
      REGISTRATION_OPEN: ['IN_PROGRESS', 'CANCELED'],
      IN_PROGRESS: ['COMPLETED', 'CANCELED'],
      COMPLETED: [],
      CANCELED: [],
    };
    for (const status of Object.values(WorkshopStatus)) {
      for (const next of Object.values(WorkshopStatus)) {
        const workshop = new Workshop(makeProperties({ status }));
        const before = workshop.toJSON();
        if (allowed[status].includes(next)) {
          workshop.changeStatus(next);
          expect(workshop.status).toBe(next);
        } else {
          expect(() => workshop.changeStatus(next)).toThrow();
          expect(workshop.toJSON()).toEqual(before);
        }
      }
    }
  });
});
