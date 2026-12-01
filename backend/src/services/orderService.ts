import { HttpError } from '../middleware/errors';
import type { OrderRepository } from '../repositories/orderRepository';
import {
  ORDER_SORT_FIELDS,
  ORDER_STATUSES,
  type Order,
  type OrderDetails,
  type OrderQuery,
  type OrderSortField,
  type OrderStatus,
  type PagedResult,
} from '../types';

const DEFAULT_PAGE_SIZE = 10;
const MAX_PAGE_SIZE = 100;

export type RawOrderQuery = Record<string, unknown>;

export class OrderService {
  constructor(private readonly orders: OrderRepository) {}

  /** Validates raw query-string values and returns a normalized query. */
  parseQuery(raw: RawOrderQuery): OrderQuery {
    const page = this.positiveInt(raw.page, 'page', 1);
    const pageSize = this.positiveInt(raw.pageSize, 'pageSize', DEFAULT_PAGE_SIZE);
    if (pageSize > MAX_PAGE_SIZE) throw new HttpError(400, `pageSize must be <= ${MAX_PAGE_SIZE}`);

    const sortBy = raw.sortBy ?? 'createdAt';
    if (typeof sortBy !== 'string' || !ORDER_SORT_FIELDS.includes(sortBy as OrderSortField)) {
      throw new HttpError(400, `sortBy must be one of: ${ORDER_SORT_FIELDS.join(', ')}`);
    }
    const sortDir = raw.sortDir ?? 'desc';
    if (sortDir !== 'asc' && sortDir !== 'desc') throw new HttpError(400, 'sortDir must be asc or desc');

    let status: OrderStatus | undefined;
    if (raw.status !== undefined && raw.status !== '') {
      if (typeof raw.status !== 'string' || !ORDER_STATUSES.includes(raw.status as OrderStatus)) {
        throw new HttpError(400, `status must be one of: ${ORDER_STATUSES.join(', ')}`);
      }
      status = raw.status as OrderStatus;
    }
    const search = typeof raw.search === 'string' && raw.search.trim() ? raw.search.trim() : undefined;

    return { page, pageSize, sortBy: sortBy as OrderSortField, sortDir, status, search };
  }

  list(raw: RawOrderQuery): PagedResult<Order> {
    const query = this.parseQuery(raw);
    const { rows, total } = this.orders.findPage(query);
    return {
      data: rows,
      page: query.page,
      pageSize: query.pageSize,
      total,
      totalPages: Math.max(1, Math.ceil(total / query.pageSize)),
    };
  }

  getById(rawId: string): OrderDetails {
    const id = Number(rawId);
    if (!Number.isInteger(id) || id < 1) throw new HttpError(400, 'Order id must be a positive integer');
    const order = this.orders.findById(id);
    if (!order) throw new HttpError(404, `Order ${id} not found`);
    return order;
  }

  private positiveInt(value: unknown, name: string, fallback: number): number {
    if (value === undefined || value === '') return fallback;
    const n = Number(value);
    if (!Number.isInteger(n) || n < 1) throw new HttpError(400, `${name} must be a positive integer`);
    return n;
  }
}
