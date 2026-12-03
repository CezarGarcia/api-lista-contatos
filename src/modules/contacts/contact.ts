export interface Contact {
  id: number;
  nome: string;
  telefone: string;
}

export type CreateContactData = Omit<Contact, 'id'>;

export type UpdateContactData = Partial<CreateContactData>;
