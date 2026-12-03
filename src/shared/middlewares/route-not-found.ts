import { RequestHandler } from 'express';
import { NotFoundError } from '../errors/not-found-error';

export const routeNotFound: RequestHandler = (request) => {
  throw new NotFoundError(`Rota não encontrada: ${request.method} ${request.originalUrl}`);
};
