function validateRequest(schemas = {}) {
  return (request, response, next) => {
    void response;

    request.validated = {
      body: schemas.body ? schemas.body.parse(request.body) : request.body,
      params: schemas.params ? schemas.params.parse(request.params) : request.params,
      query: schemas.query ? schemas.query.parse(request.query) : request.query,
    };

    return next();
  };
}

module.exports = { validateRequest };
