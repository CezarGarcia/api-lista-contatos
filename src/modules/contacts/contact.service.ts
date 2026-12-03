import { NotFoundError } from '../../shared/errors/not-found-error';
import { Contact, CreateContactData, UpdateContactData } from './contact';
import { ContactRepository } from './contact.repository';

export class ContactService {
  constructor(private readonly repository: ContactRepository) {}

  create(data: CreateContactData): Promise<Contact> {
    return this.repository.create(data);
  }

  list(): Promise<Contact[]> {
    return this.repository.findAll();
  }

  async update(id: number, data: UpdateContactData): Promise<Contact> {
    const contact = await this.findExisting(id);

    return this.repository.update({ ...contact, ...data });
  }

  async remove(id: number): Promise<void> {
    await this.findExisting(id);
    await this.repository.delete(id);
  }

  private async findExisting(id: number): Promise<Contact> {
    const contact = await this.repository.findById(id);

    if (!contact) {
      throw new NotFoundError('Contato não encontrado');
    }

    return contact;
  }
}
