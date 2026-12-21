import { OrdersTable } from '../components/OrdersTable';
import { Pagination } from '../components/Pagination';
import { isAmountRangeInvalid, isDateRangeInvalid, useOrders, type DatePreset } from '../hooks/useOrders';
import { ORDER_STATUSES, type OrderStatus } from '../types';

export function OrdersPage() {
  const {
    data,
    loading,
    error,
    params,
    ranges,
    filtersActive,
    setPage,
    setSearch,
    setStatus,
    setDatePreset,
    setFrom,
    setTo,
    setMinTotal,
    setMaxTotal,
    clearFilters,
    toggleSort,
  } = useOrders();
  const dateInvalid = isDateRangeInvalid(ranges);
  const amountInvalid = isAmountRangeInvalid(ranges);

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
        <label>
          Date range
          <select value={ranges.preset} onChange={(e) => setDatePreset(e.target.value as DatePreset)}>
            <option value="all">All time</option>
            <option value="7d">Last 7 days</option>
            <option value="30d">Last 30 days</option>
            <option value="custom">Custom range</option>
          </select>
        </label>
        {ranges.preset === 'custom' && (
          <>
            <label>
              From
              <input type="date" value={ranges.from} max={ranges.to || undefined} aria-invalid={dateInvalid} onChange={(e) => setFrom(e.target.value)} />
            </label>
            <label>
              To
              <input type="date" value={ranges.to} min={ranges.from || undefined} aria-invalid={dateInvalid} onChange={(e) => setTo(e.target.value)} />
            </label>
          </>
        )}
        <label>
          Min total ($)
          <input type="number" min="0" step="0.01" value={ranges.min} aria-invalid={amountInvalid} onChange={(e) => setMinTotal(e.target.value)} />
        </label>
        <label>
          Max total ($)
          <input type="number" min="0" step="0.01" value={ranges.max} aria-invalid={amountInvalid} onChange={(e) => setMaxTotal(e.target.value)} />
        </label>
        {filtersActive && (
          <button type="button" className="clear-filters" onClick={clearFilters}>
            Clear filters
          </button>
        )}
      </div>
      {dateInvalid && <p role="alert">"From" date must not be after "To" date.</p>}
      {amountInvalid && <p role="alert">Min total must not be greater than Max total.</p>}

      {error && <p role="alert">Failed to load orders: {error}</p>}
      {data && (
        <>
          <OrdersTable
            orders={data.data}
            filtered={filtersActive}
            sortBy={params.sortBy}
            sortDir={params.sortDir}
            onSort={toggleSort}
          />
          <Pagination page={data.page} totalPages={data.totalPages} total={data.total} onPageChange={setPage} />
        </>
      )}
      {loading && !data && <p>Loading orders…</p>}
    </section>
  );
}
