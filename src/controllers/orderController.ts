import { Request, Response } from 'express';
import Order from '../models/Order';
import Cart from '../models/Cart';
import Product from '../models/Product';
import Notification from '../models/Notification';
import { AuthRequest } from '../middleware/auth';

export const createOrder = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { shippingAddress, paymentMethod } = req.body;

    const cart = await Cart.findOne({ user: req.user?._id });
    if (!cart || cart.items.length === 0) {
      res.status(400).json({ success: false, message: 'Cart is empty' });
      return;
    }

    for (const item of cart.items) {
      const product = await Product.findById(item.product);
      if (!product) {
        res.status(404).json({ success: false, message: 'Product not found' });
        return;
      }
      if (!product.isActive) {
        res.status(400).json({ success: false, message: `${product.name} is no longer available` });
        return;
      }
      if (product.stock < item.quantity) {
        res.status(400).json({ success: false, message: `Insufficient stock for ${product.name}. Available: ${product.stock}` });
        return;
      }
    }

    for (const item of cart.items) {
      await Product.findByIdAndUpdate(item.product, { $inc: { stock: -item.quantity } });
    }

    const subtotal = cart.totalPrice;
    const tax = parseFloat((subtotal * 0.08).toFixed(2));
    const shippingCost = subtotal > 100 ? 0 : 9.99;
    const total = parseFloat((subtotal + tax + shippingCost - (cart.discount || 0)).toFixed(2));

    const order = await Order.create({
      user: req.user?._id,
      items: await Promise.all(cart.items.map(async (item) => {
        const product = await Product.findById(item.product);
        return {
          product: item.product,
          name: product?.name || 'Unknown',
          quantity: item.quantity,
          price: item.price,
          image: (product?.images && product.images[0]) || '',
        };
      })),
      shippingAddress,
      paymentMethod: paymentMethod || 'cod',
      subtotal,
      tax,
      shippingCost,
      discount: cart.discount || 0,
      total,
    });

    await Notification.create({
      user: req.user?._id,
      title: 'Order Placed',
      message: `Your order has been placed successfully. Total: $${total.toFixed(2)}`,
      type: 'order',
    });

    cart.items = [];
    cart.coupon = undefined;
    cart.discount = 0;
    cart.totalPrice = 0;
    await cart.save();

    res.status(201).json({ success: true, data: order });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error', error: error instanceof Error ? error.message : 'Unknown error' });
  }
};

export const getOrders = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 10;
    const skip = (page - 1) * limit;
    const { status } = req.query;

    const filter: any = { user: req.user?._id };
    if (status) filter.status = status;

    const [orders, total] = await Promise.all([
      Order.find(filter).populate('items.product').sort({ createdAt: -1 }).skip(skip).limit(limit),
      Order.countDocuments(filter),
    ]);

    res.status(200).json({
      success: true,
      data: orders,
      pagination: { page, limit, total, pages: Math.ceil(total / limit) },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error', error: error instanceof Error ? error.message : 'Unknown error' });
  }
};

export const getOrderById = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const order = await Order.findById(req.params.id).populate('items.product');
    if (!order) {
      res.status(404).json({ success: false, message: 'Order not found' });
      return;
    }
    if (order.user.toString() !== req.user?._id?.toString() && req.user?.role !== 'admin') {
      res.status(403).json({ success: false, message: 'Not authorized to access this order' });
      return;
    }
    res.status(200).json({ success: true, data: order });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error', error: error instanceof Error ? error.message : 'Unknown error' });
  }
};

export const getAllOrders = async (req: Request, res: Response): Promise<void> => {
  try {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 10;
    const skip = (page - 1) * limit;
    const { status, search } = req.query;

    const filter: any = {};
    if (status) filter.status = status;
    if (search) {
      filter.$or = [
        { 'items.name': { $regex: search, $options: 'i' } },
      ];
    }

    const [orders, total] = await Promise.all([
      Order.find(filter)
        .populate('user', 'name email')
        .populate('items.product')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),
      Order.countDocuments(filter),
    ]);

    res.status(200).json({
      success: true,
      data: orders,
      pagination: { page, limit, total, pages: Math.ceil(total / limit) },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error', error: error instanceof Error ? error.message : 'Unknown error' });
  }
};

export const updateOrderStatus = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { status } = req.body;
    const validStatuses = ['pending', 'processing', 'shipped', 'delivered', 'cancelled'];
    if (!validStatuses.includes(status)) {
      res.status(400).json({ success: false, message: 'Invalid status value' });
      return;
    }

    const order = await Order.findById(req.params.id);
    if (!order) {
      res.status(404).json({ success: false, message: 'Order not found' });
      return;
    }

    order.status = status;
    if (status === 'delivered') {
      order.isPaid = true;
      order.deliveredAt = new Date();
    }
    await order.save();

    await Notification.create({
      user: order.user,
      title: 'Order Updated',
      message: `Your order status has been updated to ${status}.`,
      type: 'order',
    });

    res.status(200).json({ success: true, data: order });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error', error: error instanceof Error ? error.message : 'Unknown error' });
  }
};

export const cancelOrder = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const order = await Order.findById(req.params.id);
    if (!order) {
      res.status(404).json({ success: false, message: 'Order not found' });
      return;
    }

    const isOwner = order.user.toString() === req.user?._id?.toString();
    const isAdmin = req.user?.role === 'admin';

    if (!isOwner && !isAdmin) {
      res.status(403).json({ success: false, message: 'Not authorized to cancel this order' });
      return;
    }

    if (!['pending', 'processing'].includes(order.status)) {
      res.status(400).json({ success: false, message: 'Order cannot be cancelled at this stage' });
      return;
    }

    for (const item of order.items) {
      await Product.findByIdAndUpdate(item.product, { $inc: { stock: item.quantity } });
    }

    order.status = 'cancelled';
    await order.save();

    await Notification.create({
      user: order.user,
      title: 'Order Cancelled',
      message: 'Your order has been cancelled.',
      type: 'order',
    });

    res.status(200).json({ success: true, data: order });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error', error: error instanceof Error ? error.message : 'Unknown error' });
  }
};
