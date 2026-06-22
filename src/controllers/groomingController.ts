import { Request, Response } from 'express';
import GroomingBooking from '../models/GroomingBooking';
import Notification from '../models/Notification';
import { AuthRequest } from '../middleware/auth';

export const createGroomingBooking = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { petName, petSpecies, petBreed, serviceType, date, timeSlot, notes, price } = req.body;

    const existingBooking = await GroomingBooking.findOne({
      date: new Date(date),
      timeSlot,
      status: { $ne: 'cancelled' },
    });
    if (existingBooking) {
      res.status(400).json({ success: false, message: 'This time slot is already booked' });
      return;
    }

    const booking = await GroomingBooking.create({
      user: req.user?._id,
      petName,
      petSpecies,
      petBreed,
      serviceType,
      date,
      timeSlot,
      notes,
      price,
    });

    await Notification.create({
      user: req.user?._id,
      title: 'Grooming Booking Created',
      message: `Your grooming booking for ${petName} on ${new Date(date).toLocaleDateString()} at ${timeSlot} has been created.`,
      type: 'grooming',
    });

    res.status(201).json({ success: true, data: booking });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error', error: error instanceof Error ? error.message : 'Unknown error' });
  }
};

export const getMyGroomingBookings = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 10;
    const skip = (page - 1) * limit;
    const { status } = req.query;

    const filter: any = { user: req.user?._id };
    if (status) filter.status = status;

    const [bookings, total] = await Promise.all([
      GroomingBooking.find(filter).sort({ date: -1 }).skip(skip).limit(limit),
      GroomingBooking.countDocuments(filter),
    ]);

    res.status(200).json({
      success: true,
      data: bookings,
      pagination: { page, limit, total, pages: Math.ceil(total / limit) },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error', error: error instanceof Error ? error.message : 'Unknown error' });
  }
};

export const getAllGroomingBookings = async (req: Request, res: Response): Promise<void> => {
  try {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 10;
    const skip = (page - 1) * limit;
    const { status, serviceType } = req.query;

    const filter: any = {};
    if (status) filter.status = status;
    if (serviceType) filter.serviceType = serviceType;

    const [bookings, total] = await Promise.all([
      GroomingBooking.find(filter)
        .populate('user', 'name email phone')
        .sort({ date: -1 })
        .skip(skip)
        .limit(limit),
      GroomingBooking.countDocuments(filter),
    ]);

    res.status(200).json({
      success: true,
      data: bookings,
      pagination: { page, limit, total, pages: Math.ceil(total / limit) },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error', error: error instanceof Error ? error.message : 'Unknown error' });
  }
};

export const updateGroomingStatus = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { status } = req.body;
    const validStatuses = ['pending', 'confirmed', 'completed', 'cancelled'];
    if (!validStatuses.includes(status)) {
      res.status(400).json({ success: false, message: 'Invalid status value' });
      return;
    }

    const booking = await GroomingBooking.findById(req.params.id);
    if (!booking) {
      res.status(404).json({ success: false, message: 'Grooming booking not found' });
      return;
    }

    booking.status = status;
    await booking.save();

    await Notification.create({
      user: booking.user,
      title: 'Grooming Booking Updated',
      message: `Your grooming booking for ${booking.petName} has been ${status}.`,
      type: 'grooming',
    });

    res.status(200).json({ success: true, data: booking });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error', error: error instanceof Error ? error.message : 'Unknown error' });
  }
};

export const cancelGroomingBooking = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const booking = await GroomingBooking.findById(req.params.id);
    if (!booking) {
      res.status(404).json({ success: false, message: 'Grooming booking not found' });
      return;
    }

    if (booking.user.toString() !== req.user?._id?.toString() && req.user?.role !== 'admin') {
      res.status(403).json({ success: false, message: 'Not authorized' });
      return;
    }

    if (booking.status === 'completed' || booking.status === 'cancelled') {
      res.status(400).json({ success: false, message: 'Booking cannot be cancelled at this stage' });
      return;
    }

    booking.status = 'cancelled';
    await booking.save();

    await Notification.create({
      user: booking.user,
      title: 'Grooming Booking Cancelled',
      message: `Your grooming booking for ${booking.petName} has been cancelled.`,
      type: 'grooming',
    });

    res.status(200).json({ success: true, data: booking });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error', error: error instanceof Error ? error.message : 'Unknown error' });
  }
};
