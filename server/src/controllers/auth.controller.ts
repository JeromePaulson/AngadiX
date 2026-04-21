import { Request, Response, NextFunction } from 'express';
import { AuthService } from '../services/auth.service';
import { AuthRequest } from '../middleware/auth';
import { sendSuccess, sendCreated } from '../utils/response';

export const AuthController = {
  async login(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await AuthService.login(req.body);
      sendSuccess(res, result, 'Login successful');
    } catch (error) {
      next(error);
    }
  },

  async loginWithPin(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await AuthService.loginWithPin(req.body);
      sendSuccess(res, result, 'PIN Login successful');
    } catch (error) {
      next(error);
    }
  },

  async refresh(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await AuthService.refreshToken(req.body.refreshToken);
      sendSuccess(res, result, 'Token refreshed');
    } catch (error) {
      next(error);
    }
  },

  async logout(_req: Request, res: Response) {
    // For JWT-based auth, logout is handled client-side by discarding tokens
    // In a production system, you'd add the token to a blacklist
    sendSuccess(res, null, 'Logged out successfully');
  },

  async getProfile(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const user = await AuthService.getProfile(req.user!.id);
      sendSuccess(res, user);
    } catch (error) {
      next(error);
    }
  },

  async setupStore(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await AuthService.setupStore(req.body);
      sendCreated(res, result, 'Store setup complete');
    } catch (error) {
      next(error);
    }
  },

  async createUser(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const user = await AuthService.createUser(req.body);
      sendCreated(res, user, 'User created');
    } catch (error) {
      next(error);
    }
  },

  async updateUser(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const user = await AuthService.updateUser(req.params.id as string, req.body);
      sendSuccess(res, user, 'User updated');
    } catch (error) {
      next(error);
    }
  },

  async getAllUsers(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const users = await AuthService.getAllUsers();
      sendSuccess(res, users);
    } catch (error) {
      next(error);
    }
  },

  async setUserStatus(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const { is_active } = req.body;
      const user = await AuthService.setUserStatus(req.params.id as string, is_active);
      sendSuccess(res, user, `User ${is_active ? 'activated' : 'deactivated'}`);
    } catch (error) {
      next(error);
    }
  },
};
