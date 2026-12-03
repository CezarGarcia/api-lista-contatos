import { Express } from 'express';
import request from 'supertest';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createApp } from '../../src/app';
import { InMemoryContactRepository } from '../support/in-memory-contact.repository';

const maria = { nome: 'Maria Silva', telefone: '11912345678' };
const UNKNOWN_ID = 999;

describe('/contatos', () => {
  let contactRepository: InMemoryContactRepository;
  let app: Express;

  beforeEach(() => {
    contactRepository = new InMemoryContactRepository();
    app = createApp({ contactRepository });
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  describe('POST /contatos', () => {
    it('returns 201 with the created contact', async () => {
      const response = await request(app).post('/contatos').send(maria);

      expect(response.status).toBe(201);
      expect(response.body).toEqual({ id: 1, ...maria });
    });

    it('stores the phone without mask', async () => {
      const response = await request(app)
        .post('/contatos')
        .send({ ...maria, telefone: '(11) 91234-5678' });

      expect(response.body.telefone).toBe('11912345678');
    });

    it('returns 400 describing every invalid field', async () => {
      const response = await request(app)
        .post('/contatos')
        .send({ nome: 'Maria', telefone: '123' });

      expect(response.status).toBe(400);
      expect(response.body).toEqual({
        mensagem: 'Dados inválidos',
        erros: [
          { campo: 'nome', mensagem: 'O nome deve ter no mínimo duas palavras' },
          {
            campo: 'telefone',
            mensagem: 'O telefone deve ter DDD e 8 ou 9 dígitos, como (11) 91234-5678',
          },
        ],
      });
    });

    it('returns 400 when the body is missing', async () => {
      const response = await request(app).post('/contatos');

      expect(response.status).toBe(400);
      expect(response.body.erros).toEqual([
        { campo: 'corpo', mensagem: 'O corpo da requisição deve ser um objeto JSON' },
      ]);
    });

    it('returns 400 when the body is not a valid JSON', async () => {
      const response = await request(app)
        .post('/contatos')
        .set('Content-Type', 'application/json')
        .send('{ "nome": ');

      expect(response.status).toBe(400);
      expect(response.body.mensagem).toBe('O corpo da requisição não é um JSON válido');
    });
  });

  describe('GET /contatos', () => {
    it('returns 200 with an empty list when there are no contacts', async () => {
      const response = await request(app).get('/contatos');

      expect(response.status).toBe(200);
      expect(response.body).toEqual([]);
    });

    it('returns 200 with every contact', async () => {
      const contact = await contactRepository.create(maria);

      const response = await request(app).get('/contatos');

      expect(response.status).toBe(200);
      expect(response.body).toEqual([contact]);
    });
  });

  describe('PATCH /contatos/:id', () => {
    it('returns 200 with the updated contact', async () => {
      const { id } = await contactRepository.create(maria);

      const response = await request(app).patch(`/contatos/${id}`).send({ nome: 'Maria Souza' });

      expect(response.status).toBe(200);
      expect(response.body).toEqual({ id, nome: 'Maria Souza', telefone: maria.telefone });
    });

    it('returns 400 when the data is invalid', async () => {
      const { id } = await contactRepository.create(maria);

      const response = await request(app).patch(`/contatos/${id}`).send({ nome: 'Maria da Silva' });

      expect(response.status).toBe(400);
      expect(response.body.erros).toEqual([
        { campo: 'nome', mensagem: 'Cada palavra do nome deve ter pelo menos 3 letras' },
      ]);
    });

    it('returns 400 when no field is informed', async () => {
      const { id } = await contactRepository.create(maria);

      const response = await request(app).patch(`/contatos/${id}`).send({});

      expect(response.status).toBe(400);
    });

    it('returns 400 when the id is invalid', async () => {
      const response = await request(app).patch('/contatos/abc').send(maria);

      expect(response.status).toBe(400);
      expect(response.body.erros).toEqual([
        { campo: 'id', mensagem: 'O id deve ser um número inteiro positivo' },
      ]);
    });

    it('returns 404 when the contact does not exist', async () => {
      const response = await request(app).patch(`/contatos/${UNKNOWN_ID}`).send(maria);

      expect(response.status).toBe(404);
      expect(response.body).toEqual({ mensagem: 'Contato não encontrado' });
    });
  });

  describe('DELETE /contatos/:id', () => {
    it('returns 204 without body and removes the contact', async () => {
      const { id } = await contactRepository.create(maria);

      const response = await request(app).delete(`/contatos/${id}`);

      expect(response.status).toBe(204);
      expect(response.body).toEqual({});
      expect(await contactRepository.findAll()).toEqual([]);
    });

    it('returns 400 when the id is invalid', async () => {
      const response = await request(app).delete('/contatos/0');

      expect(response.status).toBe(400);
    });

    it('returns 404 when the contact does not exist', async () => {
      const response = await request(app).delete(`/contatos/${UNKNOWN_ID}`);

      expect(response.status).toBe(404);
      expect(response.body).toEqual({ mensagem: 'Contato não encontrado' });
    });
  });

  describe('error handling', () => {
    it('returns 404 for an unknown route', async () => {
      const response = await request(app).get('/desconhecida');

      expect(response.status).toBe(404);
      expect(response.body).toEqual({ mensagem: 'Rota não encontrada: GET /desconhecida' });
    });

    it('returns 500 without exposing details of an unexpected failure', async () => {
      vi.spyOn(console, 'error').mockImplementation(() => undefined);
      vi.spyOn(contactRepository, 'findAll').mockRejectedValue(new Error('connection lost'));

      const response = await request(app).get('/contatos');

      expect(response.status).toBe(500);
      expect(response.body).toEqual({ mensagem: 'Erro interno do servidor' });
    });
  });
});
