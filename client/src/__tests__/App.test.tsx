import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { App } from '../App';
import { api, AppApiError } from '../services/api';
import { Order, DemoOrderSummary } from '../types';

const mockDemoSummaries: DemoOrderSummary[] = [
  {
    orderId: 'ORD-7821-DEL',
    status: 'delivered',
    statusLabel: 'Delivered',
    customerName: 'Sarah Jenkins',
    email: 'sarah.jenkins@example.com',
    phone: '+1 (555) 234-5678',
    postalCode: '94107',
    totalAmount: 275.8,
    itemsCount: 4,
    description: 'Delivered',
  },
  {
    orderId: 'ORD-6542-DIS',
    status: 'dispatched',
    statusLabel: 'Dispatched',
    customerName: 'Marcus Chen',
    email: 'marcus.chen@example.com',
    phone: '+1 (555) 876-5432',
    postalCode: '10001',
    totalAmount: 327.63,
    itemsCount: 3,
    description: 'Dispatched',
  },
];

const mockOrder: Order = {
  id: 'ORD-7821-DEL',
  orderNumber: 7821,
  orderDate: '2026-10-28T10:14:00Z',
  status: 'delivered',
  customer: {
    name: 'Sarah Jenkins',
    email: 'sarah.jenkins@example.com',
    phone: '+1 (555) 234-5678',
    address: {
      name: 'Sarah Jenkins',
      street: '452 King Street, Apt 3B',
      city: 'San Francisco',
      state: 'CA',
      postalCode: '94107',
      country: 'United States',
    },
  },
  items: [
    {
      id: 'item-101',
      name: 'Dukanoo Artisan Leather Backpack',
      sku: 'DKN-BP-001-BLK',
      quantity: 1,
      unitPrice: 189.0,
      totalPrice: 189.0,
      imageUrl: 'https://images.unsplash.com/test.jpg',
      variant: 'Full Grain Black',
    },
  ],
  pricing: {
    subtotal: 189.0,
    shipping: 0.0,
    tax: 16.0,
    discount: 0.0,
    total: 205.0,
    currency: 'USD',
  },
  delivery: {
    carrier: 'FedEx Express',
    trackingNumber: 'FDX-998822110-US',
    estimatedDelivery: '2026-10-31T15:00:00Z',
    actualDelivery: '2026-10-31T14:22:00Z',
    shippingMethod: 'Express 2-Day Air',
    deliveryInstructions: 'Leave by porch',
  },
  payment: {
    method: 'Visa ending in 4242',
    status: 'Paid',
    transactionId: 'txn_98a72b01c34f',
  },
  timeline: [
    {
      stage: 'pending',
      label: 'Order Placed',
      description: 'Order received and logged',
      status: 'completed',
      timestamp: '2026-10-28T10:14:00Z',
    },
    {
      stage: 'confirmed',
      label: 'Order Confirmed',
      description: 'Payment authorized',
      status: 'completed',
      timestamp: '2026-10-28T10:18:00Z',
    },
    {
      stage: 'preparing',
      label: 'Order Prepared',
      description: 'Items packed in warehouse',
      status: 'completed',
      timestamp: '2026-10-29T09:30:00Z',
    },
    {
      stage: 'dispatched',
      label: 'Dispatched',
      description: 'In transit with courier',
      status: 'completed',
      timestamp: '2026-10-29T16:45:00Z',
    },
    {
      stage: 'delivered',
      label: 'Delivered',
      description: 'Delivered safely to destination',
      status: 'completed',
      timestamp: '2026-10-31T14:22:00Z',
    },
  ],
  activityLog: [
    {
      id: 'act-1',
      timestamp: '2026-10-31T14:22:00Z',
      title: 'Delivered to recipient',
      description: 'Left at porch',
      location: 'San Francisco, CA',
    },
  ],
};

