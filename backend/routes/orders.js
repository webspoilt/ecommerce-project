const express = require('express');
const { body, query, validationResult } = require('express-validator');
const Order = require('../models/Order');
const Product = require('../models/Product');
const { auth, optionalAuth } = require('../middleware/auth');

const router = express.Router();

// @route   GET /api/orders
// @desc    Get user orders with pagination
// @access  Private
router.get('/', [auth, [
  query('page')
    .optional()
    .isInt({ min: 1 })
    .withMessage('Page must be a positive integer'),
  query('limit')
    .optional()
    .isInt({ min: 1, max: 50 })
    .withMessage('Limit must be between 1 and 50'),
  query('status')
    .optional()
    .isIn(['pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled', 'refunded', 'returned'])
    .withMessage('Invalid status')
]], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const {
      page = 1,
      limit = 10,
      status,
      sortBy = 'createdAt',
      sortOrder = 'desc'
    } = req.query;

    // Build filter
    const filter = { user: req.user.id };
    if (status) filter.status = status;

    // Calculate pagination
    const skip = (parseInt(page) - 1) * parseInt(limit);

    // Build sort object
    const sortOptions = {};
    sortOptions[sortBy] = sortOrder === 'asc' ? 1 : -1;

    // Get orders
    const orders = await Order.find(filter)
      .sort(sortOptions)
      .skip(skip)
      .limit(parseInt(limit))
      .populate('items.product', 'name images price')
      .lean();

    // Get total count
    const total = await Order.countDocuments(filter);
    const totalPages = Math.ceil(total / parseInt(limit));

    res.json({
      success: true,
      data: {
        orders,
        pagination: {
          current: parseInt(page),
          total: totalPages,
          count: orders.length,
          totalItems: total,
          hasNext: parseInt(page) < totalPages,
          hasPrev: parseInt(page) > 1
        }
      }
    });

  } catch (error) {
    console.error('Get orders error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching orders'
    });
  }
});

// @route   GET /api/orders/:id
// @desc    Get single order
// @access  Private
router.get('/:id', auth, async (req, res) => {
  try {
    const order = await Order.findOne({
      _id: req.params.id,
      user: req.user.id
    })
    .populate('items.product', 'name images price brand')
    .populate('user', 'firstName lastName email');

    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found'
      });
    }

    res.json({
      success: true,
      data: {
        order
      }
    });

  } catch (error) {
    console.error('Get order error:', error);
    
    if (error.name === 'CastError') {
      return res.status(404).json({
        success: false,
        message: 'Order not found'
      });
    }
    
    res.status(500).json({
      success: false,
      message: 'Server error while fetching order'
    });
  }
});

// @route   POST /api/orders
// @desc    Create a new order
// @access  Private
router.post('/', [auth, [
  body('items')
    .isArray({ min: 1 })
    .withMessage('Order must contain at least one item'),
  body('items.*.product')
    .isMongoId()
    .withMessage('Invalid product ID'),
  body('items.*.quantity')
    .isInt({ min: 1 })
    .withMessage('Quantity must be at least 1'),
  body('shippingAddress.firstName')
    .notEmpty()
    .withMessage('First name is required'),
  body('shippingAddress.lastName')
    .notEmpty()
    .withMessage('Last name is required'),
  body('shippingAddress.address')
    .notEmpty()
    .withMessage('Address is required'),
  body('shippingAddress.city')
    .notEmpty()
    .withMessage('City is required'),
  body('shippingAddress.state')
    .notEmpty()
    .withMessage('State is required'),
  body('shippingAddress.zipCode')
    .notEmpty()
    .withMessage('ZIP code is required'),
  body('shippingAddress.country')
    .notEmpty()
    .withMessage('Country is required'),
  body('payment.method')
    .isIn(['stripe', 'paypal', 'bank_transfer', 'cash_on_delivery'])
    .withMessage('Invalid payment method')
]], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const { items, shippingAddress, billingAddress, payment, shipping } = req.body;

    // Validate and process each item
    const orderItems = [];
    let subtotal = 0;

    for (const item of items) {
      const product = await Product.findById(item.product);
      
      if (!product) {
        return res.status(404).json({
          success: false,
          message: `Product not found: ${item.product}`
        });
      }

      if (product.status !== 'active') {
        return res.status(400).json({
          success: false,
          message: `Product is not available: ${product.name}`
        });
      }

      // Check inventory
      if (product.trackInventory && !product.allowBackorders && product.stock < item.quantity) {
        return res.status(400).json({
          success: false,
          message: `Insufficient stock for ${product.name}. Available: ${product.stock}, Requested: ${item.quantity}`
        });
      }

      // Find variant if specified
      let variant = null;
      if (item.variantId) {
        variant = product.variants.id(item.variantId);
        if (!variant) {
          return res.status(400).json({
            success: false,
            message: 'Variant not found'
          });
        }
      }

      const price = variant ? variant.price : product.price;
      const total = price * item.quantity;
      
      orderItems.push({
        product: product._id,
        variant: variant ? {
          name: variant.name,
          sku: variant.sku,
          price: variant.price,
          attributes: variant.attributes
        } : undefined,
        quantity: item.quantity,
        price,
        total
      });

      subtotal += total;
    }

    // Calculate order totals
    const taxRate = 0.08; // 8% tax rate
    const tax = Math.round(subtotal * taxRate * 100) / 100;
    const shippingCost = shipping?.cost || (subtotal > 50 ? 0 : 9.99); // Free shipping over $50
    const total = subtotal + tax + shippingCost;

    // Create order
    const order = new Order({
      user: req.user.id,
      items: orderItems,
      pricing: {
        subtotal,
        tax,
        taxRate,
        shipping: shippingCost,
        total,
        currency: 'USD'
      },
      shipping: {
        method: shipping?.method || 'standard',
        cost: shippingCost,
        ...shipping
      },
      billing: {
        firstName: billingAddress?.firstName || shippingAddress.firstName,
        lastName: billingAddress?.lastName || shippingAddress.lastName,
        company: billingAddress?.company,
        address: billingAddress?.address || shippingAddress.address,
        apartment: billingAddress?.apartment || shippingAddress.apartment,
        city: billingAddress?.city || shippingAddress.city,
        state: billingAddress?.state || shippingAddress.state,
        zipCode: billingAddress?.zipCode || shippingAddress.zipCode,
        country: billingAddress?.country || shippingAddress.country,
        phone: billingAddress?.phone || shippingAddress.phone,
        email: req.user.email
      },
      shippingAddress: {
        firstName: shippingAddress.firstName,
        lastName: shippingAddress.lastName,
        company: shippingAddress.company,
        address: shippingAddress.address,
        apartment: shippingAddress.apartment,
        city: shippingAddress.city,
        state: shippingAddress.state,
        zipCode: shippingAddress.zipCode,
        country: shippingAddress.country,
        phone: shippingAddress.phone
      },
      payment: {
        method: payment.method,
        status: payment.method === 'cash_on_delivery' ? 'pending' : 'pending',
        ...payment
      },
      status: 'pending',
      metadata: {
        source: 'web',
        userAgent: req.get('User-Agent'),
        ip: req.ip
      }
    });

    await order.save();

    await order.populate('items.product', 'name images price brand');
    await order.populate('user', 'firstName lastName email');

    res.status(201).json({
      success: true,
      message: 'Order created successfully',
      data: {
        order
      }
    });

  } catch (error) {
    console.error('Create order error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while creating order'
    });
  }
});

