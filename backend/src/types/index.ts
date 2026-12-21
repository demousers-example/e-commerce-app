export type OrderStatus = 'pending' | 'processing' | 'shipped' | 'delivered' | 'cancelled';

export const ORDER_STATUSES: readonly OrderStatus[] = [
  'pending',
  'processing',
  'shipped',
  'delivered',
  'cancelled',
];

export interface Customer {
  id: number;
  name: string;
  email: string;
  country: string;
  createdAt: string;
}

export interface Order {
  id: number;
  customerId: number;
  customerName: string;
  status: OrderStatus;
  total: number;
  itemCount: number;
  createdAt: string;
}

export const ORDER_SORT_FIELDS = ['id', 'customerName', 'status', 'total', 'itemCount', 'createdAt'] as const;
export type OrderSortField = (typeof ORDER_SORT_FIELDS)[number];
export type SortDirection = 'asc' | 'desc';

export interface OrderQuery {
  page: number;
  pageSize: number;
  sortBy: OrderSortField;
  sortDir: SortDirection;
  status?: OrderStatus;
  search?: string;
  createdFrom?: string;
  createdTo?: string;
  minTotal?: number;
  maxTotal?: number;
}

export interface PagedResult<T> {
  data: T[];
  page: number;
  pageSize: number;
  total: number;
  totalPages: number;
}
