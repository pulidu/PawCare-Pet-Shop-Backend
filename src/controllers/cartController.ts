import { Response } from 'express';
import Cart from '../models/Cart';
import Product from '../models/Product';
import { AuthRequest } from '../middleware/auth';

const recalcCart = async (cart: any) => {
  cart.items = cart.items.filter((i: any) => i.quantity > 0);
  cart.totalPrice = cart.items.reduce((sum: number, i: any) => sum + i.price * i.quantity, 0);
  if (cart.coupon) {
    const couponDiscount = getCouponDiscount(cart.coupon);
    cart.discount = couponDiscount ? (cart.totalPrice * couponDiscount) / 100 : 0;
  } else {
    cart.discount = 0;
  }
  await cart.save();
  return cart;
};

const VALID_COUPONS: Record<string, number> = {
  PET10: 10,
  PET20: 20,
  SAVE15: 15,
  WELCOME5: 5,
};

const getCouponDiscount = (code: string): number | null => {
  return VALID_COUPONS[code.toUpperCase()] || null;
};

export const getCart = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    let cart = await Cart.findOne({ user: req.user?._id }).populate('items.product', 'name price images stock isActive').populate('savedForLater.product', 'name price images stock isActive');
    if (!cart) {
      cart = await Cart.create({ user: req.user?._id, items: [], savedForLater: [], coupon: undefined, discount: 0, totalPrice: 0 });
    }
    res.status(200).json({ success: true, data: cart });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error', error: error instanceof Error ? error.message : 'Unknown error' });
  }
};

export const addToCart = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const productId = req.body.product || req.body.productId;
    const { quantity = 1 } = req.body;

    const product = await Product.findById(productId);
    if (!product) {
      res.status(404).json({ success: false, message: 'Product not found' });
      return;
    }
    if (!product.isActive) {
      res.status(400).json({ success: false, message: 'Product is no longer available' });
      return;
    }
    if (product.stock < quantity) {
      res.status(400).json({ success: false, message: `Insufficient stock. Available: ${product.stock}` });
      return;
    }

    let cart = await Cart.findOne({ user: req.user?._id });
    if (!cart) {
      cart = await Cart.create({ user: req.user?._id, items: [], savedForLater: [], discount: 0, totalPrice: 0 });
    }

    const savedItem = cart.savedForLater.find((i) => i.product.toString() === productId);
    if (savedItem) {
      cart.savedForLater = cart.savedForLater.filter((i) => i.product.toString() !== productId);
    }

    const existingItem = cart.items.find((i) => i.product.toString() === productId);
    const newQty = existingItem ? existingItem.quantity + quantity : quantity;

    if (product.stock < newQty) {
      res.status(400).json({ success: false, message: `Insufficient stock. Available: ${product.stock}` });
      return;
    }

    const price = product.discountPrice || product.price;

    if (existingItem) {
      existingItem.quantity = newQty;
      existingItem.price = price;
    } else {
      cart.items.push({ product: product._id as any, quantity, price });
    }

    await recalcCart(cart);
    cart = await Cart.findById(cart._id).populate('items.product', 'name price images stock isActive').populate('savedForLater.product', 'name price images stock isActive');

    res.status(200).json({ success: true, data: cart });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error', error: error instanceof Error ? error.message : 'Unknown error' });
  }
};

export const updateCartItem = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { productId } = req.params;
    const { quantity } = req.body;

    const cart = await Cart.findOne({ user: req.user?._id });
    if (!cart) {
      res.status(404).json({ success: false, message: 'Cart not found' });
      return;
    }

    const item = cart.items.find((i) => i.product.toString() === productId);
    if (!item) {
      res.status(404).json({ success: false, message: 'Item not found in cart' });
      return;
    }

    if (quantity <= 0) {
      cart.items = cart.items.filter((i) => i.product.toString() !== productId);
    } else {
      const product = await Product.findById(productId);
      if (product && product.stock < quantity) {
        res.status(400).json({ success: false, message: `Insufficient stock. Available: ${product.stock}` });
        return;
      }
      item.quantity = quantity;
    }

    await recalcCart(cart);
    const updatedCart = await Cart.findById(cart._id).populate('items.product', 'name price images stock isActive').populate('savedForLater.product', 'name price images stock isActive');

    res.status(200).json({ success: true, data: updatedCart });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error', error: error instanceof Error ? error.message : 'Unknown error' });
  }
};

