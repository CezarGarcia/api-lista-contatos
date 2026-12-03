import { z } from 'zod';
import { FieldError, ValidationError } from '../errors/validation-error';

const REQUEST_BODY_FIELD = 'corpo';

const toFieldError = ({ path, message }: z.core.$ZodIssue): FieldError => ({
  campo: path.join('.') || REQUEST_BODY_FIELD,
  mensagem: message,
});

export const validate = <Output>(schema: z.ZodType<Output>, data: unknown): Output => {
  const result = schema.safeParse(data);

  if (!result.success) {
    throw new ValidationError('Dados inválidos', result.error.issues.map(toFieldError));
  }

  return result.data;
};
