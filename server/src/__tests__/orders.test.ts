import { describe, it, expect, beforeEach } from 'vitest';
import request from 'supertest';
import { app } from '../app.js';
import { resetLiveOrders } from '../data/demoOrders.js';

describe('Dukanoo Order Tracking API Suite', () => {
  beforeEach(() => {
    resetLiveOrders();
  });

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

  describe('Dynamic Operations (Advancement, Instructions, Creation, Cancellation)', () => {
    it('should advance an order stage dynamically (e.g. pending -> confirmed)', async () => {
      const res = await request(app).post('/api/orders/ORD-1098-PEN/advance');
      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.status).toBe('confirmed');

      // Verify the activity log gained a new dynamic entry
      expect(res.body.data.activityLog[0].title).toContain('Confirmed');
    });

    it('should update delivery instructions dynamically', async () => {
      const res = await request(app)
        .patch('/api/orders/ORD-6542-DIS/instructions')
        .send({ instructions: 'Ring doorbell twice and leave on second floor landing.' });

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.delivery.deliveryInstructions).toBe(
        'Ring doorbell twice and leave on second floor landing.'
      );
    });

    it('should create a custom demo order dynamically', async () => {
      const newOrderPayload = {
        customerName: 'Alex Mercer',
        customerEmail: 'alex.mercer@example.com',
        customerPhone: '+1 (555) 999-1234',
        street: '100 Silicon Way',
        city: 'Austin',
        state: 'TX',
        postalCode: '78701',
        items: [
          {
            name: 'Mechanical Ergonomic Keyboard',
            quantity: 1,
            unitPrice: 159.0,
          },
        ],
        initialStatus: 'pending',
      };

      const res = await request(app).post('/api/orders').send(newOrderPayload);
      expect(res.status).toBe(201);
      expect(res.body.success).toBe(true);
      expect(res.body.data.id).toMatch(/^ORD-\d{4}-CST$/);
      expect(res.body.data.customer.name).toBe('Alex Mercer');
      expect(res.body.data.pricing.total).toBeGreaterThan(0);
    });

    it('should cancel an unfulfilled order dynamically and prevent cancellation of delivered orders', async () => {
      // Canceling confirmed order ORD-3320-CNF should succeed
      const cancelRes = await request(app)
        .post('/api/orders/ORD-3320-CNF/cancel')
        .send({ reason: 'Found a lower price elsewhere' });

      expect(cancelRes.status).toBe(200);
      expect(cancelRes.body.data.status).toBe('cancelled');

      // Attempting to cancel delivered order ORD-7821-DEL should be rejected
      const failRes = await request(app)
        .post('/api/orders/ORD-7821-DEL/cancel')
        .send({ reason: 'Changed mind' });

      expect(failRes.status).toBe(400);
      expect(failRes.body.error.code).toBe('VALIDATION_ERROR');
    });

    it('should reset order back to initial state', async () => {
      // First advance ORD-1098-PEN
      await request(app).post('/api/orders/ORD-1098-PEN/advance');
      // Then reset
      const resetRes = await request(app).post('/api/orders/ORD-1098-PEN/reset');
      expect(resetRes.status).toBe(200);
      expect(resetRes.body.data.status).toBe('pending');
    });

    it('should record delivery feedback and driver tip for delivered orders', async () => {
      const res = await request(app)
        .post('/api/orders/ORD-7821-DEL/feedback')
        .send({
          rating: 5,
          tags: ['Super Fast', 'Friendly Driver'],
          tipAmount: 5,
          comment: 'Outstanding delivery service!',
        });

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.delivery.feedback.rating).toBe(5);
      expect(res.body.data.delivery.feedback.tipAmount).toBe(5);
    });

    it('should generate an RMA return authorization for delivered items', async () => {
      const res = await request(app)
        .post('/api/orders/ORD-7821-DEL/return')
        .send({
          reason: 'Item defective or damaged upon unboxing',
        });

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.delivery.returnRequest.rmaNumber).toMatch(/^RMA-\d{4}-\d{6}$/);
      expect(res.body.data.activityLog[0].title).toBe('Return Authorized');
    });
  });
});
