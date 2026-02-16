import { useState, useEffect } from "react";

export interface CustomCompound {
  id: string;
  name: string;
  formula: string;
  dissociationFactor: number;
}

const STORAGE_KEY = "chemlab_custom_compounds";

export function useCustomCompounds() {
  const [compounds, setCompounds] = useState<CustomCompound[]>([]);

  // Load from localStorage on mount
  useEffect(() => {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      try {
        setCompounds(JSON.parse(stored));
      } catch (e) {
        console.error("Failed to parse custom compounds:", e);
      }
    }
  }, []);

  // Save to localStorage whenever compounds change
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(compounds));
  }, [compounds]);

  const addCompound = (compound: Omit<CustomCompound, "id">) => {
    const newCompound: CustomCompound = {
      ...compound,
      id: `custom_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
    };
    setCompounds(prev => [...prev, newCompound]);
    return newCompound;
  };

  const updateCompound = (id: string, updates: Partial<Omit<CustomCompound, "id">>) => {
    setCompounds(prev =>
      prev.map(c => (c.id === id ? { ...c, ...updates } : c))
    );
  };

  const deleteCompound = (id: string) => {
    setCompounds(prev => prev.filter(c => c.id !== id));
  };

  const clearAll = () => {
    setCompounds([]);
  };

  return {
    compounds,
    addCompound,
    updateCompound,
    deleteCompound,
    clearAll
  };
}
