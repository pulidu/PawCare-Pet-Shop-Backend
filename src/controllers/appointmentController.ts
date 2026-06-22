import { Response } from 'express';
import Appointment from '../models/Appointment';
import Doctor from '../models/Doctor';
import Notification from '../models/Notification';
import { AuthRequest } from '../middleware/auth';

export const createAppointment = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { doctor: doctorId, date, timeSlot, reason, notes, pet } = req.body;

    const doctor = await Doctor.findById(doctorId);
    if (!doctor) {
      res.status(404).json({ success: false, message: 'Doctor not found' });
      return;
    }
    if (!doctor.isAvailable) {
      res.status(400).json({ success: false, message: 'Doctor is not available for appointments' });
      return;
    }

    const existingAppointment = await Appointment.findOne({
      doctor: doctorId,
      date: new Date(date),
      timeSlot,
      status: { $ne: 'cancelled' },
    });
    if (existingAppointment) {
      res.status(400).json({ success: false, message: 'This time slot is already booked' });
      return;
    }

    const appointment = await Appointment.create({
      user: req.user?._id,
      doctor: doctorId,
      date,
      timeSlot,
      reason,
      notes,
      pet: pet || undefined,
    });

    await Notification.create({
      user: req.user?._id,
      title: 'Appointment Created',
      message: `Your appointment with Dr. ${doctor.name} on ${new Date(date).toLocaleDateString()} at ${timeSlot} has been created.`,
      type: 'appointment',
    });

    res.status(201).json({ success: true, data: appointment });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error', error: error instanceof Error ? error.message : 'Unknown error' });
  }
};

export const getMyAppointments = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 10;
    const skip = (page - 1) * limit;
    const { status } = req.query;

    const filter: any = { user: req.user?._id };
    if (status) filter.status = status;

    const [appointments, total] = await Promise.all([
      Appointment.find(filter)
        .populate('doctor', 'name specialization profilePhoto consultationFee')
        .populate('pet', 'name breed species images')
        .sort({ date: -1 })
        .skip(skip)
        .limit(limit),
      Appointment.countDocuments(filter),
    ]);

    res.status(200).json({
      success: true,
      data: appointments,
      pagination: { page, limit, total, pages: Math.ceil(total / limit) },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error', error: error instanceof Error ? error.message : 'Unknown error' });
  }
};

export const getAppointmentById = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const appointment = await Appointment.findById(req.params.id)
      .populate('doctor', 'name specialization profilePhoto consultationFee')
      .populate('user', 'name email phone')
      .populate('pet', 'name breed species images');
    if (!appointment) {
      res.status(404).json({ success: false, message: 'Appointment not found' });
      return;
    }
    if (appointment.user.toString() !== req.user?._id?.toString() && req.user?.role !== 'admin') {
      res.status(403).json({ success: false, message: 'Not authorized' });
      return;
    }
    res.status(200).json({ success: true, data: appointment });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error', error: error instanceof Error ? error.message : 'Unknown error' });
  }
};

export const getAllAppointments = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 10;
    const skip = (page - 1) * limit;
    const { status, doctor } = req.query;

    const filter: any = {};
    if (status) filter.status = status;
    if (doctor) filter.doctor = doctor;

    const [appointments, total] = await Promise.all([
      Appointment.find(filter)
        .populate('doctor', 'name specialization profilePhoto consultationFee')
        .populate('user', 'name email phone')
        .populate('pet', 'name breed species images')
        .sort({ date: -1 })
        .skip(skip)
        .limit(limit),
      Appointment.countDocuments(filter),
    ]);

    res.status(200).json({
      success: true,
      data: appointments,
      pagination: { page, limit, total, pages: Math.ceil(total / limit) },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error', error: error instanceof Error ? error.message : 'Unknown error' });
  }
};

export const updateAppointmentStatus = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { status } = req.body;
    const validStatuses = ['pending', 'confirmed', 'completed', 'cancelled'];
    if (!validStatuses.includes(status)) {
      res.status(400).json({ success: false, message: 'Invalid status value' });
      return;
    }

    const appointment = await Appointment.findById(req.params.id).populate('doctor', 'name');
    if (!appointment) {
      res.status(404).json({ success: false, message: 'Appointment not found' });
      return;
    }

    appointment.status = status;
    await appointment.save();

    const doctorName = (appointment.doctor as any)?.name || 'Doctor';
    await Notification.create({
      user: appointment.user,
      title: 'Appointment Updated',
      message: `Your appointment with ${doctorName} on ${new Date(appointment.date).toLocaleDateString()} has been ${status}.`,
      type: 'appointment',
    });

    res.status(200).json({ success: true, data: appointment });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error', error: error instanceof Error ? error.message : 'Unknown error' });
  }
};

export const cancelAppointment = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const appointment = await Appointment.findById(req.params.id).populate('doctor', 'name');
    if (!appointment) {
      res.status(404).json({ success: false, message: 'Appointment not found' });
      return;
    }

    if (appointment.user.toString() !== req.user?._id?.toString() && req.user?.role !== 'admin') {
      res.status(403).json({ success: false, message: 'Not authorized' });
      return;
    }

    if (appointment.status === 'completed' || appointment.status === 'cancelled') {
      res.status(400).json({ success: false, message: 'Appointment cannot be cancelled at this stage' });
      return;
    }

    appointment.status = 'cancelled';
    await appointment.save();

    const doctorName = (appointment.doctor as any)?.name || 'Doctor';
    await Notification.create({
      user: appointment.user,
      title: 'Appointment Cancelled',
      message: `Your appointment with ${doctorName} on ${new Date(appointment.date).toLocaleDateString()} at ${appointment.timeSlot} has been cancelled.`,
      type: 'appointment',
    });

    res.status(200).json({ success: true, data: appointment });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error', error: error instanceof Error ? error.message : 'Unknown error' });
  }
};
