import type {
  Subscription,
  PlanLimits,
  CreateSubscriptionDto,
  SubscriptionStats,
} from '@/types/subscription';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api';

/**
 * Get current active subscription
 */
export async function getCurrentSubscription(
  token: string,
): Promise<Subscription> {
  const response = await fetch(`${API_BASE_URL}/subscriptions/current`, {
    method: 'GET',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.message || 'Failed to fetch subscription');
  }

  return response.json();
}

/**
 * Get plan limits for current user
 */
export async function getPlanLimits(token: string): Promise<PlanLimits> {
  const response = await fetch(`${API_BASE_URL}/subscriptions/limits`, {
    method: 'GET',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.message || 'Failed to fetch plan limits');
  }

  return response.json();
}

/**
 * Get subscription history
 */
export async function getSubscriptionHistory(
  token: string,
): Promise<Subscription[]> {
  const response = await fetch(`${API_BASE_URL}/subscriptions/history`, {
    method: 'GET',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.message || 'Failed to fetch subscription history');
  }

  return response.json();
}

/**
 * Create/Upgrade subscription
 */
export async function createSubscription(
  token: string,
  data: CreateSubscriptionDto,
): Promise<Subscription> {
  const response = await fetch(`${API_BASE_URL}/subscriptions`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(data),
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.message || 'Failed to create subscription');
  }

  return response.json();
}

/**
 * Cancel subscription
 */
export async function cancelSubscription(token: string): Promise<Subscription> {
  const response = await fetch(`${API_BASE_URL}/subscriptions`, {
    method: 'DELETE',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.message || 'Failed to cancel subscription');
  }

  return response.json();
}

/**
 * Admin: Get all subscriptions
 */
export async function getAllSubscriptions(token: string): Promise<Subscription[]> {
  const response = await fetch(`${API_BASE_URL}/subscriptions/admin/all`, {
    method: 'GET',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.message || 'Failed to fetch all subscriptions');
  }

  return response.json();
}

/**
 * Admin: Get subscription statistics
 */
export async function getSubscriptionStats(
  token: string,
): Promise<SubscriptionStats> {
  const response = await fetch(`${API_BASE_URL}/subscriptions/admin/stats`, {
    method: 'GET',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.message || 'Failed to fetch subscription stats');
  }

  return response.json();
}

