import { Router } from 'express';
import {
  createOrder,
  getOrders,
  getOrderById,
  getAllOrders,
  updateOrderStatus,
  cancelOrder,
} from '../controllers/orderController';
import { protect, authorize } from '../middleware/auth';

const router = Router();

router.use(protect);

router.post('/', createOrder);
router.get('/', getOrders);
router.get('/all', authorize('admin', 'staff'), getAllOrders);
router.get('/:id', getOrderById);
router.put('/:id/status', authorize('admin', 'staff'), updateOrderStatus);
router.put('/:id/cancel', cancelOrder);

export default router;
