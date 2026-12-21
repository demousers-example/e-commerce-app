import type { Db } from '../db/connection';
import type { Order, OrderQuery, OrderSortField } from '../types';

// Whitelist: sort fields are interpolated into SQL, so never accept raw input.
const SORT_COLUMNS: Record<OrderSortField, string> = {
  id: 'o.id',
  customerName: 'c.name',
  status: 'o.status',
  total: 'o.total',
  itemCount: 'o.item_count',
  createdAt: 'o.created_at',
};

const SELECT = `
  SELECT o.id, o.customer_id AS customerId, c.name AS customerName, o.status,
         o.total, o.item_count AS itemCount, o.created_at AS createdAt
  FROM orders o JOIN customers c ON c.id = o.customer_id`;

export class OrderRepository {
  constructor(private readonly db: Db) {}

  findPage(query: OrderQuery): { rows: Order[]; total: number } {
    const where: string[] = [];
    const params: Array<string | number> = [];
    if (query.status) {
      where.push('o.status = ?');
      params.push(query.status);
    }
    if (query.search) {
      where.push("(c.name LIKE ? ESCAPE '\\' OR CAST(o.id AS TEXT) = ?)");
      params.push(`%${query.search.replace(/[\\%_]/g, '\\$&')}%`, query.search);
    }
    if (query.createdFrom) {
      where.push('o.created_at >= ?');
      params.push(query.createdFrom);
    }
    if (query.createdTo) {
      where.push('o.created_at <= ?');
      params.push(query.createdTo);
    }
    if (query.minTotal !== undefined) {
      where.push('o.total >= ?');
      params.push(query.minTotal);
    }
    if (query.maxTotal !== undefined) {
      where.push('o.total <= ?');
      params.push(query.maxTotal);
    }
    const whereSql = where.length ? ` WHERE ${where.join(' AND ')}` : '';
    const dir = query.sortDir === 'desc' ? 'DESC' : 'ASC';

    const { total } = this.db
      .prepare(`SELECT COUNT(*) AS total FROM orders o JOIN customers c ON c.id = o.customer_id${whereSql}`)
      .get(...params) as { total: number };

    const rows = this.db
      .prepare(`${SELECT}${whereSql} ORDER BY ${SORT_COLUMNS[query.sortBy]} ${dir}, o.id ASC LIMIT ? OFFSET ?`)
      .all(...params, query.pageSize, (query.page - 1) * query.pageSize) as Order[];

    return { rows, total };
  }

  findById(id: number): Order | undefined {
    return this.db.prepare(`${SELECT} WHERE o.id = ?`).get(id) as Order | undefined;
  }
}
