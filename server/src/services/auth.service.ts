import { UserModel } from '../models/user.model';
import { StoreModel } from '../models/store.model';
import { hashPassword, comparePassword } from '../utils/hash';
import { generateAccessToken, generateRefreshToken, verifyRefreshToken } from '../utils/jwt';
import { AppError } from '../middleware/error-handler';
import { LoginInput, CreateUserInput, UpdateUserInput } from '../validators/auth.schema';

export const AuthService = {
  async login(data: LoginInput) {
    const user = await UserModel.findByUsername(data.username);

    if (!user || !user.is_active) {
      throw new AppError('Invalid credentials', 401);
    }

    const isPasswordValid = await comparePassword(data.password, user.password_hash);
    if (!isPasswordValid) {
      throw new AppError('Invalid credentials', 401);
    }

    await UserModel.updateLastLogin(user.id);

    const tokenPayload = { id: user.id, username: user.username, role: user.role };
    const accessToken = generateAccessToken(tokenPayload);
    const refreshToken = generateRefreshToken(tokenPayload);

    return {
      accessToken,
      refreshToken,
      user: {
        id: user.id,
        username: user.username,
        full_name: user.full_name,
        role: user.role,
      },
    };
  },

  async loginWithPin(data: { pin: string }) {
    const user = await UserModel.findByPinMatch(data.pin, comparePassword);
    
    if (!user) {
      throw new AppError('Invalid PIN', 401);
    }

    await UserModel.updateLastLogin(user.id);

    const tokenPayload = { id: user.id, username: user.username, role: user.role };
    const accessToken = generateAccessToken(tokenPayload);
    const refreshToken = generateRefreshToken(tokenPayload);

    return {
      accessToken,
      refreshToken,
      user: {
        id: user.id,
        username: user.username,
        full_name: user.full_name,
        role: user.role,
      },
    };
  },

  async refreshToken(token: string) {
    try {
      const payload = verifyRefreshToken(token);
      const user = await UserModel.findById(payload.id);

      if (!user || !user.is_active) {
        throw new AppError('Invalid refresh token', 401);
      }

      const tokenPayload = { id: user.id, username: user.username, role: user.role };
      const accessToken = generateAccessToken(tokenPayload);

      return { accessToken };
    } catch (error) {
      throw new AppError('Invalid or expired refresh token', 401);
    }
  },

  async getProfile(userId: string) {
    const user = await UserModel.findById(userId);
    if (!user) {
      throw new AppError('User not found', 404);
    }

    return {
      id: user.id,
      username: user.username,
      full_name: user.full_name,
      role: user.role,
      is_active: user.is_active,
      last_login: user.last_login,
      created_at: user.created_at,
    };
  },

  async createUser(data: CreateUserInput) {
    // Check if username exists
    const existing = await UserModel.findByUsername(data.username);
    if (existing) {
      throw new AppError('Username already taken', 409);
    }

    const password_hash = await hashPassword(data.password);
    let pin_hash = undefined;
    if (data.pin) {
      pin_hash = await hashPassword(data.pin);
    }

    return UserModel.create({
      username: data.username,
      password_hash,
      full_name: data.full_name,
      role: data.role,
    }).then(async (user) => {
       if (pin_hash) await UserModel.update(user.id, { pin_hash });
       return user;
    });
  },

  async updateUser(id: string, data: UpdateUserInput) {
    const updateData: any = {};

    if (data.full_name) updateData.full_name = data.full_name;
    if (data.role) updateData.role = data.role;
    if (data.password) updateData.password_hash = await hashPassword(data.password);
    if (data.pin) updateData.pin_hash = await hashPassword(data.pin);

    const user = await UserModel.update(id, updateData);
    if (!user) {
      throw new AppError('User not found', 404);
    }

    return user;
  },

  async getAllUsers() {
    return UserModel.findAll();
  },

  async setUserStatus(id: string, isActive: boolean) {
    const user = await UserModel.setActiveStatus(id, isActive);
    if (!user) {
      throw new AppError('User not found', 404);
    }
    return user;
  },

  /**
   * Initial store setup — creates the first owner account and store config
   */
  async setupStore(storeData: {
    store_name: string;
    address?: string;
    phone?: string;
    currency?: string;
    tax_rate?: number;
    owner_username: string;
    owner_password: string;
    owner_full_name: string;
  }) {
    // Check if already set up
    const storeExists = await StoreModel.exists();
    if (storeExists) {
      throw new AppError('Store is already configured', 400);
    }

    // Create store
    const store = await StoreModel.create({
      name: storeData.store_name,
      address: storeData.address,
      phone: storeData.phone,
      currency: storeData.currency,
      tax_rate: storeData.tax_rate,
    });

    // Create owner account
    const password_hash = await hashPassword(storeData.owner_password);
    const owner = await UserModel.create({
      username: storeData.owner_username,
      password_hash,
      full_name: storeData.owner_full_name,
      role: 'admin',
    });

    return { store, owner };
  },
};
