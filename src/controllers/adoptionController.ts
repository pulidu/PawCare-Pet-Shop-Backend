import { Request, Response } from 'express';
import AdoptionRequest from '../models/AdoptionRequest';
import Pet from '../models/Pet';
import Notification from '../models/Notification';
import { AuthRequest } from '../middleware/auth';

export const createAdoptionRequest = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { pet: petId, reason, experience, hasOtherPets, otherPetsDetail, livingSituation } = req.body;

    const pet = await Pet.findById(petId);
    if (!pet) {
      res.status(404).json({ success: false, message: 'Pet not found' });
      return;
    }
    if (pet.status !== 'available') {
      res.status(400).json({ success: false, message: 'Pet is not available for adoption' });
      return;
    }

    const existingRequest = await AdoptionRequest.findOne({ user: req.user?._id, pet: petId, status: { $ne: 'rejected' } });
    if (existingRequest) {
      res.status(400).json({ success: false, message: 'You already have a pending or approved adoption request for this pet' });
      return;
    }

    const adoptionRequest = await AdoptionRequest.create({
      pet: petId,
      user: req.user?._id,
      reason,
      experience,
      hasOtherPets: hasOtherPets || false,
      otherPetsDetail,
      livingSituation,
    });

    pet.status = 'pending';
    await pet.save();

    await Notification.create({
      user: req.user?._id,
      title: 'Adoption Request Submitted',
      message: `Your adoption request for ${pet.name} has been submitted successfully.`,
      type: 'adoption',
    });

    res.status(201).json({ success: true, data: adoptionRequest });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error', error: error instanceof Error ? error.message : 'Unknown error' });
  }
};

export const getMyAdoptionRequests = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 20;
    const skip = (page - 1) * limit;
    const { status } = req.query;

    const filter: any = { user: req.user?._id };
    if (status) filter.status = status;

    const [requests, total] = await Promise.all([
      AdoptionRequest.find(filter)
        .populate('pet')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),
      AdoptionRequest.countDocuments(filter),
    ]);

    res.status(200).json({
      success: true,
      data: requests,
      pagination: { page, limit, total, pages: Math.ceil(total / limit) },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error', error: error instanceof Error ? error.message : 'Unknown error' });
  }
};

export const getAdoptionRequestById = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const request = await AdoptionRequest.findById(req.params.id).populate('pet').populate('user', 'name email phone');
    if (!request) {
      res.status(404).json({ success: false, message: 'Adoption request not found' });
      return;
    }
    if (request.user.toString() !== req.user?._id?.toString() && req.user?.role !== 'admin') {
      res.status(403).json({ success: false, message: 'Not authorized' });
      return;
    }
    res.status(200).json({ success: true, data: request });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error', error: error instanceof Error ? error.message : 'Unknown error' });
  }
};

export const getAllAdoptionRequests = async (req: Request, res: Response): Promise<void> => {
  try {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 20;
    const skip = (page - 1) * limit;
    const { status } = req.query;

    const filter: any = {};
    if (status) filter.status = status;

    const [requests, total] = await Promise.all([
      AdoptionRequest.find(filter)
        .populate('pet')
        .populate('user', 'name email phone')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),
      AdoptionRequest.countDocuments(filter),
    ]);

    res.status(200).json({
      success: true,
      data: requests,
      pagination: { page, limit, total, pages: Math.ceil(total / limit) },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error', error: error instanceof Error ? error.message : 'Unknown error' });
  }
};

export const updateAdoptionStatus = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { status, reviewNotes } = req.body;
    const validStatuses = ['pending', 'approved', 'rejected'];
    if (!validStatuses.includes(status)) {
      res.status(400).json({ success: false, message: 'Invalid status value' });
      return;
    }

    const adoptionRequest = await AdoptionRequest.findById(req.params.id).populate('pet');
    if (!adoptionRequest) {
      res.status(404).json({ success: false, message: 'Adoption request not found' });
      return;
    }

    adoptionRequest.status = status;
    adoptionRequest.reviewedBy = req.user?._id;
    if (reviewNotes) adoptionRequest.reviewNotes = reviewNotes;
    await adoptionRequest.save();

    const pet = await Pet.findById(adoptionRequest.pet);
    if (status === 'approved' && pet) {
      pet.status = 'adopted';
      await pet.save();
    } else if (status === 'rejected' && pet && pet.status === 'pending') {
      pet.status = 'available';
      await pet.save();
    }

    const petName = (adoptionRequest.pet as any)?.name || 'Pet';
    await Notification.create({
      user: adoptionRequest.user,
      title: `Adoption Request ${status.charAt(0).toUpperCase() + status.slice(1)}`,
      message: `Your adoption request for ${petName} has been ${status}.`,
      type: 'adoption',
    });

    res.status(200).json({ success: true, data: adoptionRequest });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error', error: error instanceof Error ? error.message : 'Unknown error' });
  }
};
