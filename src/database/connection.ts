import mysql, { Pool } from 'mysql2/promise';
import { databaseConfig } from '../config/database';

export const createConnectionPool = (): Pool => mysql.createPool(databaseConfig);
