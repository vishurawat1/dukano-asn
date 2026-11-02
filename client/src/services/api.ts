import { Order, DemoOrderSummary, ApiError } from '../types';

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
    } catch (networkError: any) {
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

  async getOrderDirect(orderId: string, verify?: string): Promise<Order> {
    const url = new URL(`${window.location.origin}${API_BASE_URL}/orders/${encodeURIComponent(orderId)}`);
    if (verify) {
      url.searchParams.set('verify', verify);
    }

    const response = await fetch(url.toString());
    const payload = await response.json().catch(() => null);

    if (!response.ok) {
      const errorObj: ApiError = payload?.error || {
        code: `HTTP_${response.status}`,
        message: response.statusText,
      };
      throw new AppApiError(
        errorObj.message,
        response.status,
        errorObj.code,
        errorObj.details,
        errorObj.orderId
      );
    }

    return payload.data;
  },
};
