import { Contact, CreateContactData } from '../../src/modules/contacts/contact';
import { ContactRepository } from '../../src/modules/contacts/contact.repository';

export class InMemoryContactRepository implements ContactRepository {
  private contacts: Contact[] = [];
  private nextId = 1;

  async create(data: CreateContactData): Promise<Contact> {
    const contact = { id: this.nextId++, ...data };
    this.contacts.push(contact);

    return contact;
  }

  async findAll(): Promise<Contact[]> {
    return [...this.contacts];
  }

  async findById(id: number): Promise<Contact | null> {
    return this.contacts.find((contact) => contact.id === id) ?? null;
  }

  async update(contact: Contact): Promise<Contact> {
    this.contacts = this.contacts.map((current) => (current.id === contact.id ? contact : current));

    return contact;
  }

  async delete(id: number): Promise<void> {
    this.contacts = this.contacts.filter((contact) => contact.id !== id);
  }
}
