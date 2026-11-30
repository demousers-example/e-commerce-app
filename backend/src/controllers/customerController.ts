import type { NextFunction, Request, Response } from 'express';
import type { CustomerService } from '../services/customerService';

export class CustomerController {
  constructor(private readonly service: CustomerService) {}

  list = (_req: Request, res: Response, next: NextFunction): void => {
    try {
      res.json({ data: this.service.list() });
    } catch (err) {
      next(err);
    }
  };
}
