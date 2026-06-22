import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import rateLimit from 'express-rate-limit';
import mongoSanitize from 'express-mongo-sanitize';
import dotenv from 'dotenv';
import mongoose from 'mongoose';
import connectDB from './config/db';
import { errorHandler } from './middleware/error';

import User from './models/User';
import authRoutes from './routes/authRoutes';
import adminAuthRoutes from './routes/adminAuthRoutes';
import adminRoutes from './routes/adminRoutes';
import productRoutes from './routes/productRoutes';
import categoryRoutes from './routes/categoryRoutes';
import cartRoutes from './routes/cartRoutes';
import orderRoutes from './routes/orderRoutes';
import petRoutes from './routes/petRoutes';
import adoptionRoutes from './routes/adoptionRoutes';
import doctorRoutes from './routes/doctorRoutes';
import appointmentRoutes from './routes/appointmentRoutes';
import groomingRoutes from './routes/groomingRoutes';
import boardingRoutes from './routes/boardingRoutes';
import notificationRoutes from './routes/notificationRoutes';

dotenv.config({ path: '../.env' });
dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

app.use(helmet({ contentSecurityPolicy: false }));
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:5173',
  credentials: true,
}));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());
app.use(mongoSanitize());

const globalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  message: { success: false, message: 'Too many requests, please try again later' },
});
app.use(globalLimiter);

// Public / user-facing routes
app.use('/api/auth', authRoutes);
app.use('/api/products', productRoutes);
app.use('/api/categories', categoryRoutes);
app.use('/api/cart', cartRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/pets', petRoutes);
app.use('/api/adoptions', adoptionRoutes);
app.use('/api/doctors', doctorRoutes);
app.use('/api/appointments', appointmentRoutes);
app.use('/api/grooming', groomingRoutes);
app.use('/api/boarding', boardingRoutes);
app.use('/api/notifications', notificationRoutes);

// Admin-only routes (completely separate)
app.use('/api/admin/auth', adminAuthRoutes);
app.use('/api/admin', adminRoutes);

app.use(errorHandler);

async function start() {
  await connectDB();

  console.log(`[INIT] Database: ${(mongoose.connection as any).db?.databaseName}, Collection: ${User.collection.name}`);

  // Remove any old/deprecated admin accounts
  await User.deleteMany({ email: { $in: ['admin@pet.com'] } });

  const existing = await User.findOne({ email: 'admin@gmail.com' });
  if (existing) {
    console.log('[INIT] Admin already exists:', existing.email);
  } else {
    await User.create({
      name: 'Admin',
      email: 'admin@gmail.com',
      password: 'Admin@1234',
      role: 'admin',
      isVerified: true,
      phone: '+1234567890',
      address: '123 Admin St, New York, NY',
    });
    console.log('[INIT] Default admin created: admin@gmail.com / Admin@1234');
  }

  app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
  });
}

start();

export default app;
