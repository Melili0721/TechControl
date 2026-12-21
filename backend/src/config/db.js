import mysql from 'mysql2/promise';

if (!process.env.DB_NAME) {
  throw new Error('Falta DB_NAME en el entorno.');
}

const useSsl = process.env.DB_SSL === 'true';

export const pool = mysql.createPool({
  host: process.env.DB_HOST || 'mysql',
  port: Number(process.env.DB_PORT || 3306),
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  waitForConnections: true,
  connectionLimit: 10,
  decimalNumbers: true,
  allowPublicKeyRetrieval: !useSsl,
  ssl: useSsl ? { minVersion: 'TLSv1.2', rejectUnauthorized: true } : undefined,
});