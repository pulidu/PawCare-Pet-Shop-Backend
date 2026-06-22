import { Request } from 'express';

export interface IUser {
  _id: string;
  name: string;
  email: string;
  password: string;
  role: 'admin' | 'staff' | 'customer';
  phone?: string;
  avatar?: string;
  isVerified: boolean;
  refreshToken?: string;
  resetPasswordToken?: string;
  resetPasswordExpire?: Date;
  verificationToken?: string;
  createdAt: Date;
  updatedAt: Date;
  comparePassword(password: string): Promise<boolean>;
  getSignedJwtToken(): string;
  getRefreshToken(): string;
}

export interface IProduct {
  _id: string;
  name: string;
  sku: string;
  description: string;
  images: string[];
  price: number;
  discountPrice?: number;
  stock: number;
  brand: string;
  category: string;
  rating: number;
  numReviews: number;
  isFeatured: boolean;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface ICategory {
  _id: string;
  name: string;
  slug: string;
  description: string;
  image: string;
  isActive: boolean;
}

export interface ICart {
  _id: string;
  user: string;
  items: ICartItem[];
  totalPrice: number;
  totalItems: number;
  coupon?: string;
  discount?: number;
}

export interface ICartItem {
  product: string;
  name: string;
  image: string;
  price: number;
  quantity: number;
}

export interface IOrder {
  _id: string;
  user: string;
  orderNumber: string;
  items: IOrderItem[];
  shippingAddress: IAddress;
  paymentMethod: string;
  paymentStatus: string;
  orderStatus: string;
  subtotal: number;
  tax: number;
  shipping: number;
  discount: number;
  total: number;
  coupon?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface IOrderItem {
  product: string;
  name: string;
  image: string;
  price: number;
  quantity: number;
}

export interface IAddress {
  street: string;
  city: string;
  state: string;
  zipCode: string;
  country: string;
}

export interface IPet {
  _id: string;
  name: string;
  breed: string;
  age: number;
  gender: 'male' | 'female';
  weight: number;
  color: string;
  vaccinationStatus: string;
  healthCondition: string;
  description: string;
  images: string[];
  status: 'available' | 'adopted' | 'pending';
  addedBy: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface IAdoptionRequest {
  _id: string;
  pet: string;
  user: string;
  reason: string;
  experience: string;
  homeEnvironment: string;
  hasOtherPets: boolean;
  status: 'pending' | 'approved' | 'rejected';
  createdAt: Date;
  updatedAt: Date;
}

export interface IDoctor {
  _id: string;
  name: string;
  qualification: string;
  experience: number;
  specialization: string[];
  profilePhoto: string;
  phone: string;
  email: string;
  bio: string;
  isAvailable: boolean;
}

export interface IAppointment {
  _id: string;
  user: string;
  doctor: string;
  petName: string;
  petBreed: string;
  petAge: number;
  date: Date;
  timeSlot: string;
  reason: string;
  status: 'pending' | 'confirmed' | 'completed' | 'cancelled';
  createdAt: Date;
  updatedAt: Date;
}

export interface IGroomingBooking {
  _id: string;
  user: string;
  petName: string;
  petBreed: string;
  serviceType: string;
  date: Date;
  timeSlot: string;
  notes: string;
  status: 'pending' | 'confirmed' | 'completed' | 'cancelled';
  price: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface IBoardingReservation {
  _id: string;
  user: string;
  petName: string;
  petBreed: string;
  petAge: number;
  checkIn: Date;
  checkOut: Date;
  roomType: string;
  specialNeeds: string;
  status: 'pending' | 'confirmed' | 'checked_in' | 'checked_out' | 'cancelled';
  totalPrice: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface IReview {
  _id: string;
  product: string;
  user: string;
  rating: number;
  title: string;
  comment: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface INotification {
  _id: string;
  user: string;
  title: string;
  message: string;
  type: string;
  isRead: boolean;
  createdAt: Date;
}

export interface AuthRequest extends Request {
  user?: {
    id: string;
    name: string;
    email: string;
    role: string;
  };
}
