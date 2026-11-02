import { describe, it, expect } from 'vitest';
import request from 'supertest';
import { app } from '../app.js';

describe('Dukanoo Order Tracking API Suite', () => {
  describe('GET /api/health', () => {
    it('should return health status 200 with database metadata', async () => {
      const res = await request(app).get('/api/health');
      expect(res.status).toBe(200);
      expect(res.body.status).toBe('healthy');
      expect(res.body.database).toBeDefined();
    });
  });

  describe('GET /api/demo-orders', () => {
    it('should return the list of demo orders with verification hints', async () => {
      const res = await request(app).get('/api/demo-orders');
      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(Array.isArray(res.body.data)).toBe(true);
      expect(res.body.data.length).toBeGreaterThanOrEqual(5);

      const deliveredOrder = res.body.data.find((o: any) => o.orderId === 'ORD-7821-DEL');
      expect(deliveredOrder).toBeDefined();
      expect(deliveredOrder.status).toBe('delivered');
      expect(deliveredOrder.email).toBe('sarah.jenkins@example.com');
    });
  });

  describe('POST /api/orders/lookup - Success Scenarios', () => {
    it('should look up an order successfully using valid Order ID and Email', async () => {
      const res = await request(app)
        .post('/api/orders/lookup')
        .send({
          orderId: 'ORD-7821-DEL',
          verificationValue: 'sarah.jenkins@example.com',
        });

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.id).toBe('ORD-7821-DEL');
      expect(res.body.data.status).toBe('delivered');
      expect(res.body.data.items.length).toBe(3);
      expect(res.body.data.pricing.total).toBe(275.8);

      // Verify timeline structure
      const { timeline } = res.body.data;
      expect(timeline.length).toBe(5);
      expect(timeline[0].stage).toBe('pending');
      expect(timeline[0].status).toBe('completed');
      expect(timeline[4].stage).toBe('delivered');
      expect(timeline[4].status).toBe('completed');
    });

    it('should look up an order successfully using valid Order ID and Phone number', async () => {
      const res = await request(app)
        .post('/api/orders/lookup')
        .send({
          orderId: 'ORD-6542-DIS',
          verificationValue: '555-876-5432',
        });

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.id).toBe('ORD-6542-DIS');
      expect(res.body.data.status).toBe('dispatched');

      // Check current stage in timeline
      const currentStage = res.body.data.timeline.find((t: any) => t.status === 'current');
      expect(currentStage).toBeDefined();
      expect(currentStage.stage).toBe('dispatched');
    });

    it('should look up an order with case-insensitive Order ID and lowercase normalization', async () => {
      const res = await request(app)
        .post('/api/orders/lookup')
        .send({
          orderId: 'ord-4109-pre',
          verificationValue: 'ELENA.ROSTOVA@EXAMPLE.COM',
        });

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.id).toBe('ORD-4109-PRE');
      expect(res.body.data.status).toBe('preparing');
    });
  });

  describe('POST /api/orders/lookup - Error Scenarios', () => {
    it('should return 404 when order ID does not exist', async () => {
      const res = await request(app)
        .post('/api/orders/lookup')
        .send({
          orderId: 'ORD-NON-EXISTENT-999',
          verificationValue: 'sarah.jenkins@example.com',
        });

      expect(res.status).toBe(404);
      expect(res.body.success).toBe(false);
      expect(res.body.error.code).toBe('ORDER_NOT_FOUND');
      expect(res.body.error.message).toContain('ORD-NON-EXISTENT-999');
    });

    it('should return 403 when order exists but verification does not match', async () => {
      const res = await request(app)
        .post('/api/orders/lookup')
        .send({
          orderId: 'ORD-7821-DEL',
          verificationValue: 'wrong.email@example.com',
        });

      expect(res.status).toBe(403);
      expect(res.body.success).toBe(false);
      expect(res.body.error.code).toBe('VERIFICATION_FAILED');
      expect(res.body.error.message).toContain('verification');
    });

    it('should return 400 when missing orderId or verificationValue', async () => {
      const res = await request(app)
        .post('/api/orders/lookup')
        .send({
          orderId: '',
          verificationValue: '',
        });

      expect(res.status).toBe(400);
      expect(res.body.success).toBe(false);
      expect(res.body.error.code).toBe('VALIDATION_ERROR');
    });

    it('should return 500 when simulated upstream server error is triggered', async () => {
      const res = await request(app)
        .post('/api/orders/lookup')
        .set('x-simulate-error', '500')
        .send({
          orderId: 'ORD-7821-DEL',
          verificationValue: 'sarah.jenkins@example.com',
        });

      expect(res.status).toBe(500);
      expect(res.body.success).toBe(false);
      expect(res.body.error.code).toBe('INTERNAL_SERVER_ERROR');
    });
  });
});
