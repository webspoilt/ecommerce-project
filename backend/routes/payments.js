const express = require('express');
const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);
const { body, validationResult } = require('express-validator');
const Order = require('../models/Order');
const { auth } = require('../middleware/auth');

const router = express.Router();

// @route   POST /api/payments/create-intent
// @desc    Create payment intent for Stripe
// @access  Private
router.post('/create-intent', [auth, [
  body('orderId')
    .isMongoId()
    .withMessage('Invalid order ID'),
  body('amount')
    .isInt({ min: 50 }) // Minimum $0.50 in cents
    .withMessage('Amount must be at least 50 cents'),
  body('currency')
    .optional()
    .isIn(['usd', 'eur', 'gbp'])
    .withMessage('Invalid currency')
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

    const { orderId, amount, currency = 'usd' } = req.body;

    // Verify the order exists and belongs to the user
    const order = await Order.findOne({
      _id: orderId,
      user: req.user.id
    });

    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found'
      });
    }

    if (order.payment.status === 'paid') {
      return res.status(400).json({
        success: false,
        message: 'Order has already been paid'
      });
    }

    // Verify amount matches order total
    const orderAmount = Math.round(order.pricing.total * 100); // Convert to cents
    if (amount !== orderAmount) {
      return res.status(400).json({
        success: false,
        message: 'Payment amount does not match order total'
      });
    }

    // Create payment intent
    const paymentIntent = await stripe.paymentIntents.create({
      amount: amount,
      currency: currency,
      metadata: {
        orderId: order._id.toString(),
        userId: req.user.id,
        email: req.user.email
      },
      description: `Order #${order.orderNumber}`,
      receipt_email: req.user.email,
      automatic_payment_methods: {
        enabled: true,
      },
    });

    // Update order with payment intent ID
    order.payment.paymentIntentId = paymentIntent.id;
    await order.save();

    res.json({
      success: true,
      data: {
        clientSecret: paymentIntent.client_secret,
        paymentIntentId: paymentIntent.id,
        amount: amount,
        currency: currency
      }
    });

  } catch (error) {
    console.error('Create payment intent error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to create payment intent'
    });
  }
});

// @route   POST /api/payments/confirm
// @desc    Confirm payment and update order
// @access  Private
router.post('/confirm', [auth, [
  body('orderId')
    .isMongoId()
    .withMessage('Invalid order ID'),
  body('paymentIntentId')
    .notEmpty()
    .withMessage('Payment intent ID is required')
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

    const { orderId, paymentIntentId } = req.body;

    // Retrieve payment intent from Stripe
    const paymentIntent = await stripe.paymentIntents.retrieve(paymentIntentId);

    if (paymentIntent.status !== 'succeeded') {
      return res.status(400).json({
        success: false,
        message: 'Payment has not been completed'
      });
    }

    // Verify the order
    const order = await Order.findOne({
      _id: orderId,
      user: req.user.id
    });

    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found'
      });
    }

    if (order.payment.status === 'paid') {
      return res.status(400).json({
        success: false,
        message: 'Order has already been paid'
      });
    }

    // Verify payment intent belongs to this order
    if (order.payment.paymentIntentId !== paymentIntentId) {
      return res.status(400).json({
        success: false,
        message: 'Payment intent does not match order'
      });
    }

    // Update order status
    order.payment.status = 'paid';
    order.payment.paidAt = new Date();
    order.payment.transactionId = paymentIntent.id;
    order.payment.paymentDetails = {
      stripePaymentIntentId: paymentIntent.id,
      amount: paymentIntent.amount / 100,
      currency: paymentIntent.currency,
      created: new Date(paymentIntent.created * 1000)
    };

    // Update order status
    order.addStatusChange('confirmed', 'Payment confirmed via Stripe', req.user.id);

    await order.save();

    // TODO: Send confirmation email
    // TODO: Reduce inventory
    // TODO: Send order to fulfillment

    res.json({
      success: true,
      message: 'Payment confirmed successfully',
      data: {
        order: {
          id: order._id,
          orderNumber: order.orderNumber,
          status: order.status,
          total: order.pricing.total,
          paymentStatus: order.payment.status
        }
      }
    });

  } catch (error) {
    console.error('Confirm payment error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to confirm payment'
    });
  }
});

