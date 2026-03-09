import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Order } from '../entities/order.entity';
import { IOrderRepository } from './order.repository.interface';

@Injectable()
export class MongoOrderRepository implements IOrderRepository {
  constructor(
    @InjectModel(Order.name) private orderModel: Model<Order>,
  ) {}

  async create(order: Order): Promise<Order> {
    const createdOrder = new this.orderModel(order);
    return createdOrder.save();
  }

  async findById(orderId: string): Promise<Order | null> {
    return this.orderModel.findOne({ id: orderId }).exec();
  }

  async findAll(): Promise<Order[]> {
    return this.orderModel.find().exec();
  }

  async update(orderId: string, updates: Partial<Order>): Promise<Order | null> {
    return this.orderModel
      .findOneAndUpdate({ id: orderId }, updates, { new: true })
      .exec();
  }

  async updateStatus(id: string, status: string): Promise<Order | null> {
    return this.orderModel
      .findOneAndUpdate({ id }, { status }, { new: true })
      .exec();
  }
}
