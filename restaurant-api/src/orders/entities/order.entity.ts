import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

export enum OrderStatus {
  PENDING = 'pending',
  CONFIRMED = 'confirmed',
  PREPARING = 'preparing',
  READY = 'ready',
  COMPLETED = 'completed',
  CANCELLED = 'cancelled',
}

@Schema({ _id: false })
export class OrderedModifier {
  @Prop({ required: true })
  optionId: string;

  @Prop({ required: true })
  name: string;

  @Prop({ required: true })
  priceCents: number;
}

export const OrderedModifierSchema = SchemaFactory.createForClass(OrderedModifier);

@Schema({ _id: false })
export class OrderedModifierGroup {
  @Prop({ required: true })
  groupId: string;

  @Prop({ required: true })
  name: string;

  @Prop({ type: [OrderedModifierSchema], required: true })
  selectedOptions: OrderedModifier[];
}

export const OrderedModifierGroupSchema = SchemaFactory.createForClass(OrderedModifierGroup);

@Schema({ _id: false })
export class OrderItem {
  @Prop({ required: true })
  itemId: string;

  @Prop({ required: true })
  name: string;

  @Prop({ required: true })
  priceCents: number;

  @Prop({ type: [OrderedModifierGroupSchema], required: true })
  modifierGroups: OrderedModifierGroup[];
}

export const OrderItemSchema = SchemaFactory.createForClass(OrderItem);

@Schema({ timestamps: true })
export class Order extends Document {
  @Prop({ required: true, unique: true })
  id: string;

  @Prop({ type: [OrderItemSchema], required: true })
  items: OrderItem[];

  @Prop({ required: true, enum: OrderStatus })
  status: OrderStatus;

  @Prop({ required: true })
  subtotalCents: number;

  @Prop({ required: true })
  taxCents: number;

  @Prop({ required: true })
  totalCents: number;
}

export const OrderSchema = SchemaFactory.createForClass(Order);
