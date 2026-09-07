import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { publicDataFetch, dataFetch } from '../api';

const InventoryContext = createContext();

export function InventoryProvider({ children }) {
  const [inventory, setInventory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchInventory = useCallback(async () => {
    setLoading(true);
    try {
      // Fetch only active cards for public view
      // Finite status model: draft, active, reserved, sold, archived
      const res = await publicDataFetch('read/cards_v2?status=active');
      if (res?.status === 'success') {
        setInventory(res.data ?? []);
      } else {
        setError(res?.error || 'Failed to fetch inventory');
      }
    } catch (err) {
      setError('Network error connection to the vault.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchInventory();
  }, [fetchInventory]);

  // Method to refresh inventory after actions (like checkout)
  const refreshInventory = () => fetchInventory();

  // Admin method to delete cards
  const deleteCard = async (id) => {
    const res = await dataFetch(`delete/cards_v2/${id}`, { method: 'DELETE' });
    if (res?.status === 'success') {
      refreshInventory();
    }
    return res;
  };

  // Admin methods for CRUD
  const addCard = async (cardData) => {
    const res = await dataFetch('create/cards_v2', {
      method: 'POST',
      body: JSON.stringify({
        ...cardData,
        owner_id: localStorage.getItem('user_id'),
        user_id: localStorage.getItem('user_id')
      })
    });
    if (res?.status === 'success') refreshInventory();
    return { success: res?.status === 'success', error: res?.error };
  };

  const updateCard = async (id, cardData) => {
    const res = await dataFetch(`update/cards_v2/${id}`, {
      method: 'PUT',
      body: JSON.stringify({
        ...cardData,
        owner_id: localStorage.getItem('user_id'),
        user_id: localStorage.getItem('user_id')
      })
    });
    if (res?.status === 'success') refreshInventory();
    return { success: res?.status === 'success', error: res?.error };
  };

  return (
    <InventoryContext.Provider value={{ 
      inventory, 
      loading, 
      error, 
      refreshInventory,
      deleteCard,
      addCard,
      updateCard
    }}>
      {children}
    </InventoryContext.Provider>
  );
}

export const useInventory = () => useContext(InventoryContext);