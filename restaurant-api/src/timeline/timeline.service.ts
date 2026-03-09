import { Injectable, Logger } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { OnEvent } from '@nestjs/event-emitter';
import type { OrderEvent } from '../events/event.types';
import { EventType } from '../events/event.types';
import { TimelineEvent } from './entities/timeline-event.entity';
import { safeStringify } from '../common/pii-mask.util';

@Injectable()
export class TimelineService {
  private readonly logger = new Logger(TimelineService.name);

  constructor(
    @InjectModel(TimelineEvent.name) private timelineEventModel: Model<TimelineEvent>,
  ) {}

  @OnEvent(EventType.CART_ITEM_ADDED)
  @OnEvent(EventType.CART_ITEM_UPDATED)
  @OnEvent(EventType.CART_ITEM_REMOVED)
  @OnEvent(EventType.PRICING_CALCULATED)
  @OnEvent(EventType.ORDER_PLACED)
  @OnEvent(EventType.ORDER_STATUS_CHANGED)
  @OnEvent(EventType.VALIDATION_FAILED)
  async handleOrderEvent(event: OrderEvent) {
    try {
      // Attempt to insert event (append-only, immutable)
      // If eventId already exists, it will be silently ignored (deduplication)
      await this.timelineEventModel.create({
        eventId: event.eventId,
        orderId: event.orderId,
        userId: event.userId,
        type: event.type,
        source: event.source,
        timestamp: event.timestamp,
        correlationId: event.correlationId,
        payload: event.payload,
      });
      this.logger.debug(`Event ${event.eventId} appended to timeline for order ${event.orderId}`);
    } catch (error: any) {
      // Ignore duplicate key errors (deduplication)
      if (error.code === 11000) {
        this.logger.debug(`Duplicate event ${event.eventId} ignored for order ${event.orderId}`);
      } else {
        // Use PII masking for error logs
        this.logger.error(`Failed to append event ${event.eventId}: ${safeStringify(error)}`);
        throw error;
      }
    }
  }

  async getOrderTimeline(
    orderId: string,
    page: number = 1,
    pageSize: number = 50,
  ): Promise<{ events: TimelineEvent[]; total: number; page: number; pageSize: number }> {
    // Validate and cap pageSize
    const validPageSize = Math.min(Math.max(1, pageSize), 50);
    const validPage = Math.max(1, page);
    const skip = (validPage - 1) * validPageSize;

    // Get events sorted by timestamp (ascending - chronological order)
    const events = await this.timelineEventModel
      .find({ orderId })
      .sort({ timestamp: 1 })
      .skip(skip)
      .limit(validPageSize)
      .exec();

    const total = await this.timelineEventModel.countDocuments({ orderId });

    return {
      events,
      total,
      page: validPage,
      pageSize: validPageSize,
    };
  }

  async getAllTimelines(): Promise<Record<string, TimelineEvent[]>> {
    const allEvents = await this.timelineEventModel.find().sort({ timestamp: 1 }).exec();
    
    const timelines: Record<string, TimelineEvent[]> = {};
    for (const event of allEvents) {
      if (!timelines[event.orderId]) {
        timelines[event.orderId] = [];
      }
      timelines[event.orderId].push(event);
    }
    
    return timelines;
  }
}
