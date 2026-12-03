import { readFile } from 'node:fs/promises';
import path from 'node:path';
import mysql from 'mysql2/promise';
import { databaseConfig, databaseServerConfig } from '../config/database';

const SCHEMA_FILE = path.resolve(__dirname, 'schema.sql');

const setupDatabase = async (): Promise<void> => {
  const { database } = databaseConfig;
  const schema = await readFile(SCHEMA_FILE, 'utf8');
  const connection = await mysql.createConnection(databaseServerConfig);

  try {
    await connection.query('CREATE DATABASE IF NOT EXISTS ??', [database]);
    await connection.changeUser({ database });
    await connection.query(schema);
    console.log(`Banco de dados "${database}" pronto para uso.`);
  } finally {
    await connection.end();
  }
};

setupDatabase();
