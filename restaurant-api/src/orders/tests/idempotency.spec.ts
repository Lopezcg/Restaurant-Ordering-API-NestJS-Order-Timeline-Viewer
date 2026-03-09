import { Test, TestingModule } from '@nestjs/testing';
import { OrdersService } from '../orders.service';
import { CreateOrderUseCase } from '../use-cases/create-order.use-case';
import { UpdateOrderStatusUseCase } from '../use-cases/update-order-status.use-case';
import { IdempotencyService } from '../../idempotency/idempotency.service';
import { MenuService } from '../../menu/menu.service';
import { EventBusService } from '../../events/event-bus.service';
import { getModelToken } from '@nestjs/mongoose';
import { Order } from '../entities/order.entity';

describe('Idempotent POST /orders', () => {
  let ordersService: OrdersService;
  let mockCreateOrderUseCase: any;
  let mockIdempotencyService: any;

  beforeEach(async () => {
    // Mock use cases
    mockCreateOrderUseCase = {
      execute: jest.fn().mockResolvedValue('order-123'),
    };

    const mockUpdateOrderStatusUseCase = {
      execute: jest.fn().mockResolvedValue(undefined),
    };

    // Mock idempotency service
    mockIdempotencyService = {
      getOrderId: jest.fn(),
      checkOrStore: jest.fn(),
    };

    const mockOrderModel = {};
    const mockMenuService = {};
    const mockEventBus = {};
    const mockOrderRepository = {};

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        OrdersService,
        {
          provide: CreateOrderUseCase,
          useValue: mockCreateOrderUseCase,
        },
        {
          provide: UpdateOrderStatusUseCase,
          useValue: mockUpdateOrderStatusUseCase,
        },
        {
          provide: IdempotencyService,
          useValue: mockIdempotencyService,
        },
        {
          provide: getModelToken(Order.name),
          useValue: mockOrderModel,
        },
        {
          provide: MenuService,
          useValue: mockMenuService,
        },
        {
          provide: EventBusService,
          useValue: mockEventBus,
        },
        {
          provide: 'IOrderRepository',
          useValue: mockOrderRepository,
        },
      ],
    }).compile();

    ordersService = module.get<OrdersService>(OrdersService);
  });

  it('should be defined', () => {
    expect(ordersService).toBeDefined();
  });

  it('should create order without idempotency key', async () => {
    const orderDto = {
      items: [
        {
          itemId: 'item-1',
          modifierGroups: [],
        },
      ],
    };

    const result = await ordersService.create(orderDto);

    expect(result).toHaveProperty('orderId');
    expect(result.orderId).toBe('order-123');
    expect(mockCreateOrderUseCase.execute).toHaveBeenCalledWith(orderDto);
    expect(mockIdempotencyService.getOrderId).not.toHaveBeenCalled();
  });

  it('should return same orderId for duplicate idempotency key', async () => {
    const orderDto = {
      items: [
        {
          itemId: 'item-1',
          modifierGroups: [],
        },
      ],
    };

    const idempotencyKey = 'test-key-12345';

    // First request - key doesn't exist
    mockIdempotencyService.getOrderId.mockResolvedValueOnce(null);
    mockIdempotencyService.checkOrStore.mockResolvedValueOnce(null);

    const result1 = await ordersService.create(orderDto, idempotencyKey);
    expect(result1.orderId).toBe('order-123');

    // Second request - key exists, returns existing orderId
    mockIdempotencyService.getOrderId.mockResolvedValueOnce('order-123');

    const result2 = await ordersService.create(orderDto, idempotencyKey);
    expect(result2.orderId).toBe('order-123');

    // Should not create a second order
    expect(mockCreateOrderUseCase.execute).toHaveBeenCalledTimes(1);
  });

  it('should create different orders for different idempotency keys', async () => {
    const orderDto = {
      items: [
        {
          itemId: 'item-1',
          modifierGroups: [],
        },
      ],
    };

    // First request with key A
    mockIdempotencyService.getOrderId.mockResolvedValueOnce(null);
    mockIdempotencyService.checkOrStore.mockResolvedValueOnce(null);
    mockCreateOrderUseCase.execute.mockResolvedValueOnce('order-123');

    const result1 = await ordersService.create(orderDto, 'key-A');
    expect(result1.orderId).toBe('order-123');

    // Second request with key B
    mockIdempotencyService.getOrderId.mockResolvedValueOnce(null);
    mockIdempotencyService.checkOrStore.mockResolvedValueOnce(null);
    mockCreateOrderUseCase.execute.mockResolvedValueOnce('order-456');

    const result2 = await ordersService.create(orderDto, 'key-B');
    expect(result2.orderId).toBe('order-456');

    // Should create two different orders
    expect(result1.orderId).not.toBe(result2.orderId);
    expect(mockCreateOrderUseCase.execute).toHaveBeenCalledTimes(2);
  });

  it('should handle race condition with duplicate key', async () => {
    const orderDto = {
      items: [
        {
          itemId: 'item-1',
          modifierGroups: [],
        },
      ],
    };

    const idempotencyKey = 'race-key';

    // Simulate race condition: getOrderId returns null, but checkOrStore returns existing orderId
    mockIdempotencyService.getOrderId.mockResolvedValueOnce(null);
    mockIdempotencyService.checkOrStore.mockResolvedValueOnce('order-999'); // Race: another request created it

    const result = await ordersService.create(orderDto, idempotencyKey);

    // Should still work correctly
    expect(result.orderId).toBe('order-123');
    expect(mockCreateOrderUseCase.execute).toHaveBeenCalled();
  });

  it('should call checkOrStore with correct parameters', async () => {
    const orderDto = {
      items: [
        {
          itemId: 'item-1',
          modifierGroups: [],
        },
      ],
    };

    const idempotencyKey = 'store-test-key';

    mockIdempotencyService.getOrderId.mockResolvedValueOnce(null);
    mockIdempotencyService.checkOrStore.mockResolvedValueOnce(null);

    await ordersService.create(orderDto, idempotencyKey);

    expect(mockIdempotencyService.checkOrStore).toHaveBeenCalledWith(
      idempotencyKey,
      'order-123',
    );
  });
});
