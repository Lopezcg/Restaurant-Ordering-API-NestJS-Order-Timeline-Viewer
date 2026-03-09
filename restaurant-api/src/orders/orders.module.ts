import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { OrdersService } from './orders.service';
import { OrdersController } from './orders.controller';
import { Order, OrderSchema } from './entities/order.entity';
import { MenuModule } from '../menu/menu.module';
import { EventsModule } from '../events/events.module';
import { TimelineModule } from '../timeline/timeline.module';
import { IdempotencyModule } from '../idempotency/idempotency.module';
import { MongoOrderRepository } from './repositories/mongo-order.repository';
import { CreateOrderUseCase } from './use-cases/create-order.use-case';
import { UpdateOrderStatusUseCase } from './use-cases/update-order-status.use-case';

@Module({
  imports: [
    MongooseModule.forFeature([{ name: Order.name, schema: OrderSchema }]),
    MenuModule,
    EventsModule,
    TimelineModule,
    IdempotencyModule,
  ],
  controllers: [OrdersController],
  providers: [
    OrdersService,
    {
      provide: 'IOrderRepository',
      useClass: MongoOrderRepository,
    },
    CreateOrderUseCase,
    UpdateOrderStatusUseCase,
  ],
  exports: [OrdersService],
})
export class OrdersModule {}
