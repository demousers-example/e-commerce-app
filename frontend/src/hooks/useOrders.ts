import { useState } from 'react';
import { fetchOrders } from '../api/ordersApi';
import type { OrderListParams, OrderSortField } from '../types';
import { useAsync } from './useAsync';

const INITIAL: OrderListParams = { page: 1, pageSize: 10, sortBy: 'createdAt', sortDir: 'desc' };

export type DatePreset = 'all' | '7d' | '30d' | 'custom';

export interface RangeInputs {
  preset: DatePreset;
  from: string;
  to: string;
  min: string;
  max: string;
}

const EMPTY_RANGES: RangeInputs = { preset: 'all', from: '', to: '', min: '', max: '' };

export const isDateRangeInvalid = (r: RangeInputs) => r.preset === 'custom' && !!r.from && !!r.to && r.from > r.to;
export const isAmountRangeInvalid = (r: RangeInputs) => r.min !== '' && r.max !== '' && Number(r.min) > Number(r.max);

function dateBounds(r: RangeInputs): Pick<OrderListParams, 'createdFrom' | 'createdTo'> {
  if (r.preset === '7d' || r.preset === '30d') {
    const start = new Date();
    start.setHours(0, 0, 0, 0);
    start.setDate(start.getDate() - (r.preset === '7d' ? 7 : 30));
    return { createdFrom: start.toISOString(), createdTo: new Date().toISOString() };
  }
  if (r.preset === 'custom' && !isDateRangeInvalid(r)) {
    return {
      createdFrom: r.from ? new Date(`${r.from}T00:00:00`).toISOString() : undefined,
      createdTo: r.to ? new Date(`${r.to}T23:59:59.999`).toISOString() : undefined,
    };
  }
  return {};
}

function amountBounds(r: RangeInputs): Pick<OrderListParams, 'minTotal' | 'maxTotal'> {
  if (isAmountRangeInvalid(r)) return {};
  return {
    minTotal: r.min !== '' ? Number(r.min) : undefined,
    maxTotal: r.max !== '' ? Number(r.max) : undefined,
  };
}

export function useOrders() {
  const [params, setParams] = useState<OrderListParams>(INITIAL);
  const [ranges, setRanges] = useState<RangeInputs>(EMPTY_RANGES);
  const state = useAsync(() => fetchOrders(params), [params]);

  const updateRanges = (patch: Partial<RangeInputs>) => {
    const next = { ...ranges, ...patch };
    setRanges(next);
    setParams((p) => ({
      ...p,
      createdFrom: undefined,
      createdTo: undefined,
      minTotal: undefined,
      maxTotal: undefined,
      ...dateBounds(next),
      ...amountBounds(next),
      page: 1,
    }));
  };

  const filtersActive =
    !!params.search || !!params.status || ranges.preset !== 'all' || ranges.min !== '' || ranges.max !== '';

  return {
    ...state,
    params,
    ranges,
    filtersActive,
    setPage: (page: number) => setParams((p) => ({ ...p, page })),
    setStatus: (status: OrderListParams['status']) => setParams((p) => ({ ...p, status, page: 1 })),
    setSearch: (search: string) => setParams((p) => ({ ...p, search: search || undefined, page: 1 })),
    setDatePreset: (preset: DatePreset) => updateRanges({ preset, from: '', to: '' }),
    setFrom: (from: string) => updateRanges({ from }),
    setTo: (to: string) => updateRanges({ to }),
    setMinTotal: (min: string) => updateRanges({ min }),
    setMaxTotal: (max: string) => updateRanges({ max }),
    clearFilters: () => {
      setRanges(EMPTY_RANGES);
      setParams((p) => ({ ...INITIAL, sortBy: p.sortBy, sortDir: p.sortDir }));
    },
    toggleSort: (field: OrderSortField) =>
      setParams((p) => ({
        ...p,
        sortBy: field,
        sortDir: p.sortBy === field && p.sortDir === 'asc' ? 'desc' : 'asc',
        page: 1,
      })),
  };
}
