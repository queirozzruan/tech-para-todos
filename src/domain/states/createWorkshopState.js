const { WorkshopStatus } = require('../enums/WorkshopStatus');
const { InvalidWorkshopError } = require('../errors/InvalidWorkshopError');
const { CanceledWorkshopState } = require('./CanceledWorkshopState');
const { CompletedWorkshopState } = require('./CompletedWorkshopState');
const { InProgressWorkshopState } = require('./InProgressWorkshopState');
const { PlannedWorkshopState } = require('./PlannedWorkshopState');
const { RegistrationOpenWorkshopState } = require('./RegistrationOpenWorkshopState');

function createWorkshopState(status) {
  const states = {
    [WorkshopStatus.PLANNED]: () => new PlannedWorkshopState(),
    [WorkshopStatus.REGISTRATION_OPEN]: () => new RegistrationOpenWorkshopState(),
    [WorkshopStatus.IN_PROGRESS]: () => new InProgressWorkshopState(),
    [WorkshopStatus.COMPLETED]: () => new CompletedWorkshopState(),
    [WorkshopStatus.CANCELED]: () => new CanceledWorkshopState(),
  };

  if (typeof status !== 'string' || !Object.hasOwn(states, status)) {
    throw new InvalidWorkshopError('Status de oficina inválido.');
  }

  return states[status]();
}

module.exports = { createWorkshopState };
