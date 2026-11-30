import type { Db } from './connection';
import { ORDER_STATUSES } from '../types';

const FIRST = ['Ava', 'Liam', 'Noah', 'Emma', 'Olivia', 'Mason', 'Sofia', 'Lucas', 'Mia', 'Ethan', 'Isla', 'Leo', 'Zoe', 'Owen', 'Ella'];
const LAST = ['Smith', 'Johnson', 'Garcia', 'Brown', 'Davis', 'Martinez', 'Lee', 'Walker'];
const COUNTRIES = ['US', 'CA', 'GB', 'DE', 'FR', 'AU', 'JP'];

/** Deterministic pseudo-random generator so seed data is stable between runs. */
function mulberry32(seed: number): () => number {
  let a = seed;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function seedDatabase(db: Db): void {
  const { count } = db.prepare('SELECT COUNT(*) AS count FROM customers').get() as { count: number };
  if (count > 0) return;

  const rand = mulberry32(42);
  const pick = <T>(items: readonly T[]): T => items[Math.floor(rand() * items.length)];
  const baseTime = Date.UTC(2024, 0, 1);
  const day = 86_400_000;

  const insertCustomer = db.prepare(
    'INSERT INTO customers (name, email, country, created_at) VALUES (?, ?, ?, ?)',
  );
  const insertOrder = db.prepare(
    'INSERT INTO orders (customer_id, status, total, item_count, created_at) VALUES (?, ?, ?, ?, ?)',
  );

  db.transaction(() => {
    const customerCount = 30;
    for (let i = 0; i < customerCount; i++) {
      const first = FIRST[i % FIRST.length];
      const last = LAST[i % LAST.length];
      insertCustomer.run(
        `${first} ${last}`,
        `${first}.${last}${i + 1}@example.com`.toLowerCase(),
        pick(COUNTRIES),
        new Date(baseTime - Math.floor(rand() * 300) * day).toISOString(),
      );
    }
    for (let i = 0; i < 150; i++) {
      insertOrder.run(
        1 + Math.floor(rand() * customerCount),
        pick(ORDER_STATUSES),
        Math.round((10 + rand() * 490) * 100) / 100,
        1 + Math.floor(rand() * 8),
        new Date(baseTime + Math.floor(rand() * 180) * day + Math.floor(rand() * day)).toISOString(),
      );
    }
  })();
}
