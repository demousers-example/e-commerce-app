import { useState } from 'react';
import { fetchOrders } from '../api/ordersApi';
import type { OrderListParams, OrderSortField } from '../types';
import { useAsync } from './useAsync';

const INITIAL: OrderListParams = { page: 1, pageSize: 10, sortBy: 'createdAt', sortDir: 'desc' };

export function useOrders() {
  const [params, setParams] = useState<OrderListParams>(INITIAL);
  const state = useAsync(() => fetchOrders(params), [params]);

  return {
    ...state,
    params,
    setPage: (page: number) => setParams((p) => ({ ...p, page })),
    setStatus: (status: OrderListParams['status']) => setParams((p) => ({ ...p, status, page: 1 })),
    setSearch: (search: string) => setParams((p) => ({ ...p, search: search || undefined, page: 1 })),
    toggleSort: (field: OrderSortField) =>
      setParams((p) => ({
        ...p,
        sortBy: field,
        sortDir: p.sortBy === field && p.sortDir === 'asc' ? 'desc' : 'asc',
        page: 1,
      })),
  };
}
