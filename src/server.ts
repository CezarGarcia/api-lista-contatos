import { createApp } from './app';
import { env } from './config/env';
import { createConnectionPool } from './database/connection';
import { MysqlContactRepository } from './modules/contacts/mysql-contact.repository';

const pool = createConnectionPool();
const app = createApp({ contactRepository: new MysqlContactRepository(pool) });

const server = app.listen(env.PORT, () => {
  console.log(`Servidor rodando em http://localhost:${env.PORT}`);
});

const shutdown = (): void => {
  server.close(() => pool.end());
};

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
