import { Injectable, Inject, BadRequestException } from '@nestjs/common';
import type { IOrderRepository } from '../repositories/order.repository.interface';
import { CreateOrderDto } from '../dto/create-order.dto';
import { MenuService } from '../../menu/menu.service';
import { OrderItem, OrderedModifierGroup, OrderedModifier } from '../entities/order.entity';
import { EventBusService } from '../../events/event-bus.service';
import { EventType, EventSource } from '../../events/event.types';
import { v4 as uuidv4 } from 'uuid';

@Injectable()
export class CreateOrderUseCase {
  constructor(
    @Inject('IOrderRepository') private readonly orderRepository: IOrderRepository,
    private readonly menuService: MenuService,
    private readonly eventBus: EventBusService,
  ) {}

  async execute(createOrderDto: CreateOrderDto): Promise<string> {
    const orderId = uuidv4();
    const categories = await this.menuService.getMenu();
    const menu = categories.flatMap((cat) => cat.items);
    
    const items: OrderItem[] = createOrderDto.items.map((item) => {
      const menuItem = menu.find((m) => m.id === item.itemId);
      if (!menuItem) {
        throw new BadRequestException(`Menu item ${item.itemId} not found`);
      }

      // Validate required modifier groups
      for (const menuModGroup of menuItem.modifierGroups) {
        if (menuModGroup.required) {
          const customerGroup = item.modifierGroups.find((g) => g.groupId === menuModGroup.id);
          if (!customerGroup) {
            throw new BadRequestException(`Required modifier group ${menuModGroup.name} is missing`);
          }
        }
      }

      const modifierGroups: OrderedModifierGroup[] = item.modifierGroups.map(
        (mg) => {
          const menuModGroup = menuItem.modifierGroups.find(
            (g) => g.id === mg.groupId,
          );
          if (!menuModGroup) {
            throw new BadRequestException(`Modifier group ${mg.groupId} not found`);
          }

          // Validate min/max selections
          const selectionCount = mg.selectedOptions.length;
          if (selectionCount < menuModGroup.min) {
            throw new BadRequestException(
              `Modifier group ${menuModGroup.name} requires minimum ${menuModGroup.min} selections, but ${selectionCount} were provided`,
            );
          }
          if (selectionCount > menuModGroup.max) {
            throw new BadRequestException(
              `Modifier group ${menuModGroup.name} allows maximum ${menuModGroup.max} selections, but ${selectionCount} were provided`,
            );
          }

          const selectedOptions: OrderedModifier[] = mg.selectedOptions.map(
            (opt) => {
              const menuOption = menuModGroup.options.find(
                (o) => o.id === opt.optionId,
              );
              if (!menuOption) {
                throw new BadRequestException(`Modifier option ${opt.optionId} not found`);
              }

              return {
                optionId: menuOption.id,
                name: menuOption.name,
                priceCents: menuOption.priceCents,
              };
            },
          );

          return {
            groupId: menuModGroup.id,
            name: menuModGroup.name,
            selectedOptions,
          };
        },
      );

      return {
        itemId: menuItem.id,
        name: menuItem.name,
        priceCents: menuItem.priceCents,
        modifierGroups,
      };
    });

    const subtotalCents = items.reduce((sum, item) => {
      const itemTotal =
        item.priceCents +
        item.modifierGroups.reduce(
          (modSum, mg) =>
            modSum +
            mg.selectedOptions.reduce((optSum, opt) => optSum + opt.priceCents, 0),
          0,
        );
      return sum + itemTotal;
    }, 0);

    const taxCents = Math.round(subtotalCents * 0.0875);
    const totalCents = subtotalCents + taxCents;

    const orderData = {
      id: orderId,
      items,
      status: 'pending' as any,
      subtotalCents,
      taxCents,
      totalCents,
    };

    await this.orderRepository.create(orderData);
    
    // Emit order created event
    this.eventBus.emitEvent(
      EventType.ORDER_PLACED,
      orderId,
      'system',
      EventSource.API,
      {
        items: orderData.items,
        subtotalCents,
        taxCents,
        totalCents,
      },
    );
    
    return orderId;
  }
}
