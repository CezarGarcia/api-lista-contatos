import { describe, expect, it } from 'vitest';
import {
  contactIdSchema,
  createContactSchema,
  updateContactSchema,
} from '../../src/modules/contacts/contact.schemas';

const validContact = { nome: 'Maria Silva', telefone: '11912345678' };

const messagesOf = (result: { error?: { issues: { message: string }[] } }): string[] =>
  result.error?.issues.map((issue) => issue.message) ?? [];

describe('createContactSchema', () => {
  describe('nome', () => {
    it.each(['Maria Silva', 'José Antônio Conceição', 'Ana Beatriz Souza Lima'])(
      'accepts "%s"',
      (nome) => {
        const result = createContactSchema.safeParse({ ...validContact, nome });

        expect(result.success).toBe(true);
      },
    );

    it('removes extra spaces around and between words', () => {
      const result = createContactSchema.parse({ ...validContact, nome: '  Maria    Silva  ' });

      expect(result.nome).toBe('Maria Silva');
    });

    it('rejects a name with a single word', () => {
      const result = createContactSchema.safeParse({ ...validContact, nome: 'Maria' });

      expect(messagesOf(result)).toEqual(['O nome deve ter no mínimo duas palavras']);
    });

    it.each(['Maria da Silva', 'Jo Silva', 'Maria Li'])(
      'rejects "%s" because of a word with less than 3 letters',
      (nome) => {
        const result = createContactSchema.safeParse({ ...validContact, nome });

        expect(messagesOf(result)).toEqual(['Cada palavra do nome deve ter pelo menos 3 letras']);
      },
    );

    it.each(['Maria Silva2', 'Maria 123456', 'Maria S.A.'])(
      'rejects "%s" because of a word with characters other than letters',
      (nome) => {
        const result = createContactSchema.safeParse({ ...validContact, nome });

        expect(messagesOf(result)).toEqual(['Cada palavra do nome deve ter pelo menos 3 letras']);
      },
    );

    it('rejects a name longer than 100 characters', () => {
      const nome = `Maria ${'a'.repeat(100)}`;

      const result = createContactSchema.safeParse({ ...validContact, nome });

      expect(messagesOf(result)).toEqual(['O nome deve ter no máximo 100 caracteres']);
    });

    it('rejects a missing name', () => {
      const result = createContactSchema.safeParse({ telefone: validContact.telefone });

      expect(messagesOf(result)).toEqual(['O nome é obrigatório e deve ser um texto']);
    });
  });

  describe('telefone', () => {
    it.each([
      ['11912345678', '11912345678'],
      ['1132345678', '1132345678'],
      ['(11) 91234-5678', '11912345678'],
      ['(11) 3234-5678', '1132345678'],
      ['11 91234-5678', '11912345678'],
    ])('accepts "%s" and stores it as "%s"', (telefone, expected) => {
      const result = createContactSchema.parse({ ...validContact, telefone });

      expect(result.telefone).toBe(expected);
    });

    it.each(['912345678', '119123456789', 'telefone', '(11) 9123-45'])(
      'rejects "%s"',
      (telefone) => {
        const result = createContactSchema.safeParse({ ...validContact, telefone });

        expect(messagesOf(result)).toEqual([
          'O telefone deve ter DDD e 8 ou 9 dígitos, como (11) 91234-5678',
        ]);
      },
    );

    it('rejects a phone that is not a string', () => {
      const result = createContactSchema.safeParse({ ...validContact, telefone: 11912345678 });

      expect(messagesOf(result)).toEqual(['O telefone é obrigatório e deve ser um texto']);
    });
  });

  it('rejects a body that is not an object', () => {
    const result = createContactSchema.safeParse(undefined);

    expect(messagesOf(result)).toEqual(['O corpo da requisição deve ser um objeto JSON']);
  });
});

describe('updateContactSchema', () => {
  it('accepts only the name', () => {
    const result = updateContactSchema.parse({ nome: 'Maria Souza' });

    expect(result).toEqual({ nome: 'Maria Souza' });
  });

  it('accepts only the phone', () => {
    const result = updateContactSchema.parse({ telefone: '(11) 91234-5678' });

    expect(result).toEqual({ telefone: '11912345678' });
  });

  it('applies the same rules used on creation', () => {
    const result = updateContactSchema.safeParse({ nome: 'Maria' });

    expect(messagesOf(result)).toEqual(['O nome deve ter no mínimo duas palavras']);
  });

  it('rejects a body without any known field', () => {
    const result = updateContactSchema.safeParse({ email: 'maria@email.com' });

    expect(messagesOf(result)).toEqual([
      'Informe ao menos um campo para atualizar: nome ou telefone',
    ]);
  });
});

describe('contactIdSchema', () => {
  it('converts the id to a number', () => {
    const result = contactIdSchema.parse({ id: '42' });

    expect(result.id).toBe(42);
  });

  it.each(['0', '-1', '1.5', 'abc'])('rejects "%s"', (id) => {
    const result = contactIdSchema.safeParse({ id });

    expect(messagesOf(result)).toEqual(['O id deve ser um número inteiro positivo']);
  });
});
