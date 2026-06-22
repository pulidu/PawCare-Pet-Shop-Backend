import { Router } from 'express';
import { adminProtect, authorize } from '../middleware/auth';
import { upload } from '../middleware/upload';

import {
  getUsers,
  getUserById,
  updateUser,
  deleteUser,
  getDashboardStats,
} from '../controllers/userController';
import {
  getProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
} from '../controllers/productController';
import {
  getCategories,
  getCategoryById,
  createCategory,
  updateCategory,
  deleteCategory,
} from '../controllers/categoryController';
import {
  getAllOrders,
  getOrderById,
  updateOrderStatus,
  cancelOrder,
} from '../controllers/orderController';
import {
  getPets,
  getPetById,
  createPet,
  updatePet,
  deletePet,
} from '../controllers/petController';
import {
  getAllAdoptionRequests,
  getAdoptionRequestById,
  updateAdoptionStatus,
} from '../controllers/adoptionController';
import {
  getDoctors,
  getDoctorById,
  createDoctor,
  updateDoctor,
  deleteDoctor,
} from '../controllers/doctorController';
import {
  getAllAppointments,
  getAppointmentById,
  updateAppointmentStatus,
} from '../controllers/appointmentController';
import {
  getAllGroomingBookings,
  updateGroomingStatus,
} from '../controllers/groomingController';
import {
  getAllBoardingReservations,
  updateBoardingStatus,
} from '../controllers/boardingController';

const router = Router();

router.use(adminProtect);

// Dashboard stats
router.get('/dashboard', getDashboardStats);

// Users
router.get('/users', getUsers);
router.get('/users/:id', getUserById);
router.put('/users/:id', updateUser);
router.delete('/users/:id', deleteUser);

// Products
router.get('/products', getProducts);
router.get('/products/:id', getProductById);
router.post('/products', upload.array('images', 10), createProduct);
router.put('/products/:id', upload.array('images', 10), updateProduct);
router.delete('/products/:id', deleteProduct);

// Categories
router.get('/categories', getCategories);
router.get('/categories/:id', getCategoryById);
router.post('/categories', createCategory);
router.put('/categories/:id', updateCategory);
router.delete('/categories/:id', deleteCategory);

// Orders
router.get('/orders', getAllOrders);
router.get('/orders/:id', getOrderById);
router.put('/orders/:id/status', updateOrderStatus);
router.put('/orders/:id/cancel', cancelOrder);

// Pets
router.get('/pets', getPets);
router.get('/pets/:id', getPetById);
router.post('/pets', upload.array('images', 10), createPet);
router.put('/pets/:id', upload.array('images', 10), updatePet);
router.delete('/pets/:id', deletePet);

// Adoption Requests
router.get('/adoptions', getAllAdoptionRequests);
router.get('/adoptions/:id', getAdoptionRequestById);
router.put('/adoptions/:id/status', updateAdoptionStatus);

// Doctors
router.get('/doctors', getDoctors);
router.get('/doctors/:id', getDoctorById);
router.post('/doctors', upload.single('profilePhoto'), createDoctor);
router.put('/doctors/:id', upload.single('profilePhoto'), updateDoctor);
router.delete('/doctors/:id', deleteDoctor);

// Appointments
router.get('/appointments', getAllAppointments);
router.get('/appointments/all', getAllAppointments);
router.get('/appointments/:id', getAppointmentById);
router.put('/appointments/:id/status', updateAppointmentStatus);

// Grooming
router.get('/grooming', getAllGroomingBookings);
router.get('/grooming/all', getAllGroomingBookings);
router.put('/grooming/:id/status', updateGroomingStatus);

// Boarding
router.get('/boarding', getAllBoardingReservations);
router.get('/boarding/all', getAllBoardingReservations);
router.put('/boarding/:id/status', updateBoardingStatus);

export default router;
