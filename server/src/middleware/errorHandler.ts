import { Request, Response, NextFunction } from 'express';
import { ZodError } from 'zod';
import { OrderNotFoundError, OrderVerificationError, ValidationError } from '../services/orderService.js';

export function errorHandler(
  err: any,
  req: Request,
  res: Response,
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  next: NextFunction
) {
  // Handle Zod validation errors
  if (err instanceof ZodError) {
    const fieldErrors: Record<string, string> = {};
    err.errors.forEach((e) => {
      const field = e.path.join('.') || 'body';
      fieldErrors[field] = e.message;
    });

    return res.status(400).json({
      success: false,
      error: {
        code: 'VALIDATION_ERROR',
        message: 'Invalid input parameters.',
        details: fieldErrors,
      },
    });
  }

  // Handle custom validation error
  if (err instanceof ValidationError) {
    return res.status(400).json({
      success: false,
      error: {
        code: 'VALIDATION_ERROR',
        message: err.message,
        details: err.details,
      },
    });
  }

  // Handle Order Not Found
  if (err instanceof OrderNotFoundError) {
    return res.status(404).json({
      success: false,
      error: {
        code: 'ORDER_NOT_FOUND',
        message: `Order "${err.orderId}" could not be found. Please check your order ID and try again.`,
        orderId: err.orderId,
      },
    });
  }

  // Handle Verification Failed
  if (err instanceof OrderVerificationError) {
    return res.status(403).json({
      success: false,
      error: {
        code: 'VERIFICATION_FAILED',
        message: err.message,
      },
    });
  }

  // Generic internal server error
  console.error('Unhandled server error:', err);
  return res.status(500).json({
    success: false,
    error: {
      code: 'INTERNAL_SERVER_ERROR',
      message: 'An unexpected error occurred while processing your request. Please try again shortly.',
      details: process.env.NODE_ENV === 'development' ? err.message : undefined,
    },
  });
}
