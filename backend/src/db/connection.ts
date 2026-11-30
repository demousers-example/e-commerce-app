import fs from 'node:fs';
import path from 'node:path';
import Database from 'better-sqlite3';
import { createSchema } from './schema';
import { seedDatabase } from './seed';

export type Db = Database.Database;

/** Opens a database (use ':memory:' for tests), creates the schema and seeds it when empty. */
export function openDatabase(dbPath: string): Db {
  if (dbPath !== ':memory:') {
    fs.mkdirSync(path.dirname(dbPath), { recursive: true });
  }
  const db = new Database(dbPath);
  db.pragma('foreign_keys = ON');
  createSchema(db);
  seedDatabase(db);
  return db;
}
