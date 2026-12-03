import { Request, Response } from 'express';
import { HttpStatus } from '../../shared/http/http-status';
import { validate } from '../../shared/validation/validate';
import { contactIdSchema, createContactSchema, updateContactSchema } from './contact.schemas';
import { ContactService } from './contact.service';

export class ContactController {
  constructor(private readonly service: ContactService) {}

  create = async (request: Request, response: Response): Promise<void> => {
    const data = validate(createContactSchema, request.body);
    const contact = await this.service.create(data);

    response.status(HttpStatus.CREATED).json(contact);
  };

  list = async (_request: Request, response: Response): Promise<void> => {
    const contacts = await this.service.list();

    response.status(HttpStatus.OK).json(contacts);
  };

  update = async (request: Request, response: Response): Promise<void> => {
    const { id } = validate(contactIdSchema, request.params);
    const data = validate(updateContactSchema, request.body);
    const contact = await this.service.update(id, data);

    response.status(HttpStatus.OK).json(contact);
  };

  remove = async (request: Request, response: Response): Promise<void> => {
    const { id } = validate(contactIdSchema, request.params);
    await this.service.remove(id);

    response.status(HttpStatus.NO_CONTENT).send();
  };
}
