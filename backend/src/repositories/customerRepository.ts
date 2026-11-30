import type { Db } from '../db/connection';
import type { Customer } from '../types';

export class CustomerRepository {
  constructor(private readonly db: Db) {}

  findAll(): Customer[] {
    return this.db
      .prepare('SELECT id, name, email, country, created_at AS createdAt FROM customers ORDER BY name ASC')
      .all() as Customer[];
  }
}
