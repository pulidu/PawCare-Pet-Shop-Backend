import mongoose from 'mongoose';
import dotenv from 'dotenv';
import readline from 'readline';
import User from '../src/models/User';

dotenv.config({ path: '../.env' });
dotenv.config();

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
});

const prompt = (query: string): Promise<string> =>
  new Promise((resolve) => rl.question(query, resolve));

async function createAdmin() {
  try {
    const mongoUri = process.env.MONGODB_URI || 'mongodb://localhost:27017/pet';
    await mongoose.connect(mongoUri);
    console.log('Connected to MongoDB\n');

    const email = await prompt('Admin email (default: admin@pet.com): ');
    const password = await prompt('Admin password (default: Admin@123): ');
    const name = await prompt('Admin name (default: Admin): ');

    const adminEmail = email || 'admin@pet.com';
    const adminPassword = password || 'Admin@123';
    const adminName = name || 'Admin';

    const existing = await User.findOne({ email: adminEmail });
    if (existing) {
      console.log(`\nUser with email "${adminEmail}" already exists.`);
      const overwrite = await prompt('Update password? (y/n): ');
      if (overwrite.toLowerCase() === 'y') {
        existing.password = adminPassword;
        existing.role = 'admin';
        existing.isVerified = true;
        await existing.save();
        console.log('Admin password updated!');
      }
    } else {
      await User.create({
        name: adminName,
        email: adminEmail,
        password: adminPassword,
        role: 'admin',
        isVerified: true,
      });
      console.log(`\nAdmin created successfully!`);
    }

    console.log(`\nEmail: ${adminEmail}`);
    console.log(`Password: ${adminPassword}`);
    console.log(`Role: admin\n`);

    process.exit(0);
  } catch (error) {
    console.error('Error:', error);
    process.exit(1);
  } finally {
    rl.close();
  }
}

createAdmin();
