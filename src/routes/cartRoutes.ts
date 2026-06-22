import { Router } from 'express';
import {
  getCart,
  addToCart,
  updateCartItem,
  removeFromCart,
  saveForLater,
  moveToCart,
  applyCoupon,
  clearCart,
} from '../controllers/cartController';
import { protect } from '../middleware/auth';

const router = Router();

router.use(protect);

router.get('/', getCart);
router.post('/', addToCart);
router.put('/:productId', updateCartItem);
router.delete('/:productId', removeFromCart);
router.post('/save-for-later/:productId', saveForLater);
router.post('/move-to-cart/:productId', moveToCart);
router.post('/coupon', applyCoupon);
router.delete('/', clearCart);

export default router;
