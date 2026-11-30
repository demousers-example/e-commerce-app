import type { Order, OrderListParams, PagedResponse } from '../types';
import { getJson } from './httpClient';

export function fetchOrders(params: OrderListParams): Promise<PagedResponse<Order>> {
  return getJson<PagedResponse<Order>>('/orders', { ...params });
}
