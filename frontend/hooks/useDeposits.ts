import { Deposit, Goal } from "@/types/goal";

export function useDeposits(goal: Goal | null, updateGoal: (updates: Partial<Goal>) => void) {
  if (!goal) {
    return {
      addDeposit: () => {},
      updateDeposit: () => {},
      deleteDeposit: () => {},
      calculateStats: () => ({
        totalDeposited: 0,
        remainingAmount: 0,
        sortedDeposits: [],
        goalReachedDate: null,
        progressPercentage: 0,
      }),
    };
  }
  const addDeposit = (amount: number, date: string) => {
    const newDeposit: Deposit = {
      id: Date.now().toString(),
      amount,
      date,
    };
    updateGoal({ deposits: [...goal.deposits, newDeposit] });
    return newDeposit;
  };

  const updateDeposit = (id: string, amount: number, date: string) => {
    const updatedDeposits = goal.deposits.map((d) =>
      d.id === id ? { ...d, amount, date } : d
    );
    updateGoal({ deposits: updatedDeposits });
  };

  const deleteDeposit = (id: string) => {
    const updatedDeposits = goal.deposits.filter((d) => d.id !== id);
    updateGoal({ deposits: updatedDeposits });
  };

  const calculateStats = () => {
    const sorted = [...goal.deposits].sort(
      (a, b) => new Date(a.date).getTime() - new Date(b.date).getTime()
    );

    let total = 0;
    let goalDate: string | null = null;
    const depositsWithCumulative = sorted.map((deposit) => {
      total += deposit.amount;
      if (total >= goal.targetAmount && !goalDate) {
        goalDate = deposit.date;
      }
      return { ...deposit, cumulative: total };
    });

    const remaining = Math.max(0, goal.targetAmount - total);
    const percentage =
      goal.targetAmount > 0
        ? Math.min(100, (total / goal.targetAmount) * 100)
        : 0;

    return {
      totalDeposited: total,
      remainingAmount: remaining,
      sortedDeposits: depositsWithCumulative,
      goalReachedDate: goalDate,
      progressPercentage: percentage,
    };
  };

  return {
    addDeposit,
    updateDeposit,
    deleteDeposit,
    calculateStats,
  };
}

