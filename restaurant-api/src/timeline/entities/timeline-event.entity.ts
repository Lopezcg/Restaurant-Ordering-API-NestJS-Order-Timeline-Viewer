import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';
import { EventType, EventSource } from '../../events/event.types';

@Schema({ timestamps: false })
export class TimelineEvent extends Document {
  @Prop({ required: true, unique: true, index: true })
  eventId: string;

  @Prop({ required: true, index: true })
  orderId: string;

  @Prop({ required: true })
  userId: string;

  @Prop({ required: true, type: String, enum: Object.values(EventType) })
  type: EventType;

  @Prop({ required: true, type: String, enum: Object.values(EventSource) })
  source: EventSource;

  @Prop({ required: true, index: true })
  timestamp: string;

  @Prop({ required: true })
  correlationId: string;

  @Prop({ type: Object, required: true })
  payload: Record<string, any>;
}

export const TimelineEventSchema = SchemaFactory.createForClass(TimelineEvent);

// Create compound index for efficient querying
TimelineEventSchema.index({ orderId: 1, timestamp: 1 });
