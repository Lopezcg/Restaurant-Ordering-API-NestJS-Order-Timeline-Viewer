import { Injectable, NotFoundException, ConflictException, Inject } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { CreateOrderDto } from './dto/create-order.dto';
import { UpdateOrderDto } from './dto/update-order.dto';
import { Order, OrderStatus, OrderItem, OrderedModifierGroup, OrderedModifier } from './entities/order.entity';
import { MenuService } from '../menu/menu.service';
import { MenuItem } from '../menu/menu.types';
import { v4 as uuidv4 } from 'uuid';
import { EventBusService } from '../events/event-bus.service';
import { EventType, EventSource } from '../events/event.types';
import type { IOrderRepository } from './repositories/order.repository.interface';
import { CreateOrderUseCase } from './use-cases/create-order.use-case';
import { UpdateOrderStatusUseCase } from './use-cases/update-order-status.use-case';
import { IdempotencyService } from '../idempotency/idempotency.service';

@Injectable()
export class OrdersService {
  constructor(
    @InjectModel(Order.name) private orderModel: Model<Order>,
    private readonly menuService: MenuService,
    private readonly eventBus: EventBusService,
    @Inject('IOrderRepository') private readonly orderRepository: IOrderRepository,
    private readonly createOrderUseCase: CreateOrderUseCase,
    private readonly updateOrderStatusUseCase: UpdateOrderStatusUseCase,
    private readonly idempotencyService: IdempotencyService,
  ) {}

  async create(createOrderDto: CreateOrderDto, idempotencyKey?: string): Promise<{ orderId: string }> {
    if (idempotencyKey) {
      // Check if this key was already used
      const existingOrderId = await this.idempotencyService.getOrderId(idempotencyKey);
      if (existingOrderId) {
        return { orderId: existingOrderId };
      }
    }

    const orderId = await this.createOrderUseCase.execute(createOrderDto);

    if (idempotencyKey) {
      // Store the key-orderId mapping (handles race conditions internally)
      await this.idempotencyService.checkOrStore(idempotencyKey, orderId);
    }

    // Start async processing to update order statuses
    const correlationId = uuidv4();
    this.processOrderAsync(orderId, 'system', correlationId).catch(err => {
      console.error(`Error processing order ${orderId}:`, err);
    });

    return { orderId };
  }

  async findAll() {
    return await this.orderRepository.findAll();
  }

  async findOne(id: string): Promise<Order> {
    const order = await this.orderRepository.findById(id);
    if (!order) {
      throw new NotFoundException(`Order with id ${id} not found`);
    }
    return order;
  }

  update(id: number, updateOrderDto: UpdateOrderDto) {
    return `This action updates a #${id} order`;
  }

  remove(id: number) {
    return `This action removes a #${id} order`;
  }

  private async processOrderAsync(orderId: string, userId: string, correlationId: string) {
    // Simulate async processing with delays
    await this.delay(1000);
    
    // Update status to CONFIRMED
    await this.updateOrderStatus(orderId, OrderStatus.CONFIRMED, userId, correlationId);
    await this.delay(2000);
    
    // Update status to PREPARING
    await this.updateOrderStatus(orderId, OrderStatus.PREPARING, userId, correlationId);
    await this.delay(3000);
    
    // Update status to READY
    await this.updateOrderStatus(orderId, OrderStatus.READY, userId, correlationId);
  }

  async updateOrderStatus(
    orderId: string,
    status: OrderStatus,
    userId: string,
    correlationId?: string,
  ): Promise<void> {
    await this.updateOrderStatusUseCase.execute(orderId, status, userId, correlationId);
  }

  private delay(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }
}
