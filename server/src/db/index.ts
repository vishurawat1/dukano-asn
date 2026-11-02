import pkg from 'pg';
const { Pool } = pkg;
import dotenv from 'dotenv';
import { Order, DemoOrderSummary } from '../types.js';
import { INITIAL_DEMO_ORDERS, LIVE_ORDERS, resetLiveOrders, getDemoSummaries } from '../data/demoOrders.js';

dotenv.config();

let pgPool: pkg.Pool | null = null;
let usePostgres = false;

// Initialize Postgres pool if connection string or parameters provided
const connectionString = process.env.DATABASE_URL || 'postgres://localhost:5432/dukanoo_orders';

try {
  pgPool = new Pool({
    connectionString,
    connectionTimeoutMillis: 3000,
  });

  pgPool.query('SELECT 1')
    .then(() => {
      usePostgres = true;
      console.log('📦 Connected successfully to PostgreSQL database:', connectionString.replace(/:[^:@]+@/, ':****@'));
    })
    .catch((err) => {
      console.warn('⚠️  PostgreSQL connection unavailable. Operating in high-performance in-memory repository mode.');
      console.warn(`   Reason: ${err.message}`);
      usePostgres = false;
    });
} catch (e: any) {
  console.warn('⚠️  Error initializing pg Pool, falling back to in-memory store:', e.message);
  usePostgres = false;
}

export const getPgPool = () => pgPool;