// @route   POST /api/payments/webhook
// @desc    Handle Stripe webhooks
// @access  Public (but secured with webhook signature)
router.post('/webhook', express.raw({ type: 'application/json' }), async (req, res) => {
  const sig = req.headers['stripe-signature'];
  let event;

  try {
    event = stripe.webhooks.constructEvent(
      req.body,
      sig,
      process.env.STRIPE_WEBHOOK_SECRET
    );
  } catch (err) {
    console.error('Webhook signature verification failed:', err.message);
    return res.status(400).send(`Webhook Error: ${err.message}`);
  }

  try {
    switch (event.type) {
      case 'payment_intent.succeeded':
        await handlePaymentSucceeded(event.data.object);
        break;
      
      case 'payment_intent.payment_failed':
        await handlePaymentFailed(event.data.object);
        break;
      
      case 'charge.dispute.created':
        await handleDisputeCreated(event.data.object);
        break;
      
      default:
        console.log(`Unhandled event type ${event.type}`);
    }

    res.json({ received: true });
  } catch (error) {
    console.error('Webhook processing error:', error);
    res.status(500).json({ error: 'Webhook processing failed' });
  }
});

// Handle successful payment
async function handlePaymentSucceeded(paymentIntent) {
  try {
    const order = await Order.findOne({
      'payment.paymentIntentId': paymentIntent.id
    }).populate('user');

    if (!order) {
      console.error('Order not found for payment intent:', paymentIntent.id);
      return;
    }

    if (order.payment.status === 'paid') {
      console.log('Order already marked as paid:', order._id);
      return;
    }

    // Update order
    order.payment.status = 'paid';
    order.payment.paidAt = new Date();
    order.payment.transactionId = paymentIntent.id;
    order.payment.paymentDetails = {
      stripePaymentIntentId: paymentIntent.id,
      amount: paymentIntent.amount / 100,
      currency: paymentIntent.currency,
      created: new Date(paymentIntent.created * 1000)
    };

    order.addStatusChange('confirmed', 'Payment confirmed via webhook', null);

    await order.save();

    console.log('Order payment confirmed:', order.orderNumber);
  } catch (error) {
    console.error('Error handling payment success:', error);
  }
}

// Handle failed payment
async function handlePaymentFailed(paymentIntent) {
  try {
    const order = await Order.findOne({
      'payment.paymentIntentId': paymentIntent.id
    }).populate('user');

    if (!order) {
      console.error('Order not found for failed payment:', paymentIntent.id);
      return;
    }

    // Update order
    order.payment.status = 'failed';
    order.payment.paymentDetails = {
      stripePaymentIntentId: paymentIntent.id,
      failureReason: paymentIntent.last_payment_error?.message
    };

    order.addStatusChange('cancelled', 'Payment failed', null);

    await order.save();

    console.log('Order payment failed:', order.orderNumber);
  } catch (error) {
    console.error('Error handling payment failure:', error);
  }
}

// Handle dispute created
async function handleDisputeCreated(charge) {
  try {
    console.log('Dispute created for charge:', charge.id);
    
    // TODO: Implement dispute handling
    // - Notify admin
    // - Update order status
    // - Send notifications
    
  } catch (error) {
    console.error('Error handling dispute:', error);
  }
}

