import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

@Schema({ _id: false })
export class ModifierOption {
  @Prop({ required: true })
  id: string;

  @Prop({ required: true })
  name: string;

  @Prop({ required: true })
  priceCents: number;
}

export const ModifierOptionSchema = SchemaFactory.createForClass(ModifierOption);

@Schema({ _id: false })
export class ModifierGroup {
  @Prop({ required: true })
  id: string;

  @Prop({ required: true })
  name: string;

  @Prop({ required: true })
  required: boolean;

  @Prop({ required: true })
  min: number;

  @Prop({ required: true })
  max: number;

  @Prop({ type: [ModifierOptionSchema], required: true })
  options: ModifierOption[];
}

export const ModifierGroupSchema = SchemaFactory.createForClass(ModifierGroup);

@Schema({ _id: false })
export class MenuItem {
  @Prop({ required: true })
  id: string;

  @Prop({ required: true })
  name: string;

  @Prop({ required: true })
  priceCents: number;

  @Prop({ type: [ModifierGroupSchema], required: true })
  modifierGroups: ModifierGroup[];
}

export const MenuItemSchema = SchemaFactory.createForClass(MenuItem);

@Schema()
export class Category extends Document {
  @Prop({ required: true, unique: true })
  id: string;

  @Prop({ required: true })
  name: string;

  @Prop({ type: [MenuItemSchema], required: true })
  items: MenuItem[];
}

export const CategorySchema = SchemaFactory.createForClass(Category);
