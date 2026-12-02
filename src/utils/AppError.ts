export interface ErrorDetail {
  field: string;
  message: string;
}

export class AppError extends Error {
  statusCode: number;
  errors?: ErrorDetail[];

  constructor(statusCode: number, message: string, errors?: ErrorDetail[]) {
    super(message);
    this.statusCode = statusCode;
    if (errors) {
      this.errors = errors;
    }
    Error.captureStackTrace(this, this.constructor);
  }
}
