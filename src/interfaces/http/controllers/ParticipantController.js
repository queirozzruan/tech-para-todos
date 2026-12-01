class ParticipantController {
  constructor(useCases) {
    this.useCases = useCases;
  }

  create = async (request, response) => {
    const result = await this.useCases.createParticipant.execute(request.validated.body);
    return response.status(201).json({ data: result.toJSON() });
  };
  getById = async (request, response) => {
    const result = await this.useCases.getParticipant.execute(request.validated.params.id);
    return response.status(200).json({ data: result.toJSON() });
  };
  list = async (request, response) => {
    const results = await this.useCases.listParticipants.execute();
    return response.status(200).json({ data: results.map((item) => item.toJSON()) });
  };
  update = async (request, response) => {
    const result = await this.useCases.updateParticipant.execute(
      request.validated.params.id,
      request.validated.body
    );
    return response.status(200).json({ data: result.toJSON() });
  };
  delete = async (request, response) => {
    await this.useCases.deleteParticipant.execute(request.validated.params.id);
    return response.status(204).send();
  };
}

module.exports = { ParticipantController };
