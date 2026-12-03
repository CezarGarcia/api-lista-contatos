import { HttpStatus } from '../http/http-status';
import { AppError, ErrorResponseBody } from './app-error';

export interface FieldError {
  campo: string;
  mensagem: string;
}

interface ValidationErrorResponseBody extends ErrorResponseBody {
  erros: FieldError[];
}

export class ValidationError extends AppError {
  constructor(
    message: string,
    private readonly fieldErrors: FieldError[] = [],
  ) {
    super(message, HttpStatus.BAD_REQUEST);
  }

  toResponseBody(): ValidationErrorResponseBody {
    return { ...super.toResponseBody(), erros: this.fieldErrors };
  }
}
