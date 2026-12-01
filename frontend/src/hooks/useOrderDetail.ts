import { useState } from 'react';
import { fetchOrder } from '../api/ordersApi';
import { useAsync } from './useAsync';

export function useOrderDetail(id: number) {
  const [attempt, setAttempt] = useState(0);
  const state = useAsync(() => fetchOrder(id), [id, attempt]);
  return { ...state, retry: () => setAttempt((n) => n + 1) };
}
