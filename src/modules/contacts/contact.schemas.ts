import { z } from 'zod';

const MINIMUM_NAME_WORDS = 2;
const MAXIMUM_NAME_LENGTH = 100;
const NAME_WORD_PATTERN = /^\p{L}{3,}$/u;
const PHONE_PATTERN = /^\(?\d{2}\)?\s?\d{4,5}-?\d{4}$/;
const POSITIVE_INTEGER_PATTERN = /^[1-9]\d*$/;
const WHITESPACE = /\s+/;
const NON_DIGITS = /\D/g;

const INVALID_BODY_MESSAGE = 'O corpo da requisição deve ser um objeto JSON';

const splitWords = (name: string): string[] => name.trim().split(WHITESPACE);

const hasMinimumWords = (name: string): boolean => splitWords(name).length >= MINIMUM_NAME_WORDS;

const hasOnlyValidWords = (name: string): boolean =>
  splitWords(name).every((word) => NAME_WORD_PATTERN.test(word));

const normalizeName = (name: string): string => splitWords(name).join(' ');

const removeMask = (phone: string): string => phone.replace(NON_DIGITS, '');

const hasAtLeastOneField = (data: object): boolean => Object.keys(data).length > 0;

const nomeSchema = z
  .string('O nome é obrigatório e deve ser um texto')
  .max(MAXIMUM_NAME_LENGTH, `O nome deve ter no máximo ${MAXIMUM_NAME_LENGTH} caracteres`)
  .refine(hasMinimumWords, 'O nome deve ter no mínimo duas palavras')
  .refine(hasOnlyValidWords, 'Cada palavra do nome deve ter pelo menos 3 letras')
  .transform(normalizeName);

const telefoneSchema = z
  .string('O telefone é obrigatório e deve ser um texto')
  .trim()
  .regex(PHONE_PATTERN, 'O telefone deve ter DDD e 8 ou 9 dígitos, como (11) 91234-5678')
  .transform(removeMask);

export const createContactSchema = z.object(
  { nome: nomeSchema, telefone: telefoneSchema },
  INVALID_BODY_MESSAGE,
);

export const updateContactSchema = createContactSchema
  .partial()
  .refine(hasAtLeastOneField, 'Informe ao menos um campo para atualizar: nome ou telefone');

export const contactIdSchema = z.object({
  id: z
    .string()
    .regex(POSITIVE_INTEGER_PATTERN, 'O id deve ser um número inteiro positivo')
    .transform(Number),
});