export const db = {
  async isPostgresActive(): Promise<boolean> {
    if (!pgPool) return false;
    try {
      await pgPool.query('SELECT 1');
      return true;
    } catch {
      return false;
    }
  },

  async getOrderById(orderId: string): Promise<Order | null> {
    const normalizedId = orderId.trim().toUpperCase();

    // Check Postgres if active
    if (pgPool && usePostgres) {
      try {
        const orderResult = await pgPool.query('SELECT * FROM orders WHERE id = $1', [normalizedId]);
        if (orderResult.rows.length === 0) {
          // Check live in-memory fallback for newly created custom orders
          const foundMem = LIVE_ORDERS.find((o) => o.id.toUpperCase() === normalizedId);
          return foundMem ? JSON.parse(JSON.stringify(foundMem)) : null;
        }

        const row = orderResult.rows[0];

        // Fetch items
        const itemsResult = await pgPool.query(
          'SELECT id, name, sku, quantity, unit_price as "unitPrice", total_price as "totalPrice", image_url as "imageUrl", variant FROM order_items WHERE order_id = $1 ORDER BY id',
          [normalizedId]
        );

        // Fetch timeline
        const timelineResult = await pgPool.query(
          'SELECT stage, label, description, status, checkpoint_timestamp as "timestamp", estimated_date as "estimatedDate" FROM order_timeline WHERE order_id = $1 ORDER BY sort_order ASC',
          [normalizedId]
        );

        // Fetch activity events
        const activityResult = await pgPool.query(
          'SELECT id, event_timestamp as "timestamp", title, description, location FROM order_activity_events WHERE order_id = $1 ORDER BY event_timestamp DESC',
          [normalizedId]
        );

        const order: Order = {
          id: row.id,
          orderNumber: row.order_number,
          orderDate: row.order_date.toISOString(),
          status: row.status,
          customer: {
            name: row.customer_name,
            email: row.customer_email,
            phone: row.customer_phone,
            address: row.shipping_address,
          },
          items: itemsResult.rows.map((r: any) => ({
            ...r,
            unitPrice: parseFloat(r.unitPrice),
            totalPrice: parseFloat(r.totalPrice),
          })),
          pricing: row.pricing,
          delivery: row.delivery,
          timeline: timelineResult.rows.map((t: any) => ({
            ...t,
            timestamp: t.timestamp ? new Date(t.timestamp).toISOString() : null,
          })),
          activityLog: activityResult.rows.map((a: any) => ({
            ...a,
            timestamp: new Date(a.timestamp).toISOString(),
          })),
          payment: row.payment,
          notes: row.notes,
        };

        return order;
      } catch (err: any) {
        console.error('PostgreSQL query error, falling back to in-memory copy:', err.message);
      }
    }

    // In-memory fallback
    const found = LIVE_ORDERS.find((o) => o.id.toUpperCase() === normalizedId);
    return found ? JSON.parse(JSON.stringify(found)) : null;
  },

  async saveOrder(order: Order): Promise<Order> {
    const normalizedId = order.id.toUpperCase();

    // Update in-memory copy
    const idx = LIVE_ORDERS.findIndex((o) => o.id.toUpperCase() === normalizedId);
    if (idx >= 0) {
      LIVE_ORDERS[idx] = JSON.parse(JSON.stringify(order));
    } else {
      LIVE_ORDERS.unshift(JSON.parse(JSON.stringify(order)));
    }

    // Persist to Postgres if active
    if (pgPool && usePostgres) {
      const client = await pgPool.connect();
      try {
        await client.query('BEGIN');

        await client.query(
          `INSERT INTO orders (id, order_number, order_date, status, customer_name, customer_email, customer_phone, shipping_address, pricing, delivery, payment, notes, updated_at)
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, NOW())
           ON CONFLICT (id) DO UPDATE SET
             order_number = EXCLUDED.order_number,
             status = EXCLUDED.status,
             customer_name = EXCLUDED.customer_name,
             customer_email = EXCLUDED.customer_email,
             customer_phone = EXCLUDED.customer_phone,
             shipping_address = EXCLUDED.shipping_address,
             pricing = EXCLUDED.pricing,
             delivery = EXCLUDED.delivery,
             payment = EXCLUDED.payment,
             notes = EXCLUDED.notes,
             updated_at = NOW();`,
          [
            order.id,
            order.orderNumber,
            order.orderDate,
            order.status,
            order.customer.name,
            order.customer.email,
            order.customer.phone,
            JSON.stringify(order.customer.address),
            JSON.stringify(order.pricing),
            JSON.stringify(order.delivery),
            JSON.stringify(order.payment),
            order.notes || null,
          ]
        );

        // Delete existing items, timeline, activity for this order and insert
        await client.query('DELETE FROM order_items WHERE order_id = $1', [order.id]);
        for (const item of order.items) {
          await client.query(
            `INSERT INTO order_items (id, order_id, name, sku, quantity, unit_price, total_price, image_url, variant)
             VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)`,
            [item.id, order.id, item.name, item.sku, item.quantity, item.unitPrice, item.totalPrice, item.imageUrl, item.variant || null]
          );
        }

        await client.query('DELETE FROM order_timeline WHERE order_id = $1', [order.id]);
        let sortOrder = 1;
        for (const checkpoint of order.timeline) {
          await client.query(
            `INSERT INTO order_timeline (order_id, stage, label, description, status, checkpoint_timestamp, estimated_date, sort_order)
             VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
            [
              order.id,
              checkpoint.stage,
              checkpoint.label,
              checkpoint.description,
              checkpoint.status,
              checkpoint.timestamp,
              checkpoint.estimatedDate || null,
              sortOrder++,
            ]
          );
        }

        await client.query('DELETE FROM order_activity_events WHERE order_id = $1', [order.id]);
        for (const act of order.activityLog) {
          await client.query(
            `INSERT INTO order_activity_events (id, order_id, event_timestamp, title, description, location)
             VALUES ($1, $2, $3, $4, $5, $6)`,
            [act.id, order.id, act.timestamp, act.title, act.description, act.location || null]
          );
        }

        await client.query('COMMIT');
      } catch (err: any) {
        await client.query('ROLLBACK');
        console.error('Error persisting order to PostgreSQL:', err.message);
      } finally {
        client.release();
      }
    }

    return order;
  },

  async resetOrder(orderId: string): Promise<Order | null> {
    const orig = INITIAL_DEMO_ORDERS.find((o) => o.id.toUpperCase() === orderId.toUpperCase());
    if (!orig) return null;
    const freshCopy = JSON.parse(JSON.stringify(orig));
    return this.saveOrder(freshCopy);
  },

  async getAllDemoSummaries(): Promise<DemoOrderSummary[]> {
    return getDemoSummaries();
  },

  async seedPostgres(): Promise<void> {
    if (!pgPool) throw new Error('Postgres pool not initialized');
    resetLiveOrders();

    const client = await pgPool.connect();
    try {
      await client.query('BEGIN');

      for (const order of INITIAL_DEMO_ORDERS) {
        await client.query(
          `INSERT INTO orders (id, order_number, order_date, status, customer_name, customer_email, customer_phone, shipping_address, pricing, delivery, payment, notes, updated_at)
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, NOW())
           ON CONFLICT (id) DO UPDATE SET
             order_number = EXCLUDED.order_number,
             status = EXCLUDED.status,
             customer_name = EXCLUDED.customer_name,
             customer_email = EXCLUDED.customer_email,
             customer_phone = EXCLUDED.customer_phone,
             shipping_address = EXCLUDED.shipping_address,
             pricing = EXCLUDED.pricing,
             delivery = EXCLUDED.delivery,
             payment = EXCLUDED.payment,
             notes = EXCLUDED.notes,
             updated_at = NOW();`,
          [
            order.id,
            order.orderNumber,
            order.orderDate,
            order.status,
            order.customer.name,
            order.customer.email,
            order.customer.phone,
            JSON.stringify(order.customer.address),
            JSON.stringify(order.pricing),
            JSON.stringify(order.delivery),
            JSON.stringify(order.payment),
            order.notes || null,
          ]
        );

        await client.query('DELETE FROM order_items WHERE order_id = $1', [order.id]);
        for (const item of order.items) {
          await client.query(
            `INSERT INTO order_items (id, order_id, name, sku, quantity, unit_price, total_price, image_url, variant)
             VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)`,
            [item.id, order.id, item.name, item.sku, item.quantity, item.unitPrice, item.totalPrice, item.imageUrl, item.variant || null]
          );
        }

        await client.query('DELETE FROM order_timeline WHERE order_id = $1', [order.id]);
        let sortOrder = 1;
        for (const checkpoint of order.timeline) {
          await client.query(
            `INSERT INTO order_timeline (order_id, stage, label, description, status, checkpoint_timestamp, estimated_date, sort_order)
             VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
            [
              order.id,
              checkpoint.stage,
              checkpoint.label,
              checkpoint.description,
              checkpoint.status,
              checkpoint.timestamp,
              checkpoint.estimatedDate || null,
              sortOrder++,
            ]
          );
        }

        await client.query('DELETE FROM order_activity_events WHERE order_id = $1', [order.id]);
        for (const act of order.activityLog) {
          await client.query(
            `INSERT INTO order_activity_events (id, order_id, event_timestamp, title, description, location)
             VALUES ($1, $2, $3, $4, $5, $6)`,
            [act.id, order.id, act.timestamp, act.title, act.description, act.location || null]
          );
        }
      }

      await client.query('COMMIT');
      console.log('✅ PostgreSQL database seeded successfully with all demo orders.');
    } catch (e) {
      await client.query('ROLLBACK');
      throw e;
    } finally {
      client.release();
    }
  },
};
