import { Request, Response, NextFunction } from 'express';
import { ShiftModel } from '../models/shift.model';
import { sendCreated, sendSuccess } from '../utils/response';
import { AppError } from '../middleware/error-handler';

export const ShiftController = {
  async startShift(req: Request, res: Response, next: NextFunction) {
    try {
      const { user_id, starting_cash } = req.body;
      
      const activeShift = await ShiftModel.getActiveShift(user_id);
      if (activeShift) {
         throw new AppError('User already has an open shift.', 400);
      }

      const shift = await ShiftModel.create({ user_id, starting_cash });
      sendCreated(res, shift, 'Shift started successfully');
    } catch (error) {
       next(error);
    }
  },

  async closeShift(req: Request, res: Response, next: NextFunction) {
     try {
       const { ending_cash } = req.body;
       const shiftId = req.params.id;

       const shift = await ShiftModel.closeShift(shiftId, ending_cash);
       if (!shift) {
         throw new AppError('Shift not found or already closed.', 404);
       }
       sendSuccess(res, shift, 'Shift closed securely');
     } catch(err) {
       next(err);
     }
  },

  async getActive(req: Request, res: Response, next: NextFunction) {
     try {
       const user_id = req.user?.id as string;
       const shift = await ShiftModel.getActiveShift(user_id);
       sendSuccess(res, shift);
     } catch (err) {
       next(err);
     }
  }
};
