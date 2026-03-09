import { IsArray, ValidateNested, IsString, IsNotEmpty } from 'class-validator';
import { Type } from 'class-transformer';

export class CreateOrderModifierDto {
  @IsString()
  @IsNotEmpty()
  optionId: string;
}

export class CreateOrderModifierGroupDto {
  @IsString()
  @IsNotEmpty()
  groupId: string;

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CreateOrderModifierDto)
  selectedOptions: CreateOrderModifierDto[];
}

export class CreateOrderItemDto {
  @IsString()
  @IsNotEmpty()
  itemId: string;

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CreateOrderModifierGroupDto)
  modifierGroups: CreateOrderModifierGroupDto[];
}

export class CreateOrderDto {
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CreateOrderItemDto)
  items: CreateOrderItemDto[];
}
