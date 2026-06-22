import { Router } from 'express';
import {
  getDoctors,
  getDoctorById,
  createDoctor,
  updateDoctor,
  deleteDoctor,
} from '../controllers/doctorController';
import { protect, authorize } from '../middleware/auth';
import { upload } from '../middleware/upload';

const router = Router();

router.get('/', getDoctors);
router.get('/:id', getDoctorById);
router.post('/', protect, authorize('admin'), upload.single('profilePhoto'), createDoctor);
router.put('/:id', protect, authorize('admin'), upload.single('profilePhoto'), updateDoctor);
router.delete('/:id', protect, authorize('admin'), deleteDoctor);

export default router;
