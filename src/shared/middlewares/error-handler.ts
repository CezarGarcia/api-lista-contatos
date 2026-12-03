import { ErrorRequestHandler } from 'express';
import { AppError } from '../errors/app-error';
import { InternalServerError } from '../errors/internal-server-error';
import { ValidationError } from '../errors/validation-error';

const MALFORMED_JSON_ERROR_TYPE = 'entity.parse.failed';

const isMalformedJson = (error: unknown): boolean =>
  error instanceof SyntaxError && 'type' in error && error.type === MALFORMED_JSON_ERROR_TYPE;

const toAppError = (error: unknown): AppError => {
  if (error instanceof AppError) {
    return error;
  }

  if (isMalformedJson(error)) {
    return new ValidationError('O corpo da requisição não é um JSON válido');
  }

  return new InternalServerError();
};

export const errorHandler: ErrorRequestHandler = (error, _request, response, _next) => {
  const appError = toAppError(error);

  if (appError instanceof InternalServerError) {
    console.error(error);
  }

  response.status(appError.statusCode).json(appError.toResponseBody());
};
