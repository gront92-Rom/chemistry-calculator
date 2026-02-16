import { useState, useEffect } from "react";

export interface HistoryEntry {
  id: string;
  type: "mass" | "dilution" | "osmolarity" | "serial_dilution" | "multi_osmolarity";
  timestamp: number;
  inputs: Record<string, any>;
  result: string;
}

const MAX_HISTORY_ITEMS = 20;

export function useCalculationHistory() {
  const [history, setHistory] = useState<HistoryEntry[]>([]);

  // Load history from localStorage on mount
  useEffect(() => {
    try {
      const stored = localStorage.getItem("chemlab_history");
      if (stored) {
        setHistory(JSON.parse(stored));
      }
    } catch (error) {
      console.error("Failed to load history:", error);
    }
  }, []);

  // Save history to localStorage whenever it changes
  useEffect(() => {
    try {
      localStorage.setItem("chemlab_history", JSON.stringify(history));
    } catch (error) {
      console.error("Failed to save history:", error);
    }
  }, [history]);

  const addEntry = (entry: Omit<HistoryEntry, "id" | "timestamp">) => {
    const newEntry: HistoryEntry = {
      ...entry,
      id: Date.now().toString(),
      timestamp: Date.now(),
    };

    setHistory((prev) => {
      const updated = [newEntry, ...prev];
      // Keep only the most recent entries
      return updated.slice(0, MAX_HISTORY_ITEMS);
    });
  };

  const clearHistory = () => {
    setHistory([]);
    localStorage.removeItem("chemlab_history");
  };

  const deleteEntry = (id: string) => {
    setHistory((prev) => prev.filter((entry) => entry.id !== id));
  };

  return {
    history,
    addEntry,
    clearHistory,
    deleteEntry,
  };
}
