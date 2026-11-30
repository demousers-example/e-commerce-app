import type { Customer } from '../types';
import { getJson } from './httpClient';

export async function fetchCustomers(): Promise<Customer[]> {
  const body = await getJson<{ data: Customer[] }>('/customers');
  return body.data;
}
