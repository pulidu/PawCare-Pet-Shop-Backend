import { Router } from 'express';
import {
  createGroomingBooking,
  getMyGroomingBookings,
  getAllGroomingBookings,
  updateGroomingStatus,
  cancelGroomingBooking,
} from '../controllers/groomingController';
import { protect, authorize } from '../middleware/auth';

const router = Router();

router.use(protect);

router.post('/', createGroomingBooking);
router.get('/', getMyGroomingBookings);
router.get('/all', authorize('admin', 'staff'), getAllGroomingBookings);
router.put('/:id/status', authorize('admin', 'staff'), updateGroomingStatus);
router.put('/:id/cancel', cancelGroomingBooking);

export default router;
