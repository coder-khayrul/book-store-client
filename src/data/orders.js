import { apiBaseUrl } from '@/data/api';

export async function fetchOrderHistory(idToken) {
  const response = await fetch(`${apiBaseUrl}/orders`, {
    headers: {
      Authorization: `Bearer ${idToken}`,
    },
  });
  const result = await response.json();

  if (!response.ok) {
    throw new Error(result.error || `Could not load orders (HTTP ${response.status}).`);
  }
  if (!result || !Array.isArray(result.orders)) {
    throw new Error('The orders API returned an invalid response.');
  }

  return result.orders;
}

export async function placeOrder({ idToken, items, shippingAddress, paymentMethod }) {
  const response = await fetch(`${apiBaseUrl}/orders`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${idToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ items, shippingAddress, paymentMethod }),
  });
  const result = await response.json();

  if (!response.ok) {
    throw new Error(result.error || `Could not place order (HTTP ${response.status}).`);
  }
  if (!Number.isSafeInteger(result.orderId) || typeof result.totalAmount !== 'string') {
    throw new Error('The orders API returned an invalid response.');
  }

  return result;
}
