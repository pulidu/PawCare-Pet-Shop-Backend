import { Request, Response } from 'express';
import Pet from '../models/Pet';
import { AuthRequest } from '../middleware/auth';

export const getMyPets = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const pets = await Pet.find({ addedBy: req.user?._id }).sort({ createdAt: -1 });
    res.status(200).json({ success: true, data: pets });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error', error: error instanceof Error ? error.message : 'Unknown error' });
  }
};

export const getPets = async (req: Request, res: Response): Promise<void> => {
  try {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 12;
    const skip = (page - 1) * limit;
    const { search, species, breed, gender, status, sort } = req.query;

    const filter: any = {};
    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: 'i' } },
        { breed: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
      ];
    }
    if (species) filter.species = species;
    if (breed) filter.breed = breed;
    if (gender) filter.gender = gender;
    if (status) filter.status = status;

    let sortOption: any = { createdAt: -1 };
    if (sort === 'name') sortOption = { name: 1 };
    else if (sort === 'age') sortOption = { age: 1 };
    else if (sort === 'newest') sortOption = { createdAt: -1 };

    const [pets, total] = await Promise.all([
      Pet.find(filter)
        .populate('addedBy', 'name email')
        .sort(sortOption)
        .skip(skip)
        .limit(limit),
      Pet.countDocuments(filter),
    ]);

    res.status(200).json({
      success: true,
      data: pets,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error', error: error instanceof Error ? error.message : 'Unknown error' });
  }
};

export const getPetById = async (req: Request, res: Response): Promise<void> => {
  try {
    const pet = await Pet.findById(req.params.id).populate('addedBy', 'name email');
    if (!pet) {
      res.status(404).json({ success: false, message: 'Pet not found' });
      return;
    }
    res.status(200).json({ success: true, data: pet });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error', error: error instanceof Error ? error.message : 'Unknown error' });
  }
};

export const adoptPet = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const pet = await Pet.findById(req.params.id);
    if (!pet) {
      res.status(404).json({ success: false, message: 'Pet not found' });
      return;
    }
    if (pet.status !== 'available') {
      res.status(400).json({ success: false, message: 'Pet is not available for adoption' });
      return;
    }
    pet.status = 'adopted';
    pet.addedBy = req.user!._id;
    await pet.save();
    res.status(200).json({ success: true, data: pet });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error', error: error instanceof Error ? error.message : 'Unknown error' });
  }
};

export const createPet = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    req.body.addedBy = req.user?._id;
    const pet = await Pet.create(req.body);
    res.status(201).json({ success: true, data: pet });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error', error: error instanceof Error ? error.message : 'Unknown error' });
  }
};

export const updatePet = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const pet = await Pet.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!pet) {
      res.status(404).json({ success: false, message: 'Pet not found' });
      return;
    }
    res.status(200).json({ success: true, data: pet });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error', error: error instanceof Error ? error.message : 'Unknown error' });
  }
};

export const deletePet = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const pet = await Pet.findByIdAndDelete(req.params.id);
    if (!pet) {
      res.status(404).json({ success: false, message: 'Pet not found' });
      return;
    }
    res.status(200).json({ success: true, message: 'Pet deleted successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error', error: error instanceof Error ? error.message : 'Unknown error' });
  }
};
