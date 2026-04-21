import { Router } from 'express';
import { ShiftController } from '../controllers/shift.controller';
import { authenticate } from '../middleware/auth';

const router = Router();

router.use(authenticate);

router.post('/start', ShiftController.startShift);
router.post('/:id/close', ShiftController.closeShift);
router.get('/active', ShiftController.getActive);

export default router;
