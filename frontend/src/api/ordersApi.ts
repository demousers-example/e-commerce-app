import type { Order, OrderDetails, OrderListParams, PagedResponse } from '../types';
import { getJson } from './httpClient';

export function fetchOrders(params: OrderListParams): Promise<PagedResponse<Order>> {
  return getJson<PagedResponse<Order>>('/orders', { ...params });
}

export function fetchOrderById(id: number): Promise<OrderDetails> {
  return getJson<OrderDetails>(`/orders/${id}`);
}
