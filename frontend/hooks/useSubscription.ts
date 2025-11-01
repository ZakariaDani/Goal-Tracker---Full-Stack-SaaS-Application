import { useState, useEffect, useCallback } from 'react';
import {
  getCurrentSubscription,
  getPlanLimits,
  createSubscription,
  cancelSubscription,
} from '@/lib/api/subscriptions';
import type {
  Subscription,
  PlanLimits,
  CreateSubscriptionDto,
} from '@/types/subscription';

export function useSubscription() {
  const [subscription, setSubscription] = useState<Subscription | null>(null);
  const [planLimits, setPlanLimits] = useState<PlanLimits | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const getToken = () => {
    if (typeof window !== 'undefined') {
      return localStorage.getItem('token');
    }
    return null;
  };

  const fetchSubscription = useCallback(async () => {
    const token = getToken();
    if (!token) {
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError(null);
      const [subData, limitsData] = await Promise.all([
        getCurrentSubscription(token),
        getPlanLimits(token),
      ]);
      setSubscription(subData);
      setPlanLimits(limitsData);
    } catch (err) {
      console.error('Error fetching subscription:', err);
      setError(err instanceof Error ? err.message : 'Failed to fetch subscription');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchSubscription();
  }, [fetchSubscription]);

  const upgrade = useCallback(
    async (data: CreateSubscriptionDto) => {
      const token = getToken();
      if (!token) throw new Error('Not authenticated');

      try {
        setError(null);
        const newSubscription = await createSubscription(token, data);
        setSubscription(newSubscription);
        
        // Refresh limits
        const limitsData = await getPlanLimits(token);
        setPlanLimits(limitsData);
        
        return newSubscription;
      } catch (err) {
        const errorMessage = err instanceof Error ? err.message : 'Failed to upgrade subscription';
        setError(errorMessage);
        throw err;
      }
    },
    [],
  );

  const cancel = useCallback(async () => {
    const token = getToken();
    if (!token) throw new Error('Not authenticated');

    try {
      setError(null);
      const cancelledSubscription = await cancelSubscription(token);
      setSubscription(cancelledSubscription);
      
      // Refresh limits
      const limitsData = await getPlanLimits(token);
      setPlanLimits(limitsData);
      
      return cancelledSubscription;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to cancel subscription';
      setError(errorMessage);
      throw err;
    }
  }, []);

  const refresh = useCallback(() => {
    return fetchSubscription();
  }, [fetchSubscription]);

  return {
    subscription,
    planLimits,
    loading,
    error,
    upgrade,
    cancel,
    refresh,
  };
}

