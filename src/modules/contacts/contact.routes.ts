import { Router } from 'express';
import { ContactController } from './contact.controller';
import { ContactRepository } from './contact.repository';
import { ContactService } from './contact.service';

export const createContactRouter = (repository: ContactRepository): Router => {
  const controller = new ContactController(new ContactService(repository));
  const router = Router();

  router.post('/', controller.create);
  router.get('/', controller.list);
  router.patch('/:id', controller.update);
  router.delete('/:id', controller.remove);

  return router;
};
