import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Category } from './entities/menu.entity';
import { sampleMenu } from './menu.data';

@Injectable()
export class MenuService {
  constructor(
    @InjectModel(Category.name) private categoryModel: Model<Category>,
  ) {}

  async getMenu() {
    const categories = await this.categoryModel.find().exec();
    
    // If no categories exist, seed the database with sample data
    if (categories.length === 0) {
      await this.categoryModel.insertMany(sampleMenu);
      return sampleMenu;
    }
    
    return categories;
  }
}
