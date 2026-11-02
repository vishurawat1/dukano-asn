import rateLimit from 'express-rate-limit';

// Standard rate limiter for order lookup to mitigate ID enumeration and brute force attacks
export const lookupRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // Limit each IP to 100 lookup attempts per windowMs
  standardHeaders: true, // Return rate limit info in `RateLimit-*` headers
  legacyHeaders: false,
  message: {
    success: false,
    error: {
      code: 'RATE_LIMIT_EXCEEDED',
      message: 'Too many order lookup requests from this IP. Please try again after 15 minutes.',
    },
  },
  skip: () => process.env.NODE_ENV === 'test', // Skip in automated test suites
});
