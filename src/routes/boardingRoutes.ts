import { Router } from 'express';
import {
  createBoardingReservation,
  getMyBoardingReservations,
  getAllBoardingReservations,
  updateBoardingStatus,
  cancelBoardingReservation,
} from '../controllers/boardingController';
import { protect, authorize } from '../middleware/auth';

const router = Router();

router.use(protect);

router.post('/', createBoardingReservation);
router.get('/', getMyBoardingReservations);
router.get('/all', authorize('admin', 'staff'), getAllBoardingReservations);
router.put('/:id/status', authorize('admin', 'staff'), updateBoardingStatus);
router.put('/:id/cancel', cancelBoardingReservation);

export default router;
