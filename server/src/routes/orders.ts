import { Router, Request, Response, NextFunction, RequestHandler } from 'express';
import { z } from 'zod';
import { orderService, orderEventEmitter } from '../services/orderService.js';
import { lookupRateLimiter } from '../middleware/rateLimiter.js';
import { db } from '../db/index.js';


export const ordersRouter = Router();

// This repository is an interactive demo, not a production order-management API.
// Keep state-changing demo endpoints disabled in production and opt in locally.
const demoMutationGuard: RequestHandler = (_req, res, next) => {
  if (process.env.NODE_ENV === 'test') return next();

  if (process.env.NODE_ENV === 'production' || process.env.DEMO_MUTATIONS_ENABLED !== 'true') {
    res.status(403).json({
      success: false,
      error: {
        code: 'DEMO_MUTATIONS_DISABLED',
        message: 'State-changing demo endpoints are disabled in production.',
      },
    });
    return;
  }

  next();
};

const lookupSchema = z.object({
  orderId: z
    .string({ required_error: 'Order ID is required' })
    .trim()
    .min(3, 'Order ID must be at least 3 characters')
    .max(50, 'Order ID must not exceed 50 characters'),
  verificationValue: z
    .string({ required_error: 'Verification value is required' })
    .trim()
    .min(2, 'Please enter a valid email, phone number, or ZIP code')
    .max(100, 'Verification input is too long'),
  verificationType: z.enum(['email', 'phone', 'postalCode', 'auto']).optional().default('auto'),
});

const createOrderSchema = z.object({
  customerName: z.string().min(2, 'Name is required'),
  customerEmail: z.string().email('Invalid email address'),
  customerPhone: z.string().min(7, 'Invalid phone number'),
  street: z.string().min(3, 'Street address is required'),
  city: z.string().min(2, 'City is required'),
  state: z.string().min(2, 'State is required'),
  postalCode: z.string().min(3, 'Postal code is required'),
  country: z.string().optional().default('United States'),
  items: z.array(
    z.object({
      name: z.string().min(1, 'Item name is required'),
      quantity: z.number().int().positive().default(1),
      unitPrice: z.number().positive(),
      imageUrl: z.string().optional(),
      variant: z.string().optional(),
    })
  ).min(1, 'At least one item is required'),
  initialStatus: z.enum(['pending', 'confirmed', 'preparing', 'dispatched', 'delivered']).optional().default('pending'),
  carrier: z.string().optional(),
});

const feedbackSchema = z.object({
  rating: z.number().int().min(1).max(5),
  tags: z.array(z.string()).optional(),
  tipAmount: z.number().nonnegative().optional(),
  comment: z.string().max(1000).optional(),
});

const returnSchema = z.object({
  reason: z.string().min(3).max(500),
  items: z.array(z.string()).optional(),
});

const statusUpdateSchema = z.object({
  status: z.enum(['pending', 'confirmed', 'preparing', 'dispatched', 'delivered', 'cancelled']),
  note: z.string().max(500).optional(),
  location: z.string().max(200).optional(),
});

// GET /api/orders/directory or /api/demo-orders: Returns list of verified orders for instant lookup
const handleGetDirectory = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const orders = await orderService.getDemoOrders();
    res.json({
      success: true,
      data: orders,
    });
  } catch (err) {
    next(err);
  }
};

ordersRouter.get('/orders/directory', handleGetDirectory);
ordersRouter.get('/demo-orders', handleGetDirectory);

// POST /api/orders/lookup: Customer-facing order verification & lookup endpoint
ordersRouter.post('/orders/lookup', lookupRateLimiter, async (req: Request, res: Response, next: NextFunction) => {
  try {
    if (req.headers['x-simulate-error'] === '500' || req.query.simulateError === 'true') {
      throw new Error('Simulated upstream server error (500) triggered for QA testing.');
    }

    const delayMs = parseInt((req.headers['x-delay-ms'] as string) || (req.query.delay as string) || '0', 10);
    if (delayMs > 0 && delayMs <= 5000) {
      await new Promise((resolve) => setTimeout(resolve, delayMs));
    }

    const validated = lookupSchema.parse(req.body);
    const order = await orderService.lookupOrder(validated);

    res.json({
      success: true,
      data: order,
    });
  } catch (err) {
    next(err);
  }
});

// POST /api/orders: Create a new custom order dynamically
ordersRouter.post('/orders', demoMutationGuard, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const validated = createOrderSchema.parse(req.body);
    const newOrder = await orderService.createCustomOrder(validated);
    res.status(201).json({
      success: true,
      data: newOrder,
    });
  } catch (err) {
    next(err);
  }
});

// POST /api/orders/:orderId/advance: Advance order to next milestone
ordersRouter.post('/orders/:orderId/advance', demoMutationGuard, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const orderId = String(req.params.orderId);
    const updated = await orderService.advanceOrderStage(orderId);
    res.json({
      success: true,
      data: updated,
      message: `Order advanced to ${updated.status.toUpperCase()}`,
    });
  } catch (err) {
    next(err);
  }
});

// PATCH /api/orders/:orderId/status: Explicitly update status
ordersRouter.patch('/orders/:orderId/status', demoMutationGuard, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const orderId = String(req.params.orderId);
    const parsed = statusUpdateSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({
        success: false,
        error: {
          code: 'VALIDATION_ERROR',
          message: parsed.error.issues[0]?.message || 'Invalid status update payload',
        },
      });
    }
    const updated = await orderService.updateOrderStatus(
      orderId,
      parsed.data.status,
      parsed.data.note,
      parsed.data.location
    );
    res.json({
      success: true,
      data: updated,
    });
  } catch (err) {
    next(err);
  }
});

