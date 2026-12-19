// A custom error with an HTTP status code.
// Throw it anywhere: `throw new ApiError(404, 'Store not found')`
// and the global error handler turns it into a clean JSON response.
class ApiError extends Error {
  constructor(statusCode, message, details = null) {
    super(message);
    this.statusCode = statusCode;
    this.details = details;
  }
}

export default ApiError;
