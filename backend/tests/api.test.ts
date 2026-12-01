import request from 'supertest';
import { beforeAll, describe, expect, it } from 'vitest';
import { createApp } from '../src/app';
import { openDatabase } from '../src/db/connection';

let app: ReturnType<typeof createApp>;

beforeAll(() => {
  app = createApp(openDatabase(':memory:'));
});

describe('GET /orders', () => {
  it('returns the first page with defaults', async () => {
    const res = await request(app).get('/orders');
    expect(res.status).toBe(200);
    expect(res.body.data).toHaveLength(10);
    expect(res.body).toMatchObject({ page: 1, pageSize: 10, total: 150, totalPages: 15 });
  });

  it('pages results', async () => {
    const res = await request(app).get('/orders?page=2&pageSize=5&sortBy=id&sortDir=asc');
    expect(res.body.data.map((o: { id: number }) => o.id)).toEqual([6, 7, 8, 9, 10]);
  });

  it('sorts by total descending', async () => {
    const res = await request(app).get('/orders?sortBy=total&sortDir=desc&pageSize=20');
    const totals = res.body.data.map((o: { total: number }) => o.total);
    expect(totals).toEqual([...totals].sort((a, b) => b - a));
  });

  it('filters by status', async () => {
    const res = await request(app).get('/orders?status=shipped&pageSize=100');
    expect(res.body.total).toBeGreaterThan(0);
    expect(res.body.data.every((o: { status: string }) => o.status === 'shipped')).toBe(true);
  });

  it('filters by customer name search', async () => {
    const res = await request(app).get('/orders?search=ava&pageSize=100');
    expect(res.body.total).toBeGreaterThan(0);
    expect(res.body.data.every((o: { customerName: string }) => /ava/i.test(o.customerName))).toBe(true);
  });

  it.each(['sortBy=password', 'sortDir=up', 'status=bogus', 'page=0', 'pageSize=1000'])(
    'rejects invalid query %s',
    async (qs) => {
      const res = await request(app).get(`/orders?${qs}`);
      expect(res.status).toBe(400);
    },
  );
});

describe('GET /orders/:id', () => {
  it('returns an order', async () => {
    const res = await request(app).get('/orders/1');
    expect(res.status).toBe(200);
    expect(res.body.id).toBe(1);
    expect(res.body.customerName).toBeTypeOf('string');
    expect(res.body.customerEmail).toContain('@');
  });

  it('does not add customerEmail to the list', async () => {
    const res = await request(app).get('/orders');
    expect(res.body.data[0]).not.toHaveProperty('customerEmail');
  });

  it('returns 404 for unknown order', async () => {
    expect((await request(app).get('/orders/99999')).status).toBe(404);
  });

  it('returns 400 for invalid id', async () => {
    expect((await request(app).get('/orders/abc')).status).toBe(400);
  });
});

describe('GET /customers', () => {
  it('returns all customers', async () => {
    const res = await request(app).get('/customers');
    expect(res.status).toBe(200);
    expect(res.body.data).toHaveLength(30);
    expect(res.body.data[0]).toHaveProperty('email');
  });
});
