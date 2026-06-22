import { Request, Response } from 'express';
import crypto from 'crypto';
import mongoose from 'mongoose';
import User from '../models/User';
import { generateTokens } from '../middleware/auth';
import { sendEmail } from '../config/nodemailer';
import { AuthRequest } from '../middleware/auth';

const setTokenCookies = (res: Response, accessToken: string, refreshToken: string) => {
  res.cookie('accessToken', accessToken, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict',
    maxAge: 15 * 60 * 1000,
  });
  res.cookie('refreshToken', refreshToken, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict',
    maxAge: 7 * 24 * 60 * 60 * 1000,
  });
};

const sanitizeUser = (user: any) => ({
  _id: user._id,
  name: user.name,
  email: user.email,
  role: user.role,
  avatar: user.avatar,
  phone: user.phone,
  address: user.address,
  isVerified: user.isVerified,
  createdAt: user.createdAt,
  updatedAt: user.updatedAt,
});

export const register = async (req: Request, res: Response): Promise<void> => {
  try {
    const { name, email, password } = req.body;

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      res.status(400).json({ success: false, message: 'User already exists with this email' });
      return;
    }

    const verificationToken = crypto.randomBytes(32).toString('hex');
    const user = await User.create({ name, email, password, role: 'user', verificationToken });

    const verificationUrl = `${process.env.FRONTEND_URL || 'http://localhost:5173'}/verify-email/${verificationToken}`;
    await sendEmail(email, 'Verify your email - PET Platform',
      `<h1>Welcome to PET!</h1><p>Please verify your email:</p><a href="${verificationUrl}">${verificationUrl}</a>`
    ).catch(() => {});

    const tokens = generateTokens(user._id.toString(), user.role);
    user.refreshToken = tokens.refreshToken;
    await user.save();

    setTokenCookies(res, tokens.accessToken, tokens.refreshToken);

    res.status(201).json({
      success: true,
      user: sanitizeUser(user),
      accessToken: tokens.accessToken,
      refreshToken: tokens.refreshToken,
    });
  } catch (error: any) {
    if (error.code === 11000) {
      res.status(400).json({ success: false, message: 'Email already registered' });
      return;
    }
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

export const login = async (req: Request, res: Response): Promise<void> => {
  try {
    const { email, password } = req.body;
    console.log(`[AUTH] Login request received for email: ${email}`);
    console.log(`[AUTH] Database: ${(mongoose.connection as any).db?.databaseName || mongoose.connection.name}, Collection: ${User.collection.name}`);

    if (!email || !password) {
      console.log('[AUTH] Login failed: email or password missing');
      res.status(400).json({ success: false, message: 'Email and password are required' });
      return;
    }

    const user = await User.findOne({ email: email.trim().toLowerCase() }).select('+password');
    if (!user) {
      console.log('[AUTH] Login failed: no user found for', email);
      res.status(401).json({ success: false, message: 'Invalid email or password' });
      return;
    }
    console.log('[AUTH] User found:', user.email, 'role:', user.role);

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      console.log('[AUTH] Login failed: password mismatch for', email);
      res.status(401).json({ success: false, message: 'Invalid email or password' });
      return;
    }
    console.log('[AUTH] Password match success for', email);

    const tokens = generateTokens(user._id.toString(), user.role);
    console.log('[AUTH] JWT generated for', email, 'role:', user.role);
    user.refreshToken = tokens.refreshToken;
    await user.save();

    setTokenCookies(res, tokens.accessToken, tokens.refreshToken);

    console.log('[AUTH] Login success, redirecting user');
    res.json({
      success: true,
      user: sanitizeUser(user),
      accessToken: tokens.accessToken,
      refreshToken: tokens.refreshToken,
    });
  } catch (error) {
    console.error('[AUTH] Login error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

export const adminLogin = async (req: Request, res: Response): Promise<void> => {
  try {
    const { email, password } = req.body;
    console.log('[ADMIN_AUTH] Login request received for email:', email);
    console.log(`[ADMIN_AUTH] Database: ${(mongoose.connection as any).db?.databaseName || mongoose.connection.name}, Collection: ${User.collection.name}`);

    if (!email || !password) {
      console.log('[ADMIN_AUTH] Login failed: email or password missing');
      res.status(400).json({ success: false, message: 'Email and password are required' });
      return;
    }

    const user = await User.findOne({ email, role: 'admin' }).select('+password');
    if (!user) {
      console.log('[ADMIN_AUTH] Login failed: no admin found for', email);
      res.status(401).json({ success: false, message: 'Invalid admin credentials' });
      return;
    }
    console.log('[ADMIN_AUTH] Admin found:', user.email, 'role:', user.role);

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      console.log('[ADMIN_AUTH] Login failed: password mismatch for', email);
      res.status(401).json({ success: false, message: 'Invalid admin credentials' });
      return;
    }
    console.log('[ADMIN_AUTH] Password match success for', email);

    const tokens = generateTokens(user._id.toString(), user.role);
    console.log('[ADMIN_AUTH] JWT generated for', email, 'role:', user.role);
    user.refreshToken = tokens.refreshToken;
    await user.save();

    setTokenCookies(res, tokens.accessToken, tokens.refreshToken);

    console.log('[ADMIN_AUTH] Login success, redirecting to admin dashboard');
    res.json({
      success: true,
      user: sanitizeUser(user),
      accessToken: tokens.accessToken,
      refreshToken: tokens.refreshToken,
    });
  } catch (error) {
    console.error('[ADMIN_AUTH] Login error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

export const logout = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    if (req.user) {
      req.user.refreshToken = undefined;
      await req.user.save();
    }
    res.clearCookie('accessToken');
    res.clearCookie('refreshToken');
    res.json({ success: true, message: 'Logged out successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

export const verifyEmail = async (req: Request, res: Response): Promise<void> => {
  try {
    const { token } = req.params;
    const user = await User.findOne({ verificationToken: token });
    if (!user) {
      res.status(400).json({ success: false, message: 'Invalid verification token' });
      return;
    }
    user.isVerified = true;
    user.verificationToken = undefined;
    await user.save();
    res.json({ success: true, message: 'Email verified successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

export const forgotPassword = async (req: Request, res: Response): Promise<void> => {
  try {
    const { email } = req.body;
    const user = await User.findOne({ email });
    if (!user) {
      res.status(404).json({ success: false, message: 'User not found' });
      return;
    }

    const resetToken = crypto.randomBytes(32).toString('hex');
    user.resetPasswordToken = crypto.createHash('sha256').update(resetToken).digest('hex');
    user.resetPasswordExpire = new Date(Date.now() + 60 * 60 * 1000);
    await user.save();

    const resetUrl = `${process.env.FRONTEND_URL || 'http://localhost:5173'}/reset-password/${resetToken}`;
    await sendEmail(email, 'Password Reset - PET Platform',
      `<h1>Password Reset Request</h1><p>Click the link to reset your password:</p><a href="${resetUrl}">${resetUrl}</a>`
    ).catch(() => {});

    res.json({ success: true, message: 'Password reset email sent' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

export const resetPassword = async (req: Request, res: Response): Promise<void> => {
  try {
    const { token } = req.params;
    const { password } = req.body;

    const hashedToken = crypto.createHash('sha256').update(token).digest('hex');
    const user = await User.findOne({
      resetPasswordToken: hashedToken,
      resetPasswordExpire: { $gt: Date.now() },
    });

    if (!user) {
      res.status(400).json({ success: false, message: 'Invalid or expired token' });
      return;
    }

    user.password = password;
    user.resetPasswordToken = undefined;
    user.resetPasswordExpire = undefined;
    await user.save();

    res.json({ success: true, message: 'Password reset successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

export const getMe = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const user = await User.findById(req.user?._id);
    if (!user) {
      res.status(404).json({ success: false, message: 'User not found' });
      return;
    }
    res.json({ success: true, user: sanitizeUser(user) });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

export const updateProfile = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const allowedFields = ['name', 'phone', 'address', 'avatar'] as const;
    const updateData: Record<string, string> = {};
    for (const field of allowedFields) {
      if (req.body[field] !== undefined) updateData[field] = req.body[field];
    }

    const user = await User.findByIdAndUpdate(req.user?._id, updateData, { new: true, runValidators: true });
    if (!user) {
      res.status(404).json({ success: false, message: 'User not found' });
      return;
    }
    res.json({ success: true, user: sanitizeUser(user) });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
};
