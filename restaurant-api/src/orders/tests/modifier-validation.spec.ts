import { Test, TestingModule } from '@nestjs/testing';
import { CreateOrderUseCase } from '../use-cases/create-order.use-case';
import { MenuService } from '../../menu/menu.service';
import { EventBusService } from '../../events/event-bus.service';
import { BadRequestException } from '@nestjs/common';

describe('Modifier Max Validation', () => {
  let useCase: CreateOrderUseCase;
  let mockOrderRepository: any;
  let mockMenuService: any;
  let mockEventBus: any;

  beforeEach(async () => {
    mockOrderRepository = {
      create: jest.fn().mockResolvedValue(undefined),
    };

    mockMenuService = {
      getMenu: jest.fn(),
    };

    mockEventBus = {
      emitEvent: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        CreateOrderUseCase,
        {
          provide: 'IOrderRepository',
          useValue: mockOrderRepository,
        },
        {
          provide: MenuService,
          useValue: mockMenuService,
        },
        {
          provide: EventBusService,
          useValue: mockEventBus,
        },
      ],
    }).compile();

    useCase = module.get<CreateOrderUseCase>(CreateOrderUseCase);
  });

  it('should be defined', () => {
    expect(useCase).toBeDefined();
  });

  it('should reject when exceeding max modifiers in a group', async () => {
    mockMenuService.getMenu.mockResolvedValue([
      {
        id: 'cat-1',
        name: 'Bowls',
        items: [
          {
            id: 'item-1',
            name: 'Build Your Own Bowl',
            priceCents: 1299,
            modifierGroups: [
              {
                id: 'mg-toppings',
                name: 'Toppings',
                required: false,
                min: 0,
                max: 2,
                options: [
                  { id: 'opt-lettuce', name: 'Lettuce', priceCents: 0 },
                  { id: 'opt-tomato', name: 'Tomato', priceCents: 0 },
                  { id: 'opt-onion', name: 'Red Onion', priceCents: 0 },
                ],
              },
            ],
          },
        ],
      },
    ]);

    const orderDto = {
      items: [
        {
          itemId: 'item-1',
          quantity: 1,
          modifierGroups: [
            {
              groupId: 'mg-toppings',
              selectedOptions: [
                { optionId: 'opt-lettuce' },
                { optionId: 'opt-tomato' },
                { optionId: 'opt-onion' },
              ],
            },
          ],
        },
      ],
    };

    await expect(useCase.execute(orderDto)).rejects.toThrow(BadRequestException);
    await expect(useCase.execute(orderDto)).rejects.toThrow(
      'Modifier group Toppings allows maximum 2 selections, but 3 were provided',
    );
  });

  it('should accept valid number of modifiers within max limit', async () => {
    mockMenuService.getMenu.mockResolvedValue([
      {
        id: 'cat-1',
        name: 'Bowls',
        items: [
          {
            id: 'item-1',
            name: 'Build Your Own Bowl',
            priceCents: 1299,
            modifierGroups: [
              {
                id: 'mg-toppings',
                name: 'Toppings',
                required: false,
                min: 0,
                max: 3,
                options: [
                  { id: 'opt-lettuce', name: 'Lettuce', priceCents: 0 },
                  { id: 'opt-tomato', name: 'Tomato', priceCents: 0 },
                  { id: 'opt-onion', name: 'Red Onion', priceCents: 0 },
                ],
              },
            ],
          },
        ],
      },
    ]);

    const orderDto = {
      items: [
        {
          itemId: 'item-1',
          quantity: 1,
          modifierGroups: [
            {
              groupId: 'mg-toppings',
              selectedOptions: [
                { optionId: 'opt-lettuce' },
                { optionId: 'opt-tomato' },
              ],
            },
          ],
        },
      ],
    };

    await expect(useCase.execute(orderDto)).resolves.toBeDefined();
  });

  it('should reject when required modifier group is missing', async () => {
    mockMenuService.getMenu.mockResolvedValue([
      {
        id: 'cat-1',
        name: 'Bowls',
        items: [
          {
            id: 'item-1',
            name: 'Build Your Own Bowl',
            priceCents: 1299,
            modifierGroups: [
              {
                id: 'mg-protein',
                name: 'Protein',
                required: true,
                min: 1,
                max: 1,
                options: [
                  { id: 'opt-chicken', name: 'Grilled Chicken', priceCents: 0 },
                  { id: 'opt-steak', name: 'Steak', priceCents: 200 },
                ],
              },
            ],
          },
        ],
      },
    ]);

    const orderDto = {
      items: [
        {
          itemId: 'item-1',
          quantity: 1,
          modifierGroups: [],
        },
      ],
    };

    await expect(useCase.execute(orderDto)).rejects.toThrow(BadRequestException);
    await expect(useCase.execute(orderDto)).rejects.toThrow(
      'Required modifier group Protein is missing',
    );
  });

  it('should reject when min modifiers not met', async () => {
    mockMenuService.getMenu.mockResolvedValue([
      {
        id: 'cat-1',
        name: 'Bowls',
        items: [
          {
            id: 'item-1',
            name: 'Build Your Own Bowl',
            priceCents: 1299,
            modifierGroups: [
              {
                id: 'mg-protein',
                name: 'Protein',
                required: true,
                min: 1,
                max: 1,
                options: [
                  { id: 'opt-chicken', name: 'Grilled Chicken', priceCents: 0 },
                ],
              },
            ],
          },
        ],
      },
    ]);

    const orderDto = {
      items: [
        {
          itemId: 'item-1',
          quantity: 1,
          modifierGroups: [
            {
              groupId: 'mg-protein',
              selectedOptions: [],
            },
          ],
        },
      ],
    };

    await expect(useCase.execute(orderDto)).rejects.toThrow(BadRequestException);
    await expect(useCase.execute(orderDto)).rejects.toThrow(
      'Modifier group Protein requires minimum 1 selections, but 0 were provided',
    );
  });
});
