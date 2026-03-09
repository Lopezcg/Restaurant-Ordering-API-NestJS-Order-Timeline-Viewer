import { Injectable } from '@nestjs/common';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { v4 as uuidv4 } from 'uuid';
import { EventType, EventSource, OrderEvent } from './event.types';

@Injectable()
export class EventBusService {
  constructor(private eventEmitter: EventEmitter2) {}

  emitEvent(
    type: EventType,
    orderId: string,
    userId: string,
    source: EventSource,
    payload: Record<string, any>,
    correlationId?: string,
  ): OrderEvent {
    const payloadSize = JSON.stringify(payload).length;
    if (payloadSize > 16 * 1024) {
      throw new Error(`Payload size ${payloadSize} bytes exceeds maximum 16KB`);
    }

    const event: OrderEvent = {
      eventId: uuidv4(),
      timestamp: new Date().toISOString(),
      orderId,
      userId,
      type,
      source,
      correlationId: correlationId || uuidv4(),
      payload,
    };

    this.eventEmitter.emit(type, event);
    return event;
  }
}
