import { beforeEach, describe, expect, it } from 'vitest';
import { ContactService } from '../../src/modules/contacts/contact.service';
import { NotFoundError } from '../../src/shared/errors/not-found-error';
import { InMemoryContactRepository } from '../support/in-memory-contact.repository';

const maria = { nome: 'Maria Silva', telefone: '11912345678' };
const joao = { nome: 'João Souza', telefone: '1132345678' };
const UNKNOWN_ID = 999;

describe('ContactService', () => {
  let service: ContactService;

  beforeEach(() => {
    service = new ContactService(new InMemoryContactRepository());
  });

  it('creates a contact with a generated id', async () => {
    const contact = await service.create(maria);

    expect(contact).toEqual({ id: 1, ...maria });
  });

  it('lists every created contact', async () => {
    await service.create(maria);
    await service.create(joao);

    const contacts = await service.list();

    expect(contacts).toEqual([
      { id: 1, ...maria },
      { id: 2, ...joao },
    ]);
  });

  it('updates only the informed fields', async () => {
    const { id } = await service.create(maria);

    const contact = await service.update(id, { telefone: joao.telefone });

    expect(contact).toEqual({ id, nome: maria.nome, telefone: joao.telefone });
    expect(await service.list()).toEqual([contact]);
  });

  it('fails to update a contact that does not exist', async () => {
    await expect(service.update(UNKNOWN_ID, joao)).rejects.toThrow(NotFoundError);
  });

  it('removes a contact', async () => {
    const { id } = await service.create(maria);

    await service.remove(id);

    expect(await service.list()).toEqual([]);
  });

  it('fails to remove a contact that does not exist', async () => {
    await expect(service.remove(UNKNOWN_ID)).rejects.toThrow(NotFoundError);
  });
});