describe('Dukanoo Client Frontend Suite', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    window.history.replaceState({}, '', '/');
    vi.spyOn(api, 'fetchDemoOrders').mockResolvedValue(mockDemoSummaries);
    vi.spyOn(api, 'subscribeToOrder').mockReturnValue(() => {});
  });

  it('renders lookup form with sample orders and verification selector', async () => {
    render(<App />);

    expect(screen.getByRole('heading', { name: /track your shipment/i })).toBeInTheDocument();
    expect(screen.getByLabelText(/order number/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/billing verification/i)).toBeInTheDocument();

    await waitFor(() => {
      expect(screen.getAllByText('ORD-7821-DEL')[0]).toBeInTheDocument();
      expect(screen.getAllByText('ORD-6542-DIS')[0]).toBeInTheDocument();
    });
  });

  it('validates required fields before submitting', async () => {
    const user = userEvent.setup();
    render(<App />);

    const submitBtn = screen.getByRole('button', { name: /track package/i });
    await user.click(submitBtn);

    expect(screen.getByText(/please enter your order id/i)).toBeInTheDocument();
    expect(screen.getByText(/please enter your email address/i)).toBeInTheDocument();
  });

  it('successfully looks up order and renders timeline, details and reviewer toolkit', async () => {
    const user = userEvent.setup();
    vi.spyOn(api, 'lookupOrder').mockResolvedValue(mockOrder);

    render(<App />);

    await waitFor(() => {
      expect(screen.getAllByText('ORD-7821-DEL')[0]).toBeInTheDocument();
    });

    const sampleButton = screen.getAllByText('ORD-7821-DEL')[0].closest('button');
    if (sampleButton) {
      await user.click(sampleButton);
    }

    await waitFor(() => {
      expect(screen.getByRole('heading', { name: /order timeline/i })).toBeInTheDocument();
      expect(screen.getByText('Dukanoo Artisan Leather Backpack')).toBeInTheDocument();
      expect(screen.getAllByText(/fedex express/i)[0]).toBeInTheDocument();
      expect(screen.getByText('$205.00')).toBeInTheDocument();
      expect(screen.getByText(/reviewer toolkit/i)).toBeInTheDocument();
    });
  });

  it('displays user-friendly 404 error banner when order is not found', async () => {
    const user = userEvent.setup();
    const error = new AppApiError('Order "ORD-999" could not be found.', 404, 'ORDER_NOT_FOUND');
    vi.spyOn(api, 'lookupOrder').mockRejectedValue(error);

    render(<App />);

    const orderInput = screen.getByLabelText(/order number/i);
    const verifyInput = screen.getByLabelText(/billing verification/i);
    const submitBtn = screen.getByRole('button', { name: /track package/i });

    await user.type(orderInput, 'ORD-999');
    await user.type(verifyInput, 'test@example.com');
    await user.click(submitBtn);

    await waitFor(() => {
      expect(screen.getByRole('heading', { name: /shipment not found/i })).toBeInTheDocument();
      expect(screen.getByText(/http 404/i)).toBeInTheDocument();
    });
  });

  it('displays 403 error banner when verification details do not match', async () => {
    const user = userEvent.setup();
    const error = new AppApiError('Verification details do not match our records for this order.', 403, 'VERIFICATION_FAILED');
    vi.spyOn(api, 'lookupOrder').mockRejectedValue(error);

    render(<App />);

    const orderInput = screen.getByLabelText(/order number/i);
    const verifyInput = screen.getByLabelText(/billing verification/i);
    const submitBtn = screen.getByRole('button', { name: /track package/i });

    await user.type(orderInput, 'ORD-7821-DEL');
    await user.type(verifyInput, 'wrong@example.com');
    await user.click(submitBtn);

    await waitFor(() => {
      expect(screen.getByRole('heading', { name: /verification information mismatch/i })).toBeInTheDocument();
      expect(screen.getByText(/http 403/i)).toBeInTheDocument();
    });
  });

  it('opens custom order creation modal when New Order button is clicked', async () => {
    const user = userEvent.setup();
    render(<App />);

    const createBtn = screen.getByRole('button', { name: /new order/i });
    await user.click(createBtn);

    expect(screen.getByRole('heading', { name: /place new order/i })).toBeInTheDocument();
    expect(screen.getByLabelText(/recipient name/i)).toBeInTheDocument();
  });

  it('renders official proof of delivery and feedback card when order is delivered', async () => {
    const user = userEvent.setup();
    vi.spyOn(api, 'lookupOrder').mockResolvedValue(mockOrder);

    render(<App />);

    await waitFor(() => {
      expect(screen.getAllByText('ORD-7821-DEL')[0]).toBeInTheDocument();
    });

    const sampleButton = screen.getAllByText('ORD-7821-DEL')[0].closest('button');
    if (sampleButton) {
      await user.click(sampleButton);
    }

    await waitFor(() => {
      expect(screen.getByText(/official proof of delivery/i)).toBeInTheDocument();
      expect(screen.getByText(/verified dropoff/i)).toBeInTheDocument();
      expect(screen.getByText(/print pod certificate/i)).toBeInTheDocument();
    });
  });
});
