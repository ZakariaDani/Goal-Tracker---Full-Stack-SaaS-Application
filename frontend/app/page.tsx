"use client";

import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Plus, AlertTriangle } from "lucide-react";
import { useTranslations } from "next-intl";
import { useAppSelector } from "@/lib/hooks";
import {
  useGetGoalsQuery,
  useCreateGoalMutation,
  useUpdateGoalMutation,
  useDeleteGoalMutation,
  useGetAllStatsQuery,
  type Goal,
  type CreateGoalDto,
} from "@/lib/api/goalsApi";
import { useSubscriptionModal } from "@/components/providers/SubscriptionProvider";
import { isPlanLimitError } from "@/lib/api/error-handler";
import { useSubscription } from "@/hooks/useSubscription";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { PageHeader } from "@/components/shared/page-header";
import { AlertMessage } from "@/components/shared/alert-message";
import { SummaryCards } from "@/components/shared/summary-cards";
import { GoalForm } from "@/components/features/goals/goal-form";
import { GoalsTable } from "@/components/features/goals/goals-table";
import { UserHeader } from "@/components/shared/user-header";
import { AuthDebugPanel } from "@/components/debug/AuthDebugPanel";

export default function Home() {
  const t = useTranslations();
  const router = useRouter();

  // Get auth state
  const { token, user } = useAppSelector((state) => state.auth);

  // Subscription modal and data
  const { showUpgradeModal } = useSubscriptionModal();
  const { subscription } = useSubscription();

  // Track if we've shown the welcome modal on login (only show once per session)
  const hasShownWelcomeModal = useRef(false);

  // RTK Query hooks - skip if no token
  const {
    data: goals = [],
    isLoading: goalsLoading,
    refetch: refetchGoals,
  } = useGetGoalsQuery(undefined, {
    skip: !token, // Don't fetch until we have a token
  });
  const { data: stats, refetch: refetchStats } = useGetAllStatsQuery(
    undefined,
    {
      skip: !token, // Don't fetch until we have a token
    }
  );
  const [createGoal, { isLoading: isCreating }] = useCreateGoalMutation();
  const [updateGoal, { isLoading: isUpdating }] = useUpdateGoalMutation();
  const [deleteGoal, { isLoading: isDeleting }] = useDeleteGoalMutation();

  // Local state
  const [showForm, setShowForm] = useState(false);
  const [editingGoal, setEditingGoal] = useState<Goal | null>(null);
  const [showAlert, setShowAlert] = useState(false);
  const [alertMessage, setAlertMessage] = useState("");
  const [alertType, setAlertType] = useState<"error" | "success">("error");
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [goalToDelete, setGoalToDelete] = useState<string | null>(null);

  const showAlertMessage = (message: string, type: "error" | "success") => {
    setAlertMessage(message);
    setAlertType(type);
    setShowAlert(true);
    setTimeout(() => setShowAlert(false), 5000);
  };

  // Refetch goals when token becomes available (after login)
  useEffect(() => {
    if (token) {
      refetchGoals();
      refetchStats();
    }
  }, [token, refetchGoals, refetchStats]);

  // Show upgrade modal on login for FREE plan users only (once per session)
  useEffect(() => {
    if (
      user &&
      user.role === "user" &&
      token &&
      subscription &&
      subscription.planType === "FREE" &&
      !hasShownWelcomeModal.current
    ) {
      hasShownWelcomeModal.current = true;
      // Show modal after a short delay for better UX on first login
      const timer = setTimeout(() => {
        showUpgradeModal();
      }, 1500);
      return () => clearTimeout(timer);
    }
  }, [user, token, subscription, showUpgradeModal]);

  const handleSubmitGoal = async (data: CreateGoalDto) => {
    if (!data.name.trim()) {
      showAlertMessage(t("alerts.invalidGoalName"), "error");
      return;
    }

    if (!data.targetAmount || data.targetAmount <= 0) {
      showAlertMessage(t("alerts.invalidTargetAmount"), "error");
      return;
    }

    try {
      if (editingGoal) {
        await updateGoal({ id: editingGoal.id, data }).unwrap();
        showAlertMessage(t("alerts.goalUpdated"), "success");
      } else {
        await createGoal(data).unwrap();
        showAlertMessage(t("alerts.goalAdded"), "success");
      }

      setShowForm(false);
      setEditingGoal(null);
    } catch (error: any) {
      // Check if it's a plan limit error
      if (isPlanLimitError(error?.data || error)) {
        setShowForm(false);
        showUpgradeModal();
      } else {
        showAlertMessage(error?.data?.message || t("alerts.error"), "error");
      }
    }
  };

  const handleEditGoal = (goal: Goal) => {
    setEditingGoal(goal);
    setShowForm(true);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleDeleteGoal = (id: string) => {
    setGoalToDelete(id);
    setDeleteDialogOpen(true);
  };

  const confirmDeleteGoal = async () => {
    if (!goalToDelete) return;

    try {
      await deleteGoal(goalToDelete).unwrap();
      showAlertMessage(t("alerts.goalDeleted"), "success");
    } catch (error: any) {
      showAlertMessage(error?.data?.message || t("alerts.error"), "error");
    } finally {
      setDeleteDialogOpen(false);
      setGoalToDelete(null);
    }
  };

  const cancelDeleteGoal = () => {
    setDeleteDialogOpen(false);
    setGoalToDelete(null);
  };

  const handleCancelForm = () => {
    setShowForm(false);
    setEditingGoal(null);
  };

  // Calculate stats for a single goal (for the table)
  const calculateGoalStats = (goal: Goal) => {
    return {
      totalDeposited: goal.totalDeposited || 0,
      remaining: goal.remainingAmount || 0,
      percentage: goal.progressPercentage || 0,
    };
  };

  // Loading state
  if (goalsLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-green-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900 py-8 px-4">
        <div className="max-w-7xl mx-auto">
          <div className="flex items-center justify-center min-h-[400px]">
            <div className="text-center">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
              <p className="mt-4 text-muted-foreground">
                {t("common.loading")}
              </p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const summaryCards = [
    {
      label: t("summary.totalTarget"),
      value: stats?.totalTarget || 0,
      colorClass: "text-[#1e40af] dark:text-blue-400",
      staggerClass: "stagger-1",
    },
    {
      label: t("summary.totalDeposited"),
      value: stats?.totalDeposited || 0,
      colorClass: "text-[#059669] dark:text-green-400",
      staggerClass: "stagger-2",
    },
    {
      label: t("summary.totalRemaining"),
      value: stats?.totalRemaining || 0,
      colorClass: "text-orange-600 dark:text-orange-400",
      staggerClass: "stagger-3",
    },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-green-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900 transition-colors duration-300">
      <UserHeader />
      <div className="max-w-7xl mx-auto space-y-6 animate-fadeIn py-8 px-4">
        <PageHeader
          title={t("app.title")}
          description={t("app.description")}
          actions={
            <Button
              onClick={() => {
                setEditingGoal(null);
                setShowForm(!showForm);
              }}
              disabled={isCreating || isUpdating}
              className="bg-gradient-to-r from-[#1e40af] to-[#059669] hover:opacity-90 gap-2 transition-all hover:scale-105 active:scale-95"
            >
              <Plus className="w-4 h-4" />
              {showForm ? t("navigation.cancel") : t("navigation.newGoal")}
            </Button>
          }
        />

        <AlertMessage
          show={showAlert}
          type={alertType}
          message={alertMessage}
        />

        <SummaryCards cards={summaryCards} />

        {showForm && (
          <GoalForm
            editingGoal={editingGoal}
            onSubmit={handleSubmitGoal}
            onCancel={handleCancelForm}
          />
        )}

        <GoalsTable
          goals={goals}
          onView={(id) => router.push(`/goals/${id}`)}
          onEdit={handleEditGoal}
          onDelete={handleDeleteGoal}
          calculateStats={calculateGoalStats}
        />

        {isDeleting && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
            <div className="bg-white dark:bg-gray-800 p-6 rounded-lg">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
              <p className="mt-4 text-center">{t("common.deleting")}</p>
            </div>
          </div>
        )}

        {/* Delete Confirmation Dialog */}
        <Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <AlertTriangle className="w-5 h-5 text-red-500" />
                {t("alerts.confirmDelete")}
              </DialogTitle>
              <DialogDescription>{t("alerts.confirmDelete")}</DialogDescription>
            </DialogHeader>
            <DialogFooter>
              <Button variant="outline" onClick={cancelDeleteGoal}>
                {t("common.cancel")}
              </Button>
              <Button
                onClick={confirmDeleteGoal}
                className="bg-red-600 hover:bg-red-700 text-white"
                disabled={isDeleting}
              >
                {isDeleting ? t("common.deleting") : t("common.confirm")}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      {/* Debug Panel - Only in development */}
      <AuthDebugPanel />

      {/* Upgrade Modal is now handled by SubscriptionProvider */}
    </div>
  );
}
