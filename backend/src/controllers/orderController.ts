import type { NextFunction, Request, Response } from 'express';
import type { OrderService } from '../services/orderService';

export class OrderController {
  constructor(private readonly service: OrderService) {}

  list = (req: Request, res: Response, next: NextFunction): void => {
    try {
      res.json(this.service.list(req.query));
    } catch (err) {
      next(err);
    }
  };

  getById = (req: Request, res: Response, next: NextFunction): void => {
    try {
      res.json(this.service.getById(req.params.id));
    } catch (err) {
      next(err);
    }
  };
}