// @route   POST /api/payments/refund
// @desc    Process a refund
// @access  Private (Admin only)
router.post('/refund', [auth, [
  body('orderId')
    .isMongoId()
    .withMessage('Invalid order ID'),
  body('amount')
    .optional()
    .isInt({ min: 1 })
    .withMessage('Refund amount must be a positive integer (in cents)'),
  body('reason')
    .optional()
    .isIn(['duplicate', 'fraudulent', 'requested_by_customer'])
    .withMessage('Invalid refund reason')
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

    // Only allow refunds for admin users
    if (req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Access denied. Admin role required.'
      });
    }

    const { orderId, amount, reason = 'requested_by_customer' } = req.body;

    const order = await Order.findById(orderId);
    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found'
      });
    }

    if (order.payment.status !== 'paid') {
      return res.status(400).json({
        success: false,
        message: 'Order is not paid'
      });
    }

    if (!order.payment.transactionId) {
      return res.status(400).json({
        success: false,
        message: 'No transaction ID found for refund'
      });
    }

    // Create refund in Stripe
    const refundData = {
      payment_intent: order.payment.transactionId,
      reason: reason
    };

    if (amount) {
      refundData.amount = amount;
    }

    const refund = await stripe.refunds.create(refundData);

    // Update order
    const refundAmount = refund.amount / 100; // Convert from cents
    order.payment.status = refundAmount >= order.pricing.total ? 'refunded' : 'partially_refunded';
    order.payment.refundedAt = new Date();
    order.payment.refundAmount = (order.payment.refundAmount || 0) + refundAmount;

    if (refundAmount >= order.pricing.total) {
      order.addStatusChange('refunded', `Refund of $${refundAmount.toFixed(2)} processed`, req.user.id);
    }

    await order.save();

    res.json({
      success: true,
      message: 'Refund processed successfully',
      data: {
        refund: {
          id: refund.id,
          amount: refundAmount,
          currency: refund.currency,
          reason: refund.reason,
          status: refund.status
        },
        order: {
          id: order._id,
          orderNumber: order.orderNumber,
          paymentStatus: order.payment.status,
          refundAmount: order.payment.refundAmount
        }
      }
    });

  } catch (error) {
    console.error('Process refund error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to process refund'
    });
  }
});

// @route   GET /api/payments/methods
// @desc    Get available payment methods
// @access  Public
router.get('/methods', (req, res) => {
  res.json({
    success: true,
    data: {
      paymentMethods: [
        {
          id: 'stripe',
          name: 'Credit/Debit Card',
          description: 'Pay securely with your credit or debit card',
          icon: 'credit-card',
          enabled: true
        },
        {
          id: 'paypal',
          name: 'PayPal',
          description: 'Pay with your PayPal account',
          icon: 'paypal',
          enabled: false // Will be implemented later
        },
        {
          id: 'cash_on_delivery',
          name: 'Cash on Delivery',
          description: 'Pay when your order is delivered',
          icon: 'cash',
          enabled: true
        }
      ]
    }
  });
});

// @route   POST /api/payments/validate
// @desc    Validate payment method
// @access  Private
router.post('/validate', [auth, [
  body('paymentMethodId')
    .notEmpty()
    .withMessage('Payment method ID is required'),
  body('amount')
    .isInt({ min: 50 })
    .withMessage('Amount must be at least 50 cents')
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

    const { paymentMethodId, amount } = req.body;

    // Validate payment method
    const validMethods = ['stripe', 'paypal', 'bank_transfer', 'cash_on_delivery'];
    if (!validMethods.includes(paymentMethodId)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid payment method'
      });
    }

    // For Stripe, validate that the payment method exists
    if (paymentMethodId === 'stripe') {
      // In a real implementation, you might want to validate Stripe payment methods here
      // For now, just return success if amount is valid
    }

    res.json({
      success: true,
      data: {
        valid: true,
        paymentMethod: paymentMethodId,
        amount: amount,
        currency: 'usd'
      }
    });

  } catch (error) {
    console.error('Validate payment error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to validate payment method'
    });
  }
});

module.exports = router;