import { Injectable, NotFoundException, Inject } from '@nestjs/common';
import type { IOrderRepository } from '../repositories/order.repository.interface';
import { EventBusService } from '../../events/event-bus.service';
import { EventType, EventSource } from '../../events/event.types';

@Injectable()
export class UpdateOrderStatusUseCase {
  private readonly orderRepository: IOrderRepository;
  
  constructor(
    @Inject('IOrderRepository') orderRepository: IOrderRepository,
    private readonly eventBus: EventBusService,
  ) {
    this.orderRepository = orderRepository;
  }

  async execute(id: string, status: string, userId: string = 'system', correlationId?: string) {
    const order = await this.orderRepository.updateStatus(id, status);
    
    if (!order) {
      throw new NotFoundException(`Order with ID ${id} not found`);
    }

    // Emit status change event
    this.eventBus.emitEvent(
      EventType.ORDER_STATUS_CHANGED,
      id,
      userId,
      EventSource.API,
      { newStatus: status },
      correlationId,
    );

    return order;
  }
}
