import { Goal } from "@/types/goal";
import { useLocalStorage } from "./useLocalStorage";
import { useState, useEffect } from "react";

// Detect if we're using API (Docker/production) or localStorage (development)
const useAPI = typeof window !== "undefined" && process.env.NODE_ENV === "production";

export function useGoals() {
  const [localGoals, setLocalGoals, localLoading] = useLocalStorage<Goal[]>(
    "savingsGoals",
    []
  );
  
  const [apiGoals, setApiGoals] = useState<Goal[]>([]);
  const [apiLoading, setApiLoading] = useState(true);

  // Load from API if in production
  useEffect(() => {
    if (useAPI) {
      fetch("/api/goals")
        .then((res) => res.json())
        .then((data) => {
          setApiGoals(data);
          setApiLoading(false);
        })
        .catch((error) => {
          console.error("Error loading goals:", error);
          setApiLoading(false);
        });
    } else {
      setApiLoading(false);
    }
  }, []);

  const goals = useAPI ? apiGoals : localGoals;
  const isLoading = useAPI ? apiLoading : localLoading;

  const saveToAPI = async (updatedGoals: Goal[]) => {
    try {
      await fetch("/api/goals", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updatedGoals),
      });
      setApiGoals(updatedGoals);
    } catch (error) {
      console.error("Error saving goals:", error);
    }
  };

  const addGoal = (goal: Omit<Goal, "id" | "createdAt" | "deposits">) => {
    const newGoal: Goal = {
      ...goal,
      id: Date.now().toString(),
      createdAt: new Date().toISOString(),
      deposits: [],
    };
    
    if (useAPI) {
      const updatedGoals = [...goals, newGoal];
      saveToAPI(updatedGoals);
    } else {
      setLocalGoals([...goals, newGoal]);
    }
    
    return newGoal;
  };

  const updateGoal = (id: string, updates: Partial<Goal>) => {
    const updatedGoals = goals.map((g) => (g.id === id ? { ...g, ...updates } : g));
    
    if (useAPI) {
      saveToAPI(updatedGoals);
    } else {
      setLocalGoals(updatedGoals);
    }
  };

  const deleteGoal = (id: string) => {
    const updatedGoals = goals.filter((g) => g.id !== id);
    
    if (useAPI) {
      saveToAPI(updatedGoals);
    } else {
      setLocalGoals(updatedGoals);
    }
  };

  const getGoalById = (id: string) => {
    return goals.find((g) => g.id === id);
  };

  const calculateGoalStats = (goal: Goal) => {
    const totalDeposited = goal.deposits.reduce((sum, d) => sum + d.amount, 0);
    const remaining = Math.max(0, goal.targetAmount - totalDeposited);
    const percentage =
      goal.targetAmount > 0
        ? Math.min(100, (totalDeposited / goal.targetAmount) * 100)
        : 0;

    return { totalDeposited, remaining, percentage };
  };

  const getTotalStats = () => {
    const totalTarget = goals.reduce((sum, g) => sum + g.targetAmount, 0);
    const totalDeposited = goals.reduce((sum, g) => {
      return sum + g.deposits.reduce((s, d) => s + d.amount, 0);
    }, 0);
    const totalRemaining = totalTarget - totalDeposited;

    return { totalTarget, totalDeposited, totalRemaining };
  };

  return {
    goals,
    isLoading,
    addGoal,
    updateGoal,
    deleteGoal,
    getGoalById,
    calculateGoalStats,
    getTotalStats,
  };
}

