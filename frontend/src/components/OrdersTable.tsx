import type { Order, OrderListParams, OrderSortField } from '../types';
import { formatCurrency, formatDate } from '../utils/format';

interface Column {
  field: OrderSortField;
  label: string;
}

const COLUMNS: Column[] = [
  { field: 'id', label: 'Order #' },
  { field: 'customerName', label: 'Customer' },
  { field: 'status', label: 'Status' },
  { field: 'itemCount', label: 'Items' },
  { field: 'total', label: 'Total' },
  { field: 'createdAt', label: 'Created' },
];

interface OrdersTableProps {
  orders: Order[];
  sortBy: OrderListParams['sortBy'];
  sortDir: OrderListParams['sortDir'];
  onSort: (field: OrderSortField) => void;
  selectedId?: number;
  onSelect?: (id: number) => void;
}

export function OrdersTable({ orders, sortBy, sortDir, onSort, selectedId, onSelect }: OrdersTableProps) {
  return (
    <table className="grid">
      <thead>
        <tr>
          {COLUMNS.map(({ field, label }) => (
            <th key={field} aria-sort={sortBy === field ? (sortDir === 'asc' ? 'ascending' : 'descending') : 'none'}>
              <button className="sort" onClick={() => onSort(field)}>
                {label}
                {sortBy === field ? (sortDir === 'asc' ? ' ▲' : ' ▼') : ''}
              </button>
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {orders.length === 0 ? (
          <tr>
            <td colSpan={COLUMNS.length}>No orders match your filters.</td>
          </tr>
        ) : (
          orders.map((order) => (
            <tr
              key={order.id}
              tabIndex={0}
              className={order.id === selectedId ? 'selected' : undefined}
              aria-selected={order.id === selectedId}
              onClick={() => onSelect?.(order.id)}
              onKeyDown={(e) => {
                if (e.target === e.currentTarget && (e.key === 'Enter' || e.key === ' ')) {
                  e.preventDefault();
                  onSelect?.(order.id);
                }
              }}
            >
              <td>#{order.id}</td>
              <td>{order.customerName}</td>
              <td>
                <span className={`badge badge-${order.status}`}>{order.status}</span>
              </td>
              <td>{order.itemCount}</td>
              <td>{formatCurrency(order.total)}</td>
              <td>{formatDate(order.createdAt)}</td>
            </tr>
          ))
        )}
      </tbody>
    </table>
  );
}
