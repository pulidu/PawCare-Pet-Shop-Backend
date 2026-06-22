import mongoose from 'mongoose';
import dotenv from 'dotenv';
import User from './models/User';
import Category from './models/Category';
import Product from './models/Product';
import Doctor from './models/Doctor';
import Pet from './models/Pet';

dotenv.config();

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/pet';

const seedData = async () => {
  try {
    await mongoose.connect(MONGODB_URI);
    console.log('Connected to MongoDB');

    await Promise.all([
      User.deleteMany({}),
      Category.deleteMany({}),
      Product.deleteMany({}),
      Doctor.deleteMany({}),
      Pet.deleteMany({}),
    ]);
    console.log('Cleared existing data');

    const adminUser = await User.create({
      name: 'Admin',
      email: 'admin@gmail.com',
      password: 'Admin@1234',
      role: 'admin',
      isVerified: true,
      phone: '+1234567890',
      address: '123 Admin St, New York, NY',
    });
    console.log('Admin created: admin@gmail.com / Admin@1234');

    await User.create({
      name: 'Staff User',
      email: 'staff@pet.com',
      password: 'Staff@123',
      role: 'staff',
      isVerified: true,
    });
    console.log('Staff created: staff@pet.com / Staff@123');

    await User.create({
      name: 'John Doe',
      email: 'john@example.com',
      password: 'User@123',
      role: 'user',
      isVerified: true,
      phone: '+1234567899',
      address: '456 User Ave, Colombo',
    });
    console.log('User created: john@example.com / User@123');

    const categories = await Category.insertMany([
      { name: 'Dog Food', slug: 'dog-food', description: 'Premium dog food and treats' },
      { name: 'Cat Food', slug: 'cat-food', description: 'High-quality cat food' },
      { name: 'Pet Toys', slug: 'pet-toys', description: 'Fun toys for your pets' },
      { name: 'Pet Accessories', slug: 'pet-accessories', description: 'Collars, leashes, and more' },
      { name: 'Grooming Products', slug: 'grooming-products', description: 'Shampoos, brushes, and grooming tools' },
      { name: 'Medicine', slug: 'medicine', description: 'Pet medications and supplements' },
      { name: 'Pet Beds', slug: 'pet-beds', description: 'Comfortable beds and bedding' },
      { name: 'Pet Clothing', slug: 'pet-clothing', description: 'Stylish outfits for your pets' },
    ]);
    console.log(`Created ${categories.length} categories`);

    const products = [
      { name: 'Premium Dog Food 15kg', sku: 'DOG-001', description: 'High-protein premium dog food with real chicken and vegetables. Complete and balanced nutrition for adult dogs.', price: 59.99, discountPrice: 49.99, stock: 50, brand: 'Royal Canin', category: categories[0]._id, featured: true, tags: ['dog', 'food', 'premium'] },
      { name: 'Organic Cat Food 3kg', sku: 'CAT-001', description: 'Organic grain-free cat food with real salmon. Rich in omega-3 fatty acids.', price: 34.99, discountPrice: 29.99, stock: 35, brand: 'Purina', category: categories[1]._id, featured: true, tags: ['cat', 'food', 'organic'] },
      { name: 'Interactive Laser Toy', sku: 'TOY-001', description: 'Automated laser toy that keeps your cat entertained for hours.', price: 24.99, stock: 100, brand: 'PetSafe', category: categories[2]._id, featured: true },
      { name: 'Designer Dog Collar', sku: 'ACC-001', description: 'Premium leather dog collar with gold-plated buckle. Available in multiple sizes.', price: 39.99, stock: 75, brand: 'Lupi', category: categories[3]._id, featured: true },
      { name: 'Pet Hair Brush', sku: 'GRM-001', description: 'Self-cleaning pet hair brush with ergonomic handle.', price: 19.99, stock: 80, brand: 'FURminator', category: categories[4]._id },
      { name: 'Joint Supplement for Dogs', sku: 'MED-001', description: 'Glucosamine and chondroitin joint supplements for senior dogs. 120 chews.', price: 44.99, discountPrice: 39.99, stock: 60, brand: 'Nutramax', category: categories[5]._id, featured: true },
      { name: 'Orthopedic Pet Bed', sku: 'BED-001', description: 'Memory foam orthopedic bed for senior pets. Removable and washable cover.', price: 89.99, discountPrice: 74.99, stock: 25, brand: 'Big Barker', category: categories[6]._id, featured: true },
      { name: 'Dog Winter Jacket', sku: 'CLT-001', description: 'Insulated waterproof winter jacket for dogs with reflective strips.', price: 54.99, stock: 40, brand: 'Hurtta', category: categories[7]._id },
      { name: 'Puppy Training Pads', sku: 'DOG-002', description: 'Super-absorbent puppy training pads with leak-proof design. Pack of 50.', price: 29.99, stock: 200, brand: 'Simple Solution', category: categories[0]._id },
      { name: 'Cat Scratching Post', sku: 'TOY-002', description: 'Premium sisal scratching post with dangling toys. 3 feet tall.', price: 49.99, stock: 30, brand: 'SmartCat', category: categories[2]._id, featured: true },
      { name: 'Pet Carrier Bag', sku: 'ACC-002', description: 'Airline-approved pet carrier bag with ventilation panels.', price: 64.99, discountPrice: 54.99, stock: 45, brand: 'Sherpa', category: categories[3]._id },
      { name: 'Dental Care Kit for Dogs', sku: 'MED-002', description: 'Complete dental care kit including toothbrush, toothpaste, and dental chews.', price: 24.99, stock: 90, brand: 'Greenies', category: categories[5]._id },
    ];
    await Product.insertMany(products);
    console.log(`Created ${products.length} products`);

    const doctors = [
      { name: 'Dr. Sarah Johnson', qualification: 'DVM, PhD', experience: 15, specialization: 'Small Animal Surgery', bio: 'Board-certified veterinary surgeon with 15+ years experience.', email: 'sarah.j@petclinic.com', phone: '+1234567891', consultationFee: 120, availableDays: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'], availableSlots: [
        { day: 'Monday', start: '09:00', end: '17:00' }, { day: 'Tuesday', start: '09:00', end: '17:00' }, { day: 'Wednesday', start: '09:00', end: '17:00' }, { day: 'Thursday', start: '09:00', end: '17:00' }, { day: 'Friday', start: '09:00', end: '17:00' },
      ], isAvailable: true },
      { name: 'Dr. Michael Chen', qualification: 'DVM, MSc', experience: 10, specialization: 'Veterinary Nutrition', bio: 'Specialist in pet nutrition and dietary management.', email: 'michael.c@petclinic.com', phone: '+1234567892', consultationFee: 100, availableDays: ['Monday', 'Wednesday', 'Friday', 'Saturday'], availableSlots: [
        { day: 'Monday', start: '10:00', end: '18:00' }, { day: 'Wednesday', start: '10:00', end: '18:00' }, { day: 'Friday', start: '10:00', end: '18:00' }, { day: 'Saturday', start: '10:00', end: '14:00' },
      ], isAvailable: true },
      { name: 'Dr. Emily Rodriguez', qualification: 'DVM, Diplomate ACVIM', experience: 12, specialization: 'Internal Medicine', bio: 'Expert in diagnosing complex internal medical conditions.', email: 'emily.r@petclinic.com', phone: '+1234567893', consultationFee: 150, availableDays: ['Tuesday', 'Thursday', 'Saturday'], availableSlots: [
        { day: 'Tuesday', start: '08:00', end: '16:00' }, { day: 'Thursday', start: '08:00', end: '16:00' }, { day: 'Saturday', start: '09:00', end: '13:00' },
      ], isAvailable: true },
    ];
    await Doctor.insertMany(doctors);
    console.log(`Created ${doctors.length} doctors`);

    const pets = [
      { name: 'Buddy', breed: 'Golden Retriever', age: 2, gender: 'male', weight: 30, species: 'dog', vaccinationStatus: true, healthCondition: 'Healthy, fully vaccinated', description: 'Friendly and energetic Golden Retriever who loves playing fetch.', images: [], status: 'available', addedBy: adminUser._id },
      { name: 'Luna', breed: 'Persian Cat', age: 1, gender: 'female', weight: 4, species: 'cat', vaccinationStatus: true, healthCondition: 'Healthy, spayed', description: 'Beautiful Persian cat with luxurious coat. Calm and affectionate.', images: [], status: 'available', addedBy: adminUser._id },
      { name: 'Max', breed: 'German Shepherd', age: 3, gender: 'male', weight: 35, species: 'dog', vaccinationStatus: true, healthCondition: 'Healthy, fully vaccinated', description: 'Loyal and intelligent German Shepherd. Well-trained.', images: [], status: 'available', addedBy: adminUser._id },
      { name: 'Bella', breed: 'Labrador Retriever', age: 1, gender: 'female', weight: 25, species: 'dog', vaccinationStatus: true, healthCondition: 'Healthy, spayed', description: 'Playful and loving Labrador puppy full of energy.', images: [], status: 'available', addedBy: adminUser._id },
      { name: 'Charlie', breed: 'Cockatiel', age: 2, gender: 'male', weight: 0.1, species: 'bird', vaccinationStatus: true, healthCondition: 'Healthy', description: 'Talking cockatiel who knows several phrases.', images: [], status: 'available', addedBy: adminUser._id },
      { name: 'Daisy', breed: 'Holland Lop', age: 1, gender: 'female', weight: 2, species: 'rabbit', vaccinationStatus: true, healthCondition: 'Healthy, spayed', description: 'Sweet Holland Lop rabbit. Litter box trained.', images: [], status: 'available', addedBy: adminUser._id },
    ];
    await Pet.insertMany(pets);
    console.log(`Created ${pets.length} pets`);

    console.log('\n========== SEED COMPLETE ==========');
    console.log('Admin  -> admin@gmail.com / Admin@1234');
    console.log('Staff  -> staff@pet.com / Staff@123');
    console.log('User   -> john@example.com / User@123');
    console.log('====================================\n');

    process.exit(0);
  } catch (error) {
    console.error('Seed error:', error);
    process.exit(1);
  }
};

seedData();
