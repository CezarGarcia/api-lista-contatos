import express, { Express } from 'express';
import { ContactRepository } from './modules/contacts/contact.repository';
import { createContactRouter } from './modules/contacts/contact.routes';
import { errorHandler } from './shared/middlewares/error-handler';
import { routeNotFound } from './shared/middlewares/route-not-found';

export interface AppDependencies {
  contactRepository: ContactRepository;
}

export const createApp = ({ contactRepository }: AppDependencies): Express => {
  const app = express();

  app.use(express.json());
  app.use('/contatos', createContactRouter(contactRepository));
  app.use(routeNotFound);
  app.use(errorHandler);

  return app;
};
