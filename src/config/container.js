const {
  ChangeWorkshopStatusUseCase,
} = require('../application/useCases/workshops/ChangeWorkshopStatusUseCase');
const {
  CreateWorkshopUseCase,
} = require('../application/useCases/workshops/CreateWorkshopUseCase');
const {
  DeleteWorkshopUseCase,
} = require('../application/useCases/workshops/DeleteWorkshopUseCase');
const { GetWorkshopUseCase } = require('../application/useCases/workshops/GetWorkshopUseCase');
const { ListWorkshopsUseCase } = require('../application/useCases/workshops/ListWorkshopsUseCase');
const {
  UpdateWorkshopUseCase,
} = require('../application/useCases/workshops/UpdateWorkshopUseCase');
const { prismaClient } = require('../infrastructure/database/prismaClient');
const {
  PrismaWorkshopRepository,
} = require('../infrastructure/repositories/PrismaWorkshopRepository');
const { WorkshopController } = require('../interfaces/http/controllers/WorkshopController');

function createContainer({ workshopRepository } = {}) {
  const repository = workshopRepository || new PrismaWorkshopRepository(prismaClient);

  const workshopController = new WorkshopController({
    createWorkshop: new CreateWorkshopUseCase(repository),
    getWorkshop: new GetWorkshopUseCase(repository),
    listWorkshops: new ListWorkshopsUseCase(repository),
    updateWorkshop: new UpdateWorkshopUseCase(repository),
    deleteWorkshop: new DeleteWorkshopUseCase(repository),
    changeWorkshopStatus: new ChangeWorkshopStatusUseCase(repository),
  });

  return { workshopController };
}

module.exports = { createContainer };
