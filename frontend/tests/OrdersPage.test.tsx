import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { OrdersPage } from '../src/pages/OrdersPage';
import type { Order } from '../src/types';

const makeOrder = (id: number, name: string): Order => ({
  id,
  customerId: 1,
  customerName: name,
  status: 'shipped',
  total: 42.5,
  itemCount: 2,
  createdAt: '2024-02-01T10:00:00.000Z',
});

function mockFetch(orders: Order[], totalPages = 3) {
  const fn = vi.fn().mockImplementation(async (url: string) => {
    const page = Number(new URL(url, 'http://x').searchParams.get('page') ?? 1);
    return {
      ok: true,
      json: async () => ({ data: orders, page, pageSize: 10, total: 25, totalPages }),
    };
  });
  vi.stubGlobal('fetch', fn);
  return fn;
}

afterEach(() => vi.unstubAllGlobals());

describe('OrdersPage', () => {
  it('loads orders from GET /orders and renders them', async () => {
    const fetchMock = mockFetch([makeOrder(1, 'Ava Smith')]);
    render(<OrdersPage />);
    expect(await screen.findByText('Ava Smith')).toBeInTheDocument();
    expect(fetchMock.mock.calls[0][0]).toContain('/orders?');
    expect(fetchMock.mock.calls.every(([u]) => !/\/orders\/\d/.test(u))).toBe(true);
  });

  it('requests the next page', async () => {
    const fetchMock = mockFetch([makeOrder(1, 'Ava Smith')]);
    render(<OrdersPage />);
    await screen.findByText('Ava Smith');
    await userEvent.click(screen.getByRole('button', { name: 'Next' }));
    await waitFor(() => expect(fetchMock.mock.calls.at(-1)![0]).toContain('page=2'));
  });

  it('sorts when a column header is clicked', async () => {
    const fetchMock = mockFetch([makeOrder(1, 'Ava Smith')]);
    render(<OrdersPage />);
    await screen.findByText('Ava Smith');
    await userEvent.click(screen.getByRole('button', { name: /Total/ }));
    await waitFor(() => expect(fetchMock.mock.calls.at(-1)![0]).toMatch(/sortBy=total&sortDir=asc/));
  });

  it('filters by status', async () => {
    const fetchMock = mockFetch([makeOrder(1, 'Ava Smith')]);
    render(<OrdersPage />);
    await screen.findByText('Ava Smith');
    await userEvent.selectOptions(screen.getByLabelText('Status'), 'delivered');
    await waitFor(() => expect(fetchMock.mock.calls.at(-1)![0]).toContain('status=delivered'));
  });

  const lastParams = (fetchMock: ReturnType<typeof mockFetch>) =>
    new URL(fetchMock.mock.calls.at(-1)![0], 'http://x').searchParams;

  it('applies the Last 7 days preset and hides custom inputs', async () => {
    const fetchMock = mockFetch([makeOrder(1, 'Ava Smith')]);
    render(<OrdersPage />);
    await screen.findByText('Ava Smith');
    expect(screen.queryByLabelText('From')).not.toBeInTheDocument();
    await userEvent.selectOptions(screen.getByLabelText('Date range'), 'Last 7 days');
    await waitFor(() => expect(lastParams(fetchMock).get('createdFrom')).toBeTruthy());
    const p = lastParams(fetchMock);
    const days = (new Date(p.get('createdTo')!).getTime() - new Date(p.get('createdFrom')!).getTime()) / 86_400_000;
    expect(days).toBeGreaterThan(7);
    expect(days).toBeLessThan(8);
    expect(screen.queryByLabelText('From')).not.toBeInTheDocument();
  });

  it('applies the Last 30 days preset', async () => {
    const fetchMock = mockFetch([makeOrder(1, 'Ava Smith')]);
    render(<OrdersPage />);
    await screen.findByText('Ava Smith');
    await userEvent.selectOptions(screen.getByLabelText('Date range'), 'Last 30 days');
    await waitFor(() => expect(lastParams(fetchMock).get('createdFrom')).toBeTruthy());
    const p = lastParams(fetchMock);
    const days = (new Date(p.get('createdTo')!).getTime() - new Date(p.get('createdFrom')!).getTime()) / 86_400_000;
    expect(days).toBeGreaterThan(30);
    expect(days).toBeLessThan(31);
  });

  it('applies a custom date range and shows a message when From is after To', async () => {
    const fetchMock = mockFetch([makeOrder(1, 'Ava Smith')]);
    render(<OrdersPage />);
    await screen.findByText('Ava Smith');
    await userEvent.selectOptions(screen.getByLabelText('Date range'), 'Custom range');
    await userEvent.type(screen.getByLabelText('From'), '2024-02-01');
    await userEvent.type(screen.getByLabelText('To'), '2024-02-10');
    await waitFor(() => expect(lastParams(fetchMock).get('createdTo')).toBeTruthy());
    const p = lastParams(fetchMock);
    expect(new Date(p.get('createdFrom')!).getTime()).toBeLessThan(new Date(p.get('createdTo')!).getTime());
    expect(p.get('page')).toBe('1');

    await userEvent.clear(screen.getByLabelText('To'));
    await userEvent.type(screen.getByLabelText('To'), '2024-01-01');
    expect(await screen.findByText(/"From" date must not be after "To" date/)).toBeInTheDocument();
    await waitFor(() => expect(lastParams(fetchMock).get('createdFrom')).toBeNull());
  });

  it('filters by min and max total and validates the range', async () => {
    const fetchMock = mockFetch([makeOrder(1, 'Ava Smith')]);
    render(<OrdersPage />);
    await screen.findByText('Ava Smith');
    await userEvent.type(screen.getByLabelText('Min total ($)'), '10');
    await userEvent.type(screen.getByLabelText('Max total ($)'), '50.5');
    await waitFor(() => expect(lastParams(fetchMock).get('maxTotal')).toBe('50.5'));
    expect(lastParams(fetchMock).get('minTotal')).toBe('10');

    await userEvent.clear(screen.getByLabelText('Max total ($)'));
    await userEvent.type(screen.getByLabelText('Max total ($)'), '5');
    expect(await screen.findByText(/Min total must not be greater than Max total/)).toBeInTheDocument();
    await waitFor(() => expect(lastParams(fetchMock).get('minTotal')).toBeNull());
  });

  it('combines filters and clears them all', async () => {
    const fetchMock = mockFetch([makeOrder(1, 'Ava Smith')]);
    render(<OrdersPage />);
    await screen.findByText('Ava Smith');
    expect(screen.queryByRole('button', { name: 'Clear filters' })).not.toBeInTheDocument();

    await userEvent.type(screen.getByLabelText('Search customer'), 'ava');
    await userEvent.selectOptions(screen.getByLabelText('Status'), 'delivered');
    await userEvent.selectOptions(screen.getByLabelText('Date range'), 'Last 7 days');
    await userEvent.type(screen.getByLabelText('Min total ($)'), '10');
    await waitFor(() => {
      const p = lastParams(fetchMock);
      expect(p.get('search')).toBe('ava');
      expect(p.get('status')).toBe('delivered');
      expect(p.get('createdFrom')).toBeTruthy();
      expect(p.get('minTotal')).toBe('10');
    });

    await userEvent.click(screen.getByRole('button', { name: 'Clear filters' }));
    await waitFor(() => {
      const p = lastParams(fetchMock);
      for (const k of ['search', 'status', 'createdFrom', 'createdTo', 'minTotal', 'maxTotal']) expect(p.get(k)).toBeNull();
      expect(p.get('page')).toBe('1');
    });
    expect(screen.getByLabelText('Date range')).toHaveValue('all');
    expect(screen.getByLabelText('Min total ($)')).toHaveValue(null);
    expect(screen.queryByRole('button', { name: 'Clear filters' })).not.toBeInTheDocument();
  });

  it('shows an empty state that reflects active filters', async () => {
    mockFetch([], 1);
    render(<OrdersPage />);
    expect(await screen.findByText('No orders yet.')).toBeInTheDocument();
    await userEvent.type(screen.getByLabelText('Min total ($)'), '999');
    expect(await screen.findByText('No orders match your filters.')).toBeInTheDocument();
  });
});
