import { useCallback, useState } from 'react';
import { OrderDetailsPanel } from '../components/OrderDetailsPanel';
import { OrdersTable } from '../components/OrdersTable';
import { Pagination } from '../components/Pagination';
import { useOrders } from '../hooks/useOrders';
import { ORDER_STATUSES, type OrderStatus } from '../types';

export function OrdersPage() {
  const { data, loading, error, params, setPage, setSearch, setStatus, toggleSort } = useOrders();

  const [selectedId, setSelectedId] = useState<number>();
  const closePanel = useCallback(() => setSelectedId(undefined), []);

  return (
    <section>
      <h1>Orders</h1>
      <div className="filters">
        <label>
          Search customer
          <input type="search" value={params.search ?? ''} onChange={(e) => setSearch(e.target.value)} />
        </label>
        <label>
          Status
          <select value={params.status ?? ''} onChange={(e) => setStatus((e.target.value || undefined) as OrderStatus | undefined)}>
            <option value="">All</option>
            {ORDER_STATUSES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </label>
      </div>

      {error && <p role="alert">Failed to load orders: {error}</p>}
      <div className="orders-layout">
        {data && (
          <div className="orders-main">
            <OrdersTable
              orders={data.data}
              sortBy={params.sortBy}
              sortDir={params.sortDir}
              onSort={toggleSort}
              selectedId={selectedId}
              onSelect={setSelectedId}
            />
            <Pagination page={data.page} totalPages={data.totalPages} total={data.total} onPageChange={setPage} />
          </div>
        )}
        {selectedId !== undefined && <OrderDetailsPanel orderId={selectedId} onClose={closePanel} />}
      </div>
      {loading && !data && <p>Loading orders…</p>}
    </section>
  );
}
