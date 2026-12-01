import type { Order, OrderDetail, OrderListParams, PagedResponse } from '../types';
import { getJson } from './httpClient';

export function fetchOrders(params: OrderListParams): Promise<PagedResponse<Order>> {
  return getJson<PagedResponse<Order>>('/orders', { ...params });
}

export function fetchOrder(id: number): Promise<OrderDetail> {
  return getJson<OrderDetail>(`/orders/${id}`);
}
