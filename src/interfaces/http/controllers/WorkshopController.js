class WorkshopController {
  constructor(useCases) {
    this.useCases = useCases;
  }

  create = async (request, response) => {
    const workshop = await this.useCases.createWorkshop.execute(request.validated.body);
    return response.status(201).json({ data: workshop.toJSON() });
  };

  getById = async (request, response) => {
    const workshop = await this.useCases.getWorkshop.execute(request.validated.params.id);
    return response.status(200).json({ data: workshop.toJSON() });
  };

  list = async (request, response) => {
    const workshops = await this.useCases.listWorkshops.execute(request.validated.query);
    return response.status(200).json({ data: workshops.map((workshop) => workshop.toJSON()) });
  };

  update = async (request, response) => {
    const workshop = await this.useCases.updateWorkshop.execute(
      request.validated.params.id,
      request.validated.body
    );
    return response.status(200).json({ data: workshop.toJSON() });
  };

  delete = async (request, response) => {
    await this.useCases.deleteWorkshop.execute(request.validated.params.id);
    return response.status(204).send();
  };

  changeStatus = async (request, response) => {
    const workshop = await this.useCases.changeWorkshopStatus.execute(
      request.validated.params.id,
      request.validated.body.status
    );
    return response.status(200).json({ data: workshop.toJSON() });
  };
}

module.exports = { WorkshopController };
