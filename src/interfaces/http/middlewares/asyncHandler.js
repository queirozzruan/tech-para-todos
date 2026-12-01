function asyncHandler(handler) {
  return (request, response, next) => {
    return Promise.resolve(handler(request, response, next)).catch(next);
  };
}

module.exports = { asyncHandler };