export const removeFromCart = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { productId } = req.params;

    const cart = await Cart.findOne({ user: req.user?._id });
    if (!cart) {
      res.status(404).json({ success: false, message: 'Cart not found' });
      return;
    }

    cart.items = cart.items.filter((i) => i.product.toString() !== productId);
    await recalcCart(cart);
    const updatedCart = await Cart.findById(cart._id).populate('items.product', 'name price images stock isActive').populate('savedForLater.product', 'name price images stock isActive');

    res.status(200).json({ success: true, data: updatedCart });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error', error: error instanceof Error ? error.message : 'Unknown error' });
  }
};

export const saveForLater = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { productId } = req.params;

    const cart = await Cart.findOne({ user: req.user?._id });
    if (!cart) {
      res.status(404).json({ success: false, message: 'Cart not found' });
      return;
    }

    const itemIndex = cart.items.findIndex((i) => i.product.toString() === productId);
    if (itemIndex === -1) {
      res.status(404).json({ success: false, message: 'Item not found in cart' });
      return;
    }

    const [item] = cart.items.splice(itemIndex, 1);
    cart.savedForLater.push(item);
    await recalcCart(cart);
    const updatedCart = await Cart.findById(cart._id).populate('items.product', 'name price images stock isActive').populate('savedForLater.product', 'name price images stock isActive');

    res.status(200).json({ success: true, data: updatedCart });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error', error: error instanceof Error ? error.message : 'Unknown error' });
  }
};

export const moveToCart = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { productId } = req.params;

    const cart = await Cart.findOne({ user: req.user?._id });
    if (!cart) {
      res.status(404).json({ success: false, message: 'Cart not found' });
      return;
    }

    const savedIndex = cart.savedForLater.findIndex((i) => i.product.toString() === productId);
    if (savedIndex === -1) {
      res.status(404).json({ success: false, message: 'Item not found in saved for later' });
      return;
    }

    const [item] = cart.savedForLater.splice(savedIndex, 1);

    const existingItem = cart.items.find((i) => i.product.toString() === productId);
    if (existingItem) {
      existingItem.quantity += item.quantity;
    } else {
      cart.items.push(item);
    }

    await recalcCart(cart);
    const updatedCart = await Cart.findById(cart._id).populate('items.product', 'name price images stock isActive').populate('savedForLater.product', 'name price images stock isActive');

    res.status(200).json({ success: true, data: updatedCart });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error', error: error instanceof Error ? error.message : 'Unknown error' });
  }
};

export const applyCoupon = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { coupon } = req.body;
    if (!coupon) {
      res.status(400).json({ success: false, message: 'Coupon code is required' });
      return;
    }

    const cart = await Cart.findOne({ user: req.user?._id });
    if (!cart) {
      res.status(404).json({ success: false, message: 'Cart not found' });
      return;
    }

    const discountPercent = getCouponDiscount(coupon);
    if (!discountPercent) {
      res.status(400).json({ success: false, message: 'Invalid coupon code' });
      return;
    }

    cart.coupon = coupon.toUpperCase();
    cart.discount = (cart.totalPrice * discountPercent) / 100;
    await cart.save();

    const updatedCart = await Cart.findById(cart._id).populate('items.product', 'name price images stock isActive').populate('savedForLater.product', 'name price images stock isActive');

    res.status(200).json({ success: true, data: updatedCart });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error', error: error instanceof Error ? error.message : 'Unknown error' });
  }
};

export const clearCart = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const cart = await Cart.findOne({ user: req.user?._id });
    if (cart) {
      cart.items = [];
      cart.savedForLater = [];
      cart.coupon = undefined;
      cart.discount = 0;
      cart.totalPrice = 0;
      await cart.save();
    }
    res.status(200).json({ success: true, message: 'Cart cleared successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error', error: error instanceof Error ? error.message : 'Unknown error' });
  }
};
