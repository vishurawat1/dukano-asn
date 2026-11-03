import { Order, DemoOrderSummary, ApiError, CreateOrderPayload, OrderStatus } from '../types';

const API_BASE_URL = '/api';

export class AppApiError extends Error {
  public code: string;
  public status: number;
  public details?: any;
  public orderId?: string;

  constructor(message: string, status: number, code: string, details?: any, orderId?: string) {
    super(message);
    this.name = 'AppApiError';
    this.status = status;
    this.code = code;
    this.details = details;
    this.orderId = orderId;
  }
}

export const api = {
  async fetchDemoOrders(): Promise<DemoOrderSummary[]> {
    try {
      const response = await fetch(`${API_BASE_URL}/demo-orders`);
      if (!response.ok) {
        throw new Error(`Failed to load demo orders: ${response.statusText}`);
      }
      const json = await response.json();
      return json.data || [];
    } catch (err: any) {
      console.warn('Could not fetch demo orders from backend:', err.message);
      return [];
    }
  },

  async lookupOrder(
    orderId: string,
    verificationValue: string,
    verificationType: 'email' | 'phone' | 'postalCode' | 'auto' = 'auto',
    simulateError = false
  ): Promise<Order> {
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
    };

    if (simulateError) {
      headers['x-simulate-error'] = '500';
    }

    let response: Response;
    try {
      response = await fetch(`${API_BASE_URL}/orders/lookup`, {
        method: 'POST',
        headers,
        body: JSON.stringify({
          orderId,
          verificationValue,
          verificationType,
        }),
      });
    } catch {
      throw new AppApiError(
        'Network connection failed. Please verify that the server is running and try again.',
        0,
        'NETWORK_ERROR'
      );
    }

    const payload = await response.json().catch(() => null);

    if (!response.ok) {
      const errorObj: ApiError = payload?.error || {
        code: `HTTP_${response.status}`,
        message: response.statusText || 'Request failed',
      };

      throw new AppApiError(
        errorObj.message,
        response.status,
        errorObj.code,
        errorObj.details,
        errorObj.orderId
      );
    }

    if (!payload?.success || !payload?.data) {
      throw new AppApiError('Unexpected response format from server.', response.status, 'INVALID_PAYLOAD');
    }

    return payload.data;
  },

  async advanceOrder(orderId: string): Promise<Order> {
    const response = await fetch(`${API_BASE_URL}/orders/${encodeURIComponent(orderId)}/advance`, {
      method: 'POST',
    });
    const payload = await response.json().catch(() => null);
    if (!response.ok) {
      throw new AppApiError(payload?.error?.message || 'Could not advance order', response.status, payload?.error?.code || 'ERROR');
    }
    return payload.data;
  },

  async setOrderStatus(orderId: string, status: OrderStatus, note?: string): Promise<Order> {
    const response = await fetch(`${API_BASE_URL}/orders/${encodeURIComponent(orderId)}/status`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status, note }),
    });
    const payload = await response.json().catch(() => null);
    if (!response.ok) {
      throw new AppApiError(payload?.error?.message || 'Could not set status', response.status, payload?.error?.code || 'ERROR');
    }
    return payload.data;
  },

  async updateDeliveryInstructions(orderId: string, instructions: string): Promise<Order> {
    const response = await fetch(`${API_BASE_URL}/orders/${encodeURIComponent(orderId)}/instructions`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ instructions }),
    });
    const payload = await response.json().catch(() => null);
    if (!response.ok) {
      throw new AppApiError(payload?.error?.message || 'Could not update instructions', response.status, payload?.error?.code || 'ERROR');
    }
    return payload.data;
  },

  async cancelOrder(orderId: string, reason?: string): Promise<Order> {
    const response = await fetch(`${API_BASE_URL}/orders/${encodeURIComponent(orderId)}/cancel`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ reason }),
    });
    const payload = await response.json().catch(() => null);
    if (!response.ok) {
      throw new AppApiError(payload?.error?.message || 'Could not cancel order', response.status, payload?.error?.code || 'ERROR');
    }
    return payload.data;
  },

  async resetOrder(orderId: string): Promise<Order> {
    const response = await fetch(`${API_BASE_URL}/orders/${encodeURIComponent(orderId)}/reset`, {
      method: 'POST',
    });
    const payload = await response.json().catch(() => null);
    if (!response.ok) {
      throw new AppApiError(payload?.error?.message || 'Could not reset order', response.status, payload?.error?.code || 'ERROR');
    }
    return payload.data;
  },

  async createCustomOrder(orderData: CreateOrderPayload): Promise<Order> {
    const response = await fetch(`${API_BASE_URL}/orders`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(orderData),
    });
    const payload = await response.json().catch(() => null);
    if (!response.ok) {
      throw new AppApiError(payload?.error?.message || 'Could not create order', response.status, payload?.error?.code || 'ERROR');
    }
    return payload.data;
  },

  async submitFeedback(
    orderId: string,
    feedback: { rating: number; tags?: string[]; tipAmount?: number; comment?: string }
  ): Promise<Order> {
    const response = await fetch(`${API_BASE_URL}/orders/${encodeURIComponent(orderId)}/feedback`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(feedback),
    });
    const payload = await response.json().catch(() => null);
    if (!response.ok) {
      throw new AppApiError(payload?.error?.message || 'Could not submit feedback', response.status, payload?.error?.code || 'ERROR');
    }
    return payload.data;
  },

  async requestReturn(orderId: string, returnData: { reason: string; items?: string[] }): Promise<Order> {
    const response = await fetch(`${API_BASE_URL}/orders/${encodeURIComponent(orderId)}/return`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(returnData),
    });
    const payload = await response.json().catch(() => null);
    if (!response.ok) {
      throw new AppApiError(payload?.error?.message || 'Could not request return', response.status, payload?.error?.code || 'ERROR');
    }
    return payload.data;
  },

  /**
   * Connects to Server-Sent Events stream for real-time live synchronization
   */
  subscribeToOrder(orderId: string, onUpdate: (order: Order) => void): () => void {
    const sseUrl = `${API_BASE_URL}/orders/${encodeURIComponent(orderId)}/stream`;
    let eventSource: EventSource | null = null;

    try {
      eventSource = new EventSource(sseUrl);

      eventSource.onmessage = (event) => {
        try {
          const parsed = JSON.parse(event.data);
          if (parsed?.data) {
            onUpdate(parsed.data);
          }
        } catch {
          // Ignore ping or malformed lines
        }
      };

      eventSource.onerror = () => {
        // EventSource automatically retries connection
      };
    } catch (e) {
      console.warn('Could not initialize EventSource:', e);
    }

    return () => {
      if (eventSource) {
        eventSource.close();
      }
    };
  },
};
