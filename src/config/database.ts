import { env } from './env';

export const databaseServerConfig = {
  host: env.DB_HOST,
  port: env.DB_PORT,
  user: env.DB_USER,
  password: env.DB_PASSWORD,
  allowPublicKeyRetrieval: true,
};

export const databaseConfig = {
  ...databaseServerConfig,
  database: env.DB_NAME,
};
