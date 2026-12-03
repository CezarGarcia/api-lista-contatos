import { HttpStatus } from '../http/http-status';
import { AppError } from './app-error';

export class InternalServerError extends AppError {
  constructor() {
    super('Erro interno do servidor', HttpStatus.INTERNAL_SERVER_ERROR);
  }
}
