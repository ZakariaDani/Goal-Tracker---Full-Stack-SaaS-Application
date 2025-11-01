"use client";

import { createContext, useContext, useState, useCallback } from "react";
import { UpgradeModal } from "@/components/shared/upgrade-modal";
import { useSubscription } from "@/hooks/useSubscription";

interface SubscriptionContextType {
  showUpgradeModal: () => void;
  hideUpgradeModal: () => void;
  checkFeatureAccess: (feature: string) => boolean;
  currentPlan: string;
}

const SubscriptionContext = createContext<SubscriptionContextType | null>(null);

export function SubscriptionProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [showModal, setShowModal] = useState(false);
  const { subscription, planLimits } = useSubscription();

  const showUpgradeModal = useCallback(() => {
    // Don't show modal for Pro users - they're already on the highest plan
    if (subscription && subscription.planType === "PRO") {
      return;
    }
    setShowModal(true);
  }, [subscription]);

  const hideUpgradeModal = useCallback(() => {
    setShowModal(false);
  }, []);

  const checkFeatureAccess = useCallback(
    (feature: string): boolean => {
      if (!planLimits) return false;

      switch (feature) {
        case "unlimited_goals":
          return planLimits.maxGoals === -1;
        case "advanced_analytics":
          return planLimits.hasAdvancedAnalytics;
        case "export":
          return planLimits.hasExportFeature;
        case "templates":
          return planLimits.hasGoalTemplates;
        case "priority_support":
          return planLimits.hasPrioritySupport;
        default:
          return true;
      }
    },
    [planLimits]
  );

  const handlePlanUpdate = () => {
    hideUpgradeModal();
    // Refresh the page to update subscription data
    window.location.reload();
  };

  return (
    <SubscriptionContext.Provider
      value={{
        showUpgradeModal,
        hideUpgradeModal,
        checkFeatureAccess,
        currentPlan: subscription?.planType || "FREE",
      }}
    >
      {children}
      <UpgradeModal
        open={showModal}
        onClose={hideUpgradeModal}
        currentUserPlan={subscription?.planType.toLowerCase() || "free"}
        onPlanUpdate={handlePlanUpdate}
      />
    </SubscriptionContext.Provider>
  );
}

export function useSubscriptionModal() {
  const context = useContext(SubscriptionContext);
  if (!context) {
    throw new Error(
      "useSubscriptionModal must be used within SubscriptionProvider"
    );
  }
  return context;
}
