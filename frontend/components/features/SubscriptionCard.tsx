"use client";

import { useTranslations } from "next-intl";
import { useSubscription } from "@/hooks/useSubscription";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Check,
  X,
  Calendar,
  CreditCard,
  AlertCircle,
  Crown,
} from "lucide-react";
import { formatDate } from "@/lib/formatters";
import { PlanType } from "@/types/subscription";

export function SubscriptionCard() {
  const t = useTranslations();
  const { subscription, planLimits, loading, error } = useSubscription();

  if (loading) {
    return (
      <Card>
        <CardContent className="p-6">
          <div className="animate-pulse space-y-4">
            <div className="h-4 bg-gray-200 rounded w-1/4"></div>
            <div className="h-4 bg-gray-200 rounded w-1/2"></div>
            <div className="h-4 bg-gray-200 rounded w-3/4"></div>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (error) {
    return (
      <Card>
        <CardContent className="p-6">
          <div className="flex items-center gap-2 text-red-600">
            <AlertCircle className="w-5 h-5" />
            <span>{error}</span>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (!subscription) return null;

  const isPro = subscription.planType === PlanType.PRO;
  const isActive = subscription.status === "ACTIVE";

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            {isPro && <Crown className="w-5 h-5 text-yellow-500" />}
            <CardTitle className="text-xl">
              {isPro
                ? t("subscription.proPlan") || "Pro Plan"
                : t("subscription.freePlan") || "Free Plan"}
            </CardTitle>
          </div>
          <Badge variant={isActive ? "default" : "secondary"}>
            {subscription.status}
          </Badge>
        </div>
        {isPro && subscription.billingCycle && (
          <CardDescription>
            {subscription.billingCycle === "MONTHLY"
              ? t("subscription.monthly_billing") || "Monthly Billing"
              : t("subscription.yearly_billing") || "Yearly Billing"}
          </CardDescription>
        )}
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Plan Details */}
        <div className="space-y-2">
          {isPro && subscription.price && (
            <div className="flex items-center gap-2 text-sm">
              <CreditCard className="w-4 h-4 text-gray-500" />
              <span>
                ${subscription.price.toFixed(2)} /
                {subscription.billingCycle === "MONTHLY" ? " month" : " year"}
              </span>
            </div>
          )}

          {subscription.startDate && (
            <div className="flex items-center gap-2 text-sm text-gray-600">
              <Calendar className="w-4 h-4" />
              <span>
                {t("subscription.started_on") || "Started on"}:{" "}
                {formatDate(subscription.startDate)}
              </span>
            </div>
          )}

          {subscription.endDate && (
            <div className="flex items-center gap-2 text-sm text-gray-600">
              <Calendar className="w-4 h-4" />
              <span>
                {t("subscription.renews_on") || "Renews on"}:{" "}
                {formatDate(subscription.endDate)}
              </span>
            </div>
          )}
        </div>

        {/* Plan Features */}
        <div className="border-t pt-4 space-y-2">
          <h4 className="font-semibold text-sm mb-3">
            {t("subscription.planFeatures") || "Plan Features"}
          </h4>

          <div className="space-y-2">
            <div className="flex items-center gap-2 text-sm">
              {planLimits?.maxGoals === -1 ? (
                <>
                  <Check className="w-4 h-4 text-green-600" />
                  <span>
                    {t("subscription.unlimited_goals") ||
                      "Unlimited savings goals"}
                  </span>
                </>
              ) : (
                <>
                  <Check className="w-4 h-4 text-blue-600" />
                  <span>
                    {t("subscription.up_to_goals") || "Up to"}{" "}
                    {planLimits?.maxGoals} {t("subscription.goals") || "goals"}
                  </span>
                </>
              )}
            </div>

            <div className="flex items-center gap-2 text-sm">
              <Check className="w-4 h-4 text-blue-600" />
              <span>
                {t("subscription.basic_progress_tracking") ||
                  "Basic progress tracking"}
              </span>
            </div>

            <div className="flex items-center gap-2 text-sm">
              <Check className="w-4 h-4 text-blue-600" />
              <span>
                {t("subscription.manual_deposit_logging") ||
                  "Manual deposit logging"}
              </span>
            </div>

            <div className="flex items-center gap-2 text-sm">
              {planLimits?.hasAdvancedAnalytics ? (
                <>
                  <Check className="w-4 h-4 text-green-600" />
                  <span>
                    {t("subscription.advanced_analytics") ||
                      "Advanced analytics & charts"}
                  </span>
                </>
              ) : (
                <>
                  <X className="w-4 h-4 text-gray-400" />
                  <span className="text-gray-500">
                    {t("subscription.advanced_analytics") ||
                      "Advanced analytics & charts"}
                  </span>
                </>
              )}
            </div>

            <div className="flex items-center gap-2 text-sm">
              {planLimits?.hasExportFeature ? (
                <>
                  <Check className="w-4 h-4 text-green-600" />
                  <span>
                    {t("subscription.export_feature") || "Export to PDF/CSV"}
                  </span>
                </>
              ) : (
                <>
                  <X className="w-4 h-4 text-gray-400" />
                  <span className="text-gray-500">
                    {t("subscription.export_feature") || "Export to PDF/CSV"}
                  </span>
                </>
              )}
            </div>

            <div className="flex items-center gap-2 text-sm">
              {planLimits?.hasGoalTemplates ? (
                <>
                  <Check className="w-4 h-4 text-green-600" />
                  <span>
                    {t("subscription.goal_templates") || "Goal templates"}
                  </span>
                </>
              ) : (
                <>
                  <X className="w-4 h-4 text-gray-400" />
                  <span className="text-gray-500">
                    {t("subscription.goal_templates") || "Goal templates"}
                  </span>
                </>
              )}
            </div>

            <div className="flex items-center gap-2 text-sm">
              {planLimits?.hasPrioritySupport ? (
                <>
                  <Check className="w-4 h-4 text-green-600" />
                  <span>
                    {t("subscription.priority_support") ||
                      "Priority email support"}
                  </span>
                </>
              ) : (
                <>
                  <X className="w-4 h-4 text-gray-400" />
                  <span className="text-gray-500">
                    {t("subscription.priority_support") ||
                      "Priority email support"}
                  </span>
                </>
              )}
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
