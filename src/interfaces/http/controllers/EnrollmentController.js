class EnrollmentController {
  constructor(useCases) {
    this.useCases = useCases;
  }
  create = async (request, response) => {
    const result = await this.useCases.enrollParticipant.execute(
      request.validated.params.workshopId,
      request.validated.body
    );
    return response.status(201).json({ data: result.toJSON() });
  };
  listByWorkshop = async (request, response) => {
    const results = await this.useCases.listWorkshopEnrollments.execute(
      request.validated.params.workshopId,
      request.validated.query.status
    );
    return response.status(200).json({ data: results.map((item) => item.toJSON()) });
  };
  cancel = async (request, response) => {
    const result = await this.useCases.cancelEnrollment.execute(request.validated.params.id);
    return response.status(200).json({ data: result.toJSON() });
  };
  recordAttendance = async (request, response) => {
    const result = await this.useCases.recordAttendance.execute(
      request.validated.params.id,
      request.validated.body.attendance
    );
    return response.status(200).json({ data: result.toJSON() });
  };
}

module.exports = { EnrollmentController };
