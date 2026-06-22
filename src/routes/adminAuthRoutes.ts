import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { adminLogin } from '../controllers/authController';

const router = Router();

const adminLoginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 5,
  message: { success: false, message: 'Too many admin login attempts. Try again later.' },
});

router.post('/login', adminLoginLimiter, adminLogin);

export default router;
