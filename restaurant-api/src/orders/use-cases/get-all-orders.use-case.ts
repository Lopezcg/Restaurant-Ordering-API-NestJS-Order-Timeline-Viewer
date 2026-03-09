import { Injectable } from '@nestjs/common';
import type { IOrderRepository } from '../repositories/order.repository.interface';

@Injectable()
export class GetAllOrdersUseCase {
  constructor(private readonly orderRepository: IOrderRepository) {}

  async execute() {
    return this.orderRepository.findAll();
  }
}
