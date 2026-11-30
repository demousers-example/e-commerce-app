import { Router } from 'express';
import type { CustomerController } from '../controllers/customerController';
import type { OrderController } from '../controllers/orderController';

export function createRouter(orders: OrderController, customers: CustomerController): Router {
  const router = Router();
  router.get('/orders', orders.list);
  router.get('/orders/:id', orders.getById);
  router.get('/customers', customers.list);
  return router;
}
