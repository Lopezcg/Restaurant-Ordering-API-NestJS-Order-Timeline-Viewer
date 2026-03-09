import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

export type IdempotencyKeyDocument = IdempotencyKey & Document;

@Schema({ timestamps: true })
export class IdempotencyKey {
  @Prop({ required: true, unique: true, index: true })
  key: string;

  @Prop({ required: true })
  orderId: string;

  @Prop({ type: Date, default: Date.now, expires: 86400 }) // 24 hours TTL
  createdAt: Date;
}

export const IdempotencyKeySchema = SchemaFactory.createForClass(IdempotencyKey);
