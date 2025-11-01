"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Home, AlertTriangle } from "lucide-react";
import { useTranslations } from "next-intl";
import { useAppSelector } from "@/lib/hooks";
import { useGetGoalQuery, useGetGoalStatsQuery } from "@/lib/api/goalsApi";
import {
  useGetGoalDepositsQuery,
  useCreateDepositMutation,
  useUpdateDepositMutation,
  useDeleteDepositMutation,
} from "@/lib/api/depositsApi";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { getTodayDate } from "@/lib/formatters";
import { PageHeader } from "@/components/shared/page-header";
import { AlertMessage } from "@/components/shared/alert-message";
import { SummaryCards } from "@/components/shared/summary-cards";
import { ProgressSection } from "@/components/shared/progress-section";
import { DepositForm } from "@/components/features/deposits/deposit-form";
import { DepositsTable } from "@/components/features/deposits/deposits-table";
import { Deposit } from "@/types/goal";
import { UserHeader } from "@/components/shared/user-header";

export default function GoalTrackingPage() {
  const t = useTranslations();
  const params = useParams();
  const router = useRouter();
  const goalId = params.id as string;

  // Get auth state
  const { token } = useAppSelector((state) => state.auth);

  // RTK Query hooks - skip if no token
  const {
    data: goal,
    isLoading: goalLoading,
    error: goalError,
    refetch: refetchGoal,
  } = useGetGoalQuery(goalId, {
    skip: !token, // Don't fetch until we have a token
  });
  const { data: stats, refetch: refetchStats } = useGetGoalStatsQuery(goalId, {
    skip: !token, // Don't fetch until we have a token
  });
  const { data: deposits = [], refetch: refetchDeposits } =
    useGetGoalDepositsQuery(goalId, {
      skip: !token, // Don't fetch until we have a token
    });
  const [createDeposit, { isLoading: isCreating }] = useCreateDepositMutation();
  const [updateDeposit, { isLoading: isUpdating }] = useUpdateDepositMutation();
  const [deleteDeposit, { isLoading: isDeleting }] = useDeleteDepositMutation();

  // Local state
  const [depositAmount, setDepositAmount] = useState("");
  const [depositDate, setDepositDate] = useState(getTodayDate());
  const [editingId, setEditingId] = useState<string | null>(null);
  const [showAlert, setShowAlert] = useState(false);
  const [alertMessage, setAlertMessage] = useState("");
  const [alertType, setAlertType] = useState<"error" | "success">("error");
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [depositToDelete, setDepositToDelete] = useState<string | null>(null);

  const showAlertMessage = (message: string, type: "error" | "success") => {
    setAlertMessage(message);
    setAlertType(type);
    setShowAlert(true);
    setTimeout(() => setShowAlert(false), 5000);
  };

  // Refetch data when token becomes available (after login)
  useEffect(() => {
    if (token) {
      refetchGoal();
      refetchStats();
      refetchDeposits();
    }
  }, [token, refetchGoal, refetchStats, refetchDeposits]);

  // Redirect if goal not found
  if (goalError || (!goalLoading && !goal)) {
    router.push("/");
    return null;
  }

  // Calculate stats from backend data
  const totalDeposited = stats?.totalDeposited || 0;
  const remainingAmount = stats?.remainingAmount || 0;
  const progressPercentage = stats?.progressPercentage || 0;
  const sortedDeposits = [...deposits]
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
    .map((deposit, index, arr) => {
      // Calculate cumulative amount (sum from oldest to current)
      const olderDeposits = arr.slice(index);
      const cumulative = olderDeposits.reduce((sum, d) => sum + d.amount, 0);
      return { ...deposit, cumulative };
    });

  // Find goal reached date
  const goalReachedDate =
    (stats?.progressPercentage ?? 0) >= 100
      ? deposits[deposits.length - 1]?.date
      : null;

  // Show loading state while data is being fetched
  if (goalLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-green-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900 flex items-center justify-center transition-colors duration-300">
        <div className="text-center animate-fadeIn">
          <div className="w-16 h-16 mx-auto mb-4 border-4 border-[#1e40af] border-t-transparent rounded-full animate-spin"></div>
          <p className="text-muted-foreground">{t("common.loading")}</p>
        </div>
      </div>
    );
  }

  if (!goal) {
    return null;
  }

  const handleAddDeposit = async () => {
    const amount = parseFloat(depositAmount);

    if (!amount || amount <= 0) {
      showAlertMessage(t("alerts.invalidAmount"), "error");
      return;
    }

    if (!depositDate) {
      showAlertMessage(t("alerts.invalidDate"), "error");
      return;
    }

    try {
      if (editingId) {
        await updateDeposit({
          id: editingId,
          data: { amount, date: depositDate },
        }).unwrap();
        showAlertMessage(t("alerts.depositUpdated"), "success");
        setEditingId(null);
      } else {
        await createDeposit({
          goalId,
          amount,
          date: depositDate,
        }).unwrap();
        const newRemaining = remainingAmount - amount;
        if (newRemaining <= 0) {
          showAlertMessage(t("alerts.goalReached"), "success");
        } else {
          showAlertMessage(t("alerts.depositAdded"), "success");
        }
      }

      setDepositAmount("");
      setDepositDate(getTodayDate());
    } catch (error: any) {
      showAlertMessage(error?.data?.message || t("alerts.error"), "error");
    }
  };

  const handleEditDeposit = (deposit: Deposit) => {
    setDepositAmount(deposit.amount.toString());
    setDepositDate(deposit.date);
    setEditingId(deposit.id);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleDeleteDeposit = (id: string) => {
    setDepositToDelete(id);
    setDeleteDialogOpen(true);
  };

  const confirmDeleteDeposit = async () => {
    if (!depositToDelete) return;

    try {
      await deleteDeposit({ id: depositToDelete, goalId }).unwrap();
      showAlertMessage(t("alerts.depositDeleted"), "success");
    } catch (error: any) {
      showAlertMessage(error?.data?.message || t("alerts.error"), "error");
    } finally {
      setDeleteDialogOpen(false);
      setDepositToDelete(null);
    }
  };

  const cancelDeleteDeposit = () => {
    setDeleteDialogOpen(false);
    setDepositToDelete(null);
  };

  const handleCancelEdit = () => {
    setEditingId(null);
    setDepositAmount("");
    setDepositDate(getTodayDate());
  };

  const summaryCards = [
    {
      label: t("summary.targetAmount"),
      value: goal.targetAmount,
      colorClass: "text-[#1e40af] dark:text-blue-400",
      staggerClass: "stagger-1",
      currency: goal.currency,
    },
    {
      label: t("summary.totalDeposited"),
      value: totalDeposited,
      colorClass: "text-[#059669] dark:text-green-400",
      staggerClass: "stagger-2",
      currency: goal.currency,
    },
    {
      label: t("summary.totalRemaining"),
      value: remainingAmount,
      colorClass: "text-orange-600 dark:text-orange-400",
      staggerClass: "stagger-3",
      currency: goal.currency,
    },
    {
      label: t("summary.progress"),
      value: progressPercentage,
      colorClass: "text-purple-600 dark:text-purple-400",
      staggerClass: "stagger-4",
      isPercentage: true,
    },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-green-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900 transition-colors duration-300">
      <UserHeader />
      <div className="max-w-7xl mx-auto space-y-6 animate-fadeIn py-8 px-4">
        <div className="flex items-center gap-3 mb-6">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => router.push("/")}
            className="hover:bg-white/50 dark:hover:bg-gray-800/50 transition-all hover:scale-110"
          >
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <PageHeader
            title={goal.name}
            description={goal.description || t("app.description")}
            actions={
              <Button
                variant="outline"
                onClick={() => router.push("/")}
                className="gap-2 transition-all hover:scale-105 active:scale-95"
              >
                <Home className="w-4 h-4" />
                {t("navigation.allGoals")}
              </Button>
            }
          />
        </div>

        <AlertMessage
          show={showAlert}
          type={alertType}
          message={alertMessage}
        />

        <SummaryCards cards={summaryCards} />

        <ProgressSection
          progressPercentage={progressPercentage}
          totalDeposited={totalDeposited}
          targetAmount={goal.targetAmount}
          currency={goal.currency}
          goalReachedDate={goalReachedDate}
        />

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <DepositForm
            amount={depositAmount}
            date={depositDate}
            currency={goal.currency}
            editingId={editingId}
            onAmountChange={setDepositAmount}
            onDateChange={setDepositDate}
            onSubmit={handleAddDeposit}
            onCancel={handleCancelEdit}
          />

          <DepositsTable
            deposits={sortedDeposits}
            targetAmount={goal.targetAmount}
            currency={goal.currency}
            editingId={editingId}
            onEdit={handleEditDeposit}
            onDelete={handleDeleteDeposit}
          />
        </div>

        {(isCreating || isUpdating || isDeleting) && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
            <div className="bg-white dark:bg-gray-800 p-6 rounded-lg">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
              <p className="mt-4 text-center">
                {isCreating && t("common.saving")}
                {isUpdating && t("common.updating")}
                {isDeleting && t("common.deleting")}
              </p>
            </div>
          </div>
        )}

        {/* Delete Confirmation Dialog */}
        <Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <AlertTriangle className="w-5 h-5 text-red-500" />
                {t("alerts.confirmDeleteDeposit")}
              </DialogTitle>
              <DialogDescription>
                {t("alerts.confirmDeleteDeposit")}
              </DialogDescription>
            </DialogHeader>
            <DialogFooter>
              <Button variant="outline" onClick={cancelDeleteDeposit}>
                {t("common.cancel")}
              </Button>
              <Button
                onClick={confirmDeleteDeposit}
                className="bg-red-600 hover:bg-red-700 text-white"
                disabled={isDeleting}
              >
                {isDeleting ? t("common.deleting") : t("common.confirm")}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
}
