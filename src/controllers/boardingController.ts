import { Request, Response } from 'express';
import BoardingReservation from '../models/BoardingReservation';
import Notification from '../models/Notification';
import { AuthRequest } from '../middleware/auth';

export const createBoardingReservation = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { petName, petSpecies, petBreed, petAge, checkIn, checkOut, roomType, specialInstructions, totalPrice } = req.body;

    if (new Date(checkIn) >= new Date(checkOut)) {
      res.status(400).json({ success: false, message: 'Check-out date must be after check-in date' });
      return;
    }

    const conflictingReservation = await BoardingReservation.findOne({
      roomType,
      status: { $in: ['pending', 'confirmed', 'checked-in'] },
      $or: [
        { checkIn: { $lt: new Date(checkOut) }, checkOut: { $gt: new Date(checkIn) } },
      ],
    });
    if (conflictingReservation) {
      res.status(400).json({ success: false, message: 'This room type is not available for the selected dates' });
      return;
    }

    const reservation = await BoardingReservation.create({
      user: req.user?._id,
      petName,
      petSpecies,
      petBreed,
      petAge,
      checkIn,
      checkOut,
      roomType,
      specialInstructions,
      totalPrice,
    });

    await Notification.create({
      user: req.user?._id,
      title: 'Boarding Reservation Created',
      message: `Your boarding reservation for ${petName} from ${new Date(checkIn).toLocaleDateString()} to ${new Date(checkOut).toLocaleDateString()} has been created.`,
      type: 'boarding',
    });

    res.status(201).json({ success: true, data: reservation });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error', error: error instanceof Error ? error.message : 'Unknown error' });
  }
};

export const getMyBoardingReservations = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 10;
    const skip = (page - 1) * limit;
    const { status } = req.query;

    const filter: any = { user: req.user?._id };
    if (status) filter.status = status;

    const [reservations, total] = await Promise.all([
      BoardingReservation.find(filter).sort({ checkIn: -1 }).skip(skip).limit(limit),
      BoardingReservation.countDocuments(filter),
    ]);

    res.status(200).json({
      success: true,
      data: reservations,
      pagination: { page, limit, total, pages: Math.ceil(total / limit) },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error', error: error instanceof Error ? error.message : 'Unknown error' });
  }
};

export const getAllBoardingReservations = async (req: Request, res: Response): Promise<void> => {
  try {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 10;
    const skip = (page - 1) * limit;
    const { status, roomType } = req.query;

    const filter: any = {};
    if (status) filter.status = status;
    if (roomType) filter.roomType = roomType;

    const [reservations, total] = await Promise.all([
      BoardingReservation.find(filter)
        .populate('user', 'name email phone')
        .sort({ checkIn: -1 })
        .skip(skip)
        .limit(limit),
      BoardingReservation.countDocuments(filter),
    ]);

    res.status(200).json({
      success: true,
      data: reservations,
      pagination: { page, limit, total, pages: Math.ceil(total / limit) },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error', error: error instanceof Error ? error.message : 'Unknown error' });
  }
};

export const updateBoardingStatus = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { status } = req.body;
    const validStatuses = ['pending', 'confirmed', 'checked-in', 'checked-out', 'cancelled'];
    if (!validStatuses.includes(status)) {
      res.status(400).json({ success: false, message: 'Invalid status value' });
      return;
    }

    const reservation = await BoardingReservation.findById(req.params.id);
    if (!reservation) {
      res.status(404).json({ success: false, message: 'Boarding reservation not found' });
      return;
    }

    reservation.status = status;
    await reservation.save();

    await Notification.create({
      user: reservation.user,
      title: 'Boarding Reservation Updated',
      message: `Your boarding reservation for ${reservation.petName} has been ${status}.`,
      type: 'boarding',
    });

    res.status(200).json({ success: true, data: reservation });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error', error: error instanceof Error ? error.message : 'Unknown error' });
  }
};

export const cancelBoardingReservation = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const reservation = await BoardingReservation.findById(req.params.id);
    if (!reservation) {
      res.status(404).json({ success: false, message: 'Boarding reservation not found' });
      return;
    }

    if (reservation.user.toString() !== req.user?._id?.toString() && req.user?.role !== 'admin') {
      res.status(403).json({ success: false, message: 'Not authorized' });
      return;
    }

    if (['checked-in', 'checked-out', 'cancelled'].includes(reservation.status)) {
      res.status(400).json({ success: false, message: 'Reservation cannot be cancelled at this stage' });
      return;
    }

    reservation.status = 'cancelled';
    await reservation.save();

    await Notification.create({
      user: reservation.user,
      title: 'Boarding Reservation Cancelled',
      message: `Your boarding reservation for ${reservation.petName} has been cancelled.`,
      type: 'boarding',
    });

    res.status(200).json({ success: true, data: reservation });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error', error: error instanceof Error ? error.message : 'Unknown error' });
  }
};
