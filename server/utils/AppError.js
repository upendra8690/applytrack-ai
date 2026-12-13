// An error we expect and can describe to the client. Anything that is not an AppError
// is treated as a server bug and returned as a generic 500.
export class AppError extends Error {
  constructor(statusCode, message, details) {
    super(message);
    this.name = 'AppError';
    this.statusCode = statusCode;
    this.details = details;
  }
}