// @route   PUT /api/orders/:id/cancel
// @desc    Cancel an order
// @access  Private
router.put('/:id/cancel', [auth, [
  body('reason')
    .optional()
    .trim()
    .isLength({ max: 500 })
    .withMessage('Reason cannot exceed 500 characters')
]], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const order = await Order.findOne({
      _id: req.params.id,
      user: req.user.id
    });

    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found'
      });
    }

    if (!order.canBeCancelled) {
      return res.status(400).json({
        success: false,
        message: 'Order cannot be cancelled at this time'
      });
    }

    const reason = req.body.reason || 'Cancelled by customer';
    order.addStatusChange('cancelled', reason, req.user.id);
    
    if (order.payment.status === 'paid') {
      order.payment.status = 'refunded';
    }

    await order.save();

    res.json({
      success: true,
      message: 'Order cancelled successfully',
      data: {
        order
      }
    });

  } catch (error) {
    console.error('Cancel order error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while cancelling order'
    });
  }
});

// @route   GET /api/orders/stats/summary
// @desc    Get order statistics
// @access  Private
router.get('/stats/summary', auth, async (req, res) => {
  try {
    const { timeframe = '30d' } = req.query;
    
    const stats = await Order.getStats(timeframe);
    
    // Get additional stats
    const [
      totalOrders,
      pendingOrders,
      processingOrders,
      shippedOrders
    ] = await Promise.all([
      Order.countDocuments({ user: req.user.id }),
      Order.countDocuments({ user: req.user.id, status: 'pending' }),
      Order.countDocuments({ user: req.user.id, status: 'processing' }),
      Order.countDocuments({ user: req.user.id, status: 'shipped' })
    ]);

    res.json({
      success: true,
      data: {
        summary: {
          total: totalOrders,
          pending: pendingOrders,
          processing: processingOrders,
          shipped: shippedOrders
        },
        analytics: stats[0] || {
          totalOrders: 0,
          totalRevenue: 0,
          avgOrderValue: 0,
          paidOrders: 0
        }
      }
    });

  } catch (error) {
    console.error('Get order stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching order statistics'
    });
  }
});

// @route   POST /api/orders/validate
// @desc    Validate order before creation
// @access  Private
router.post('/validate', [auth, [
  body('items')
    .isArray({ min: 1 })
    .withMessage('Items array is required')
]], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const { items } = req.body;
    const validationResults = [];
    let isValid = true;

    for (const item of items) {
      const product = await Product.findById(item.product);
      
      if (!product) {
        validationResults.push({
          productId: item.product,
          valid: false,
          message: 'Product not found'
        });
        isValid = false;
        continue;
      }

      if (product.status !== 'active') {
        validationResults.push({
          productId: item.product,
          valid: false,
          message: 'Product is not available'
        });
        isValid = false;
        continue;
      }

      // Check stock
      if (product.trackInventory && !product.allowBackorders) {
        if (product.stock < item.quantity) {
          validationResults.push({
            productId: item.product,
            valid: false,
            message: `Insufficient stock. Available: ${product.stock}, Requested: ${item.quantity}`
          });
          isValid = false;
          continue;
        }
      }

      validationResults.push({
        productId: item.product,
        productName: product.name,
        available: true,
        stock: product.stock,
        price: product.price,
        maxQuantity: product.allowBackorders ? null : Math.min(product.stock, 50) // Max 50 items per order
      });
    }

    res.json({
      success: true,
      data: {
        isValid,
        results: validationResults
      }
    });

  } catch (error) {
    console.error('Validate order error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while validating order'
    });
  }
});

module.exports = router;