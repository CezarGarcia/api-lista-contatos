import { Contact, CreateContactData } from './contact';

export interface ContactRepository {
  create(data: CreateContactData): Promise<Contact>;
  findAll(): Promise<Contact[]>;
  findById(id: number): Promise<Contact | null>;
  update(contact: Contact): Promise<Contact>;
  delete(id: number): Promise<void>;
}