// PATCH /api/orders/:orderId/instructions: Update delivery instructions dynamically
ordersRouter.patch('/orders/:orderId/instructions', demoMutationGuard, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const orderId = String(req.params.orderId);
    const { instructions } = req.body;
    if (typeof instructions !== 'string') {
      return res.status(400).json({ success: false, error: { code: 'VALIDATION_ERROR', message: 'Instructions must be a string' } });
    }
    const updated = await orderService.updateDeliveryInstructions(orderId, instructions);
    res.json({
      success: true,
      data: updated,
      message: 'Delivery instructions updated successfully.',
    });
  } catch (err) {
    next(err);
  }
});

// POST /api/orders/:orderId/cancel: Cancel an order
ordersRouter.post('/orders/:orderId/cancel', demoMutationGuard, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const orderId = String(req.params.orderId);
    const { reason } = req.body;
    const updated = await orderService.cancelOrder(orderId, reason);
    res.json({
      success: true,
      data: updated,
      message: 'Order cancelled successfully.',
    });
  } catch (err) {
    next(err);
  }
});

// POST /api/orders/:orderId/reset: Reset a demo order back to baseline
ordersRouter.post('/orders/:orderId/reset', demoMutationGuard, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const orderId = String(req.params.orderId);
    const reset = await orderService.resetOrder(orderId);
    res.json({
      success: true,
      data: reset,
      message: 'Order reset to initial state.',
    });
  } catch (err) {
    next(err);
  }
});

// POST /api/orders/:orderId/feedback: Submit customer delivery review & driver tip
ordersRouter.post('/orders/:orderId/feedback', demoMutationGuard, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const orderId = String(req.params.orderId);
    const validated = feedbackSchema.parse(req.body);
    const updated = await orderService.submitFeedback(orderId, validated);
    res.json({
      success: true,
      data: updated,
      message: 'Delivery feedback recorded successfully.',
    });
  } catch (err) {
    next(err);
  }
});

// POST /api/orders/:orderId/return: Initiate customer return merchandise authorization (RMA)
ordersRouter.post('/orders/:orderId/return', demoMutationGuard, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const orderId = String(req.params.orderId);
    const validated = returnSchema.parse(req.body);
    const updated = await orderService.requestReturn(orderId, validated);
    res.json({
      success: true,
      data: updated,
      message: 'Return authorization created successfully.',
    });
  } catch (err) {
    next(err);
  }
});

// GET /api/orders/:orderId/stream: Server-Sent Events (SSE) for real-time live updates
ordersRouter.get('/orders/:orderId/stream', async (req: Request, res: Response) => {
  const orderId = String(req.params.orderId).toUpperCase();
  const order = await orderService.getOrder(orderId);

  if (!order) {
    return res.status(404).json({ success: false, error: { code: 'ORDER_NOT_FOUND', message: 'Order not found' } });
  }

  // Set SSE headers
  res.writeHead(200, {
    'Content-Type': 'text/event-stream',
    'Cache-Control': 'no-cache, no-transform',
    Connection: 'keep-alive',
    'Access-Control-Allow-Origin': '*',
  });

  // Send initial data
  res.write(`data: ${JSON.stringify({ type: 'initial', data: order })}\n\n`);

  // Listener for dynamic updates
  const onUpdate = (updatedOrder: any) => {
    res.write(`data: ${JSON.stringify({ type: 'status_update', data: updatedOrder })}\n\n`);
  };

  orderEventEmitter.on(`order_${orderId}`, onUpdate);

  // Keep-alive heartbeat every 20 seconds
  const heartbeat = setInterval(() => {
    res.write(`: ping\n\n`);
  }, 20000);

  req.on('close', () => {
    clearInterval(heartbeat);
    orderEventEmitter.off(`order_${orderId}`, onUpdate);
    res.end();
  });
});

// GET /api/orders/:orderId: Direct order retrieval
ordersRouter.get('/orders/:orderId', async (req: Request, res: Response, next: NextFunction) => {
  try {
    if (req.query.simulateError === 'true') {
      throw new Error('Simulated upstream server error (500) triggered for QA testing.');
    }

    const orderId = String(req.params.orderId);
    const { verify, type } = req.query;

    if (verify && typeof verify === 'string') {
      const order = await orderService.lookupOrder({
        orderId,
        verificationValue: verify,
        verificationType: (type as any) || 'auto',
      });
      return res.json({ success: true, data: order });
    }

    const order = await orderService.getOrder(orderId);
    if (!order) {
      return res.status(404).json({
        success: false,
        error: {
          code: 'ORDER_NOT_FOUND',
          message: `Order "${orderId}" could not be found.`,
          orderId,
        },
      });
    }

    res.json({
      success: true,
      data: order,
    });
  } catch (err) {
    next(err);
  }
});

// GET /api/health: Health check endpoint
ordersRouter.get('/health', async (req: Request, res: Response) => {
  const isPgActive = await db.isPostgresActive();
  res.json({
    status: 'healthy',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    database: {
      driver: isPgActive ? 'PostgreSQL' : 'In-Memory Repository',
      status: 'connected',
    },
    version: '1.1.0',
  });
});
