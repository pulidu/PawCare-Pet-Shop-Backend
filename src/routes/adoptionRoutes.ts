import { Router } from 'express';
import {
  createAdoptionRequest,
  getMyAdoptionRequests,
  getAdoptionRequestById,
  getAllAdoptionRequests,
  updateAdoptionStatus,
} from '../controllers/adoptionController';
import { protect, authorize } from '../middleware/auth';

const router = Router();

router.use(protect);

router.post('/', createAdoptionRequest);
router.get('/', getMyAdoptionRequests);
router.get('/all', authorize('admin', 'staff'), getAllAdoptionRequests);
router.get('/:id', getAdoptionRequestById);
router.put('/:id/status', authorize('admin', 'staff'), updateAdoptionStatus);

export default router;
