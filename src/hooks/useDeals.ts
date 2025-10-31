/**
 * Deals hook
 * Manages deal state with real-time Firestore sync
 */

import { useState, useEffect } from 'react';
import { Deal } from '@types/index';
import firestoreService from '@services/firebase/firestoreService';

export function useDeals(userId: string | null) {
  const [deals, setDeals] = useState<Deal[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!userId) {
      setDeals([]);
      setLoading(false);
      return;
    }

    setLoading(true);

    // Subscribe to real-time updates
    const unsubscribe = firestoreService.subscribeToDeals(userId, (updatedDeals) => {
      setDeals(updatedDeals);
      setLoading(false);
      setError(null);
    });

    return () => unsubscribe();
  }, [userId]);

  const createDeal = async (dealData: Omit<Deal, 'id' | 'createdAt' | 'updatedAt'>) => {
    try {
      const newDeal = await firestoreService.createDeal(dealData);
      return newDeal;
    } catch (err: any) {
      setError(err.message);
      throw err;
    }
  };

  const updateDeal = async (dealId: string, updates: Partial<Deal>) => {
    try {
      await firestoreService.updateDeal(dealId, updates);
    } catch (err: any) {
      setError(err.message);
      throw err;
    }
  };

  const deleteDeal = async (dealId: string) => {
    try {
      await firestoreService.deleteDeal(dealId);
    } catch (err: any) {
      setError(err.message);
      throw err;
    }
  };

  return {
    deals,
    loading,
    error,
    createDeal,
    updateDeal,
    deleteDeal
  };
}
