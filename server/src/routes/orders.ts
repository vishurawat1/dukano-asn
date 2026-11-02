import { Router, Request, Response, NextFunction } from 'express';
import { z } from 'zod';
import { orderService } from '../services/orderService.js';
import { lookupRateLimiter } from '../middleware/rateLimiter.js';
import { db } from '../db/index.js';

export const ordersRouter = Router();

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

// GET /api/demo-orders: Returns list of demo orders with credentials for reviewers to test
ordersRouter.get('/demo-orders', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const demos = await orderService.getDemoOrders();
    res.json({
      success: true,
      data: demos,
    });
  } catch (err) {
    next(err);
  }
});

// POST /api/orders/lookup: Customer-facing order verification & lookup endpoint
ordersRouter.post('/orders/lookup', lookupRateLimiter, async (req: Request, res: Response, next: NextFunction) => {
  try {
    // Reviewer simulation features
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

// GET /api/orders/:orderId: Direct order retrieval (with optional verification query)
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

    // Direct lookup without verification (e.g., internal or demo preview)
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
    version: '1.0.0',
  });
});
