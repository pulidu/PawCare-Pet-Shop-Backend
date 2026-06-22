import { Router } from 'express';
import {
  getPets,
  getMyPets,
  getPetById,
  adoptPet,
  createPet,
  updatePet,
  deletePet,
} from '../controllers/petController';
import { protect, authorize } from '../middleware/auth';
import { upload } from '../middleware/upload';

const router = Router();

router.get('/', getPets);
router.get('/my', protect, getMyPets);
router.get('/:id', getPetById);
router.post('/:id/adopt', protect, adoptPet);
router.post('/', protect, upload.array('images', 10), createPet);
router.put('/:id', protect, authorize('admin', 'staff'), upload.array('images', 10), updatePet);
router.delete('/:id', protect, authorize('admin'), deletePet);

export default router;
