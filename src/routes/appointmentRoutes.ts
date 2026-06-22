import { Router } from 'express';
import {
  createAppointment,
  getMyAppointments,
  getAppointmentById,
  getAllAppointments,
  updateAppointmentStatus,
  cancelAppointment,
} from '../controllers/appointmentController';
import { protect, authorize } from '../middleware/auth';

const router = Router();

router.use(protect);

router.post('/', createAppointment);
router.get('/', getMyAppointments);
router.get('/all', authorize('admin', 'staff'), getAllAppointments);
router.get('/:id', getAppointmentById);
router.put('/:id/status', authorize('admin', 'staff'), updateAppointmentStatus);
router.put('/:id/cancel', cancelAppointment);

export default router;
