import { CategoryModel } from '../models/category.model';
import { AppError } from '../middleware/error-handler';

export const CategoryService = {
  async getAll() {
    return CategoryModel.findAll();
  },

  async getById(id: string) {
    const category = await CategoryModel.findById(id);
    if (!category) {
      throw new AppError('Category not found', 404);
    }
    return category;
  },

  async create(data: { name: string; description?: string; color?: string; sort_order?: number }) {
    // Check for duplicate name
    const existing = await CategoryModel.findAll();
    const duplicate = existing.find(
      (c) => c.name.toLowerCase() === data.name.toLowerCase()
    );
    if (duplicate) {
      throw new AppError('A category with this name already exists', 409);
    }

    return CategoryModel.create(data);
  },

  async update(id: string, data: Partial<{ name: string; description: string; color: string; sort_order: number }>) {
    if (data.name) {
      const existing = await CategoryModel.findAll();
      const duplicate = existing.find(
        (c) => c.name.toLowerCase() === data.name!.toLowerCase() && c.id !== id
      );
      if (duplicate) {
        throw new AppError('A category with this name already exists', 409);
      }
    }

    const category = await CategoryModel.update(id, data);
    if (!category) {
      throw new AppError('Category not found', 404);
    }
    return category;
  },

  async delete(id: string) {
    const deleted = await CategoryModel.delete(id);
    if (!deleted) {
      throw new AppError('Category not found', 404);
    }
  },
};
