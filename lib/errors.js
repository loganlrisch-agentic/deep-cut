// An error that carries an HTTP status and a short code the website can react to.
export class AppError extends Error {
  constructor(code, status, message, extra = undefined) {
    super(message);
    this.code = code;
    this.status = status;
    this.extra = extra;
  }
}
