import cors from 'cors';
import express, { type Express } from 'express';
import { CustomerController } from './controllers/customerController';
import { OrderController } from './controllers/orderController';
import type { Db } from './db/connection';
import { errorHandler, notFoundHandler } from './middleware/errors';
import { CustomerRepository } from './repositories/customerRepository';
import { OrderRepository } from './repositories/orderRepository';
import { createRouter } from './routes';
import { CustomerService } from './services/customerService';
import { OrderService } from './services/orderService';

/** Composition root: wires repositories -> services -> controllers -> routes. */
export function createApp(db: Db): Express {
  const orderController = new OrderController(new OrderService(new OrderRepository(db)));
  const customerController = new CustomerController(new CustomerService(new CustomerRepository(db)));

  const app = express();
  app.use(cors());
  app.use(express.json());
  app.use(createRouter(orderController, customerController));
  app.use(notFoundHandler);
  app.use(errorHandler);
  return app;
}
