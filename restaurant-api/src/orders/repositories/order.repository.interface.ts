import { Order } from '../entities/order.entity';

export interface IOrderRepository {
  create(orderData: Partial<Order>): Promise<Order>;
  findAll(): Promise<Order[]>;
  findById(id: string): Promise<Order | null>;
  updateStatus(id: string, status: string): Promise<Order | null>;
}
