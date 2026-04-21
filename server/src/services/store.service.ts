import { StoreModel } from '../models/store.model';
import { AppError } from '../middleware/error-handler';

export const StoreService = {
  async get() {
    const store = await StoreModel.get();
    if (!store) {
      throw new AppError('Store not configured', 404);
    }
    return store;
  },

  async update(data: Partial<{
    name: string;
    address: string;
    phone: string;
    currency: string;
    tax_rate: number;
    receipt_header: string;
    receipt_footer: string;
  }>) {
    const store = await StoreModel.update(data);
    if (!store) {
      throw new AppError('Store not configured or no changes provided', 404);
    }
    return store;
  },

  async isSetupComplete(): Promise<boolean> {
    return StoreModel.exists();
  },
};
