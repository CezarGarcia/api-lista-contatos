import { Pool, ResultSetHeader, RowDataPacket } from 'mysql2/promise';
import { Contact, CreateContactData } from './contact';
import { ContactRepository } from './contact.repository';

type ContactRow = Contact & RowDataPacket;

export class MysqlContactRepository implements ContactRepository {
  constructor(private readonly pool: Pool) {}

  async create({ nome, telefone }: CreateContactData): Promise<Contact> {
    const [result] = await this.pool.execute<ResultSetHeader>(
      'INSERT INTO contatos (nome, telefone) VALUES (?, ?)',
      [nome, telefone],
    );

    return { id: result.insertId, nome, telefone };
  }

  async findAll(): Promise<Contact[]> {
    const [rows] = await this.pool.execute<ContactRow[]>(
      'SELECT id, nome, telefone FROM contatos ORDER BY id',
    );

    return rows;
  }

  async findById(id: number): Promise<Contact | null> {
    const [rows] = await this.pool.execute<ContactRow[]>(
      'SELECT id, nome, telefone FROM contatos WHERE id = ?',
      [id],
    );

    return rows[0] ?? null;
  }

  async update(contact: Contact): Promise<Contact> {
    await this.pool.execute('UPDATE contatos SET nome = ?, telefone = ? WHERE id = ?', [
      contact.nome,
      contact.telefone,
      contact.id,
    ]);

    return contact;
  }

  async delete(id: number): Promise<void> {
    await this.pool.execute('DELETE FROM contatos WHERE id = ?', [id]);
  }
}
