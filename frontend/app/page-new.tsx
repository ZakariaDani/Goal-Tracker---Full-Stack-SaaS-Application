"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";
import { useTranslations } from "next-intl";
import {
  useGetGoalsQuery,
  useCreateGoalMutation,
  useUpdateGoalMutation,
  useDeleteGoalMutation,
  useGetAllStatsQuery,
  type Goal,
  type CreateGoalDto,
} from "@/lib/api/goalsApi";
import { PageHeader } from "@/components/shared/page-header";
import { AlertMessage } from "@/components/shared/alert-message";
import { SummaryCards } from "@/components/shared/summary-cards";
import { GoalForm } from "@/components/features/goals/goal-form";
import { GoalsTable } from "@/components/features/goals/goals-table";

export default function Home() {
  const t = useTranslations();
  const router = useRouter();

  // RTK Query hooks
  const { data: goals = [], isLoading: goalsLoading } = useGetGoalsQuery();
  const { data: stats } = useGetAllStatsQuery();
  const [createGoal, { isLoading: isCreating }] = useCreateGoalMutation();
  const [updateGoal, { isLoading: isUpdating }] = useUpdateGoalMutation();
  const [deleteGoal, { isLoading: isDeleting }] = useDeleteGoalMutation();

  // Local state
  const [showForm, setShowForm] = useState(false);
  const [editingGoal, setEditingGoal] = useState<Goal | null>(null);
  const [showAlert, setShowAlert] = useState(false);
  const [alertMessage, setAlertMessage] = useState("");
  const [alertType, setAlertType] = useState<"error" | "success">("error");

  const showAlertMessage = (message: string, type: "error" | "success") => {
    setAlertMessage(message);
    setAlertType(type);
    setShowAlert(true);
    setTimeout(() => setShowAlert(false), 5000);
  };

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
      showAlertMessage(error?.data?.message || t("alerts.error"), "error");
    }
  };

  const handleEditGoal = (goal: Goal) => {
    setEditingGoal(goal);
    setShowForm(true);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleDeleteGoal = async (id: string) => {
    if (confirm(t("alerts.confirmDelete"))) {
      try {
        await deleteGoal(id).unwrap();
        showAlertMessage(t("alerts.goalDeleted"), "success");
      } catch (error: any) {
        showAlertMessage(error?.data?.message || t("alerts.error"), "error");
      }
    }
  };

  const handleCancelForm = () => {
    setShowForm(false);
    setEditingGoal(null);
  };

  // Calculate stats for a single goal (for the table)
  const calculateGoalStats = (goal: Goal) => {
    return {
      totalDeposited: goal.totalDeposited || 0,
      remainingAmount: goal.remainingAmount || 0,
      progressPercentage: goal.progressPercentage || 0,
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
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-green-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900 py-8 px-4 transition-colors duration-300">
      <div className="max-w-7xl mx-auto space-y-6 animate-fadeIn">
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
      </div>
    </div>
  );
}
