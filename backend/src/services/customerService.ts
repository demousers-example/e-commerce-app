import type { CustomerRepository } from '../repositories/customerRepository';
import type { Customer } from '../types';

export class CustomerService {
  constructor(private readonly customers: CustomerRepository) {}

  list(): Customer[] {
    return this.customers.findAll();
  }
}
