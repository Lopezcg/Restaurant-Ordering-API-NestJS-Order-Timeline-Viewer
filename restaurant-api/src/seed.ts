import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { Model } from 'mongoose';
import { getModelToken } from '@nestjs/mongoose';
import { Category } from './menu/entities/menu.entity';

async function seedDatabase() {
  console.log('🌱 Starting database seed...');
  
  const app = await NestFactory.createApplicationContext(AppModule);
  const categoryModel = app.get<Model<Category>>(getModelToken(Category.name));

  // Clear existing data
  await categoryModel.deleteMany({});
  console.log('✅ Cleared existing menu data');

  // Seed data - 7 products, 2 with full modifier groups
  const menuData = [
    {
      id: 'cat-1',
      name: 'Main Dishes',
      items: [
        // Product 1: Build Your Own Bowl (with 3 modifier groups)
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
                { id: 'opt-shrimp', name: 'Shrimp', priceCents: 250 },
                { id: 'opt-tofu', name: 'Tofu', priceCents: 0 },
              ],
            },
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
                { id: 'opt-corn', name: 'Corn', priceCents: 0 },
                { id: 'opt-beans', name: 'Black Beans', priceCents: 0 },
                { id: 'opt-cheese', name: 'Shredded Cheese', priceCents: 50 },
                { id: 'opt-guac', name: 'Guacamole', priceCents: 150 },
              ],
            },
            {
              id: 'mg-sauces',
              name: 'Sauces',
              required: false,
              min: 0,
              max: 2,
              options: [
                { id: 'opt-ranch', name: 'Ranch', priceCents: 0 },
                { id: 'opt-chipotle', name: 'Chipotle Mayo', priceCents: 0 },
                { id: 'opt-salsa', name: 'Salsa Verde', priceCents: 0 },
                { id: 'opt-hot', name: 'Hot Sauce', priceCents: 0 },
              ],
            },
          ],
        },
        // Product 2: Classic Burrito (with 3 modifier groups)
        {
          id: 'item-2',
          name: 'Classic Burrito',
          priceCents: 1099,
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
                { id: 'opt-carnitas', name: 'Carnitas', priceCents: 150 },
                { id: 'opt-veggie', name: 'Veggie', priceCents: 0 },
              ],
            },
            {
              id: 'mg-toppings',
              name: 'Toppings',
              required: false,
              min: 0,
              max: 4,
              options: [
                { id: 'opt-lettuce', name: 'Lettuce', priceCents: 0 },
                { id: 'opt-tomato', name: 'Tomato', priceCents: 0 },
                { id: 'opt-onion', name: 'Onion', priceCents: 0 },
                { id: 'opt-rice', name: 'Cilantro Rice', priceCents: 0 },
                { id: 'opt-beans', name: 'Black Beans', priceCents: 0 },
                { id: 'opt-cheese', name: 'Cheese', priceCents: 50 },
                { id: 'opt-sour', name: 'Sour Cream', priceCents: 75 },
              ],
            },
            {
              id: 'mg-sauces',
              name: 'Sauces',
              required: false,
              min: 0,
              max: 2,
              options: [
                { id: 'opt-mild', name: 'Mild Salsa', priceCents: 0 },
                { id: 'opt-medium', name: 'Medium Salsa', priceCents: 0 },
                { id: 'opt-hot', name: 'Hot Sauce', priceCents: 0 },
              ],
            },
          ],
        },
        // Product 3: Caesar Salad (simple product)
        {
          id: 'item-3',
          name: 'Caesar Salad',
          priceCents: 899,
          modifierGroups: [],
        },
        // Product 4: Veggie Wrap (simple product)
        {
          id: 'item-4',
          name: 'Veggie Wrap',
          priceCents: 799,
          modifierGroups: [],
        },
        // Product 5: Grilled Chicken Sandwich (simple product)
        {
          id: 'item-5',
          name: 'Grilled Chicken Sandwich',
          priceCents: 999,
          modifierGroups: [],
        },
      ],
    },
    {
      id: 'cat-2',
      name: 'Sides & Drinks',
      items: [
        // Product 6: French Fries (simple product)
        {
          id: 'item-6',
          name: 'French Fries',
          priceCents: 399,
          modifierGroups: [],
        },
        // Product 7: Soft Drink (simple product)
        {
          id: 'item-7',
          name: 'Soft Drink',
          priceCents: 299,
          modifierGroups: [],
        },
      ],
    },
  ];

  await categoryModel.insertMany(menuData);
  console.log('✅ Inserted 7 products in 2 categories');
  console.log('   - 2 products with 3 modifier groups (Protein, Toppings, Sauces)');
  console.log('   - 5 simple products');
  console.log('🎉 Database seed completed successfully!');

  await app.close();
}

seedDatabase().catch((error) => {
  console.error('❌ Error seeding database:', error);
});
