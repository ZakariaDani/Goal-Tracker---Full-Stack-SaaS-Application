"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Check, Crown, Sparkles } from "lucide-react";
import { PaymentForm } from "./payment-form";
import { BillingCycle } from "@/types/subscription";

interface UpgradeModalProps {
  open: boolean;
  onClose: () => void;
  currentUserPlan?: string;
  onPlanUpdate?: () => void;
}

export function UpgradeModal({
  open,
  onClose,
  currentUserPlan = "free",
  onPlanUpdate,
}: UpgradeModalProps) {
  const t = useTranslations();
  const [selectedPlan, setSelectedPlan] = useState<string | null>(null);
  const [selectedBillingCycle, setSelectedBillingCycle] =
    useState<BillingCycle>(BillingCycle.MONTHLY);

  const handlePlanSelect = (planId: string, billingCycle?: BillingCycle) => {
    if (planId === currentUserPlan.toLowerCase()) return; // Don't allow selecting current plan
    setSelectedPlan(planId);
    if (billingCycle) {
      setSelectedBillingCycle(billingCycle);
    }
  };

  const handlePaymentSuccess = () => {
    setSelectedPlan(null);
    onPlanUpdate?.();
    onClose();
  };

  const handlePaymentCancel = () => {
    setSelectedPlan(null);
  };

  // Monthly prices
  const MONTHLY_PRICE = 9.99;
  const YEARLY_PRICE = 99.99; // Save ~17% with yearly
  const YEARLY_MONTHLY_EQUIVALENT = (YEARLY_PRICE / 12).toFixed(2);

  const plans = [
    {
      id: "free",
      name: t("pricing.free.name") || "Free",
      price: "$0",
      description:
        t("pricing.free.description") || "Perfect for getting started",
      icon: Sparkles,
      color: "text-gray-600",
      bgColor: "bg-gray-100 dark:bg-gray-800",
      features: [
        "Up to 3 savings goals",
        "Basic progress tracking",
        "Manual deposit logging",
        "Simple analytics",
      ],
      current: currentUserPlan.toLowerCase() === "free",
    },
    {
      id: "pro",
      name: t("pricing.pro.name") || "Pro",
      monthlyPrice: MONTHLY_PRICE,
      yearlyPrice: YEARLY_PRICE,
      yearlyMonthlyEquivalent: YEARLY_MONTHLY_EQUIVALENT,
      description:
        t("pricing.pro.description") || "For power users who want more",
      icon: Crown,
      color: "text-blue-600",
      bgColor: "bg-blue-100 dark:bg-blue-900",
      popular: true,
      features: [
        "Unlimited goals",
        "Advanced analytics & charts",
        "Export to PDF/CSV",
        "Goal templates",
        "Priority email support",
      ],
      current: currentUserPlan.toLowerCase() === "pro",
    },
  ];

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-6xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-2xl">{t("pricing.title")}</DialogTitle>
          <DialogDescription className="mt-2">
            {t("pricing.description")}
          </DialogDescription>
        </DialogHeader>

        {/* Billing Cycle Toggle for Pro Plan */}
        {!selectedPlan && (
          <div className="flex justify-center gap-2 mt-4 mb-6">
            <Button
              variant={
                selectedBillingCycle === BillingCycle.MONTHLY
                  ? "default"
                  : "outline"
              }
              onClick={() => setSelectedBillingCycle(BillingCycle.MONTHLY)}
              size="sm"
            >
              {t("pricing.monthly") || "Monthly"}
            </Button>
            <Button
              variant={
                selectedBillingCycle === BillingCycle.YEARLY
                  ? "default"
                  : "outline"
              }
              onClick={() => setSelectedBillingCycle(BillingCycle.YEARLY)}
              size="sm"
            >
              {t("pricing.yearly") || "Yearly"}
              <Badge variant="secondary" className="ml-2">
                {t("pricing.save17") || "Save 17%"}
              </Badge>
            </Button>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-6">
          {plans.map((plan) => {
            const Icon = plan.icon;
            const isPro = plan.id === "pro";
            const displayPrice = isPro
              ? selectedBillingCycle === BillingCycle.MONTHLY
                ? `$${plan.monthlyPrice}`
                : `$${plan.yearlyMonthlyEquivalent}`
              : plan.price;
            const billingPeriod = isPro
              ? selectedBillingCycle === BillingCycle.MONTHLY
                ? "/ month"
                : `/ month (billed $${plan.yearlyPrice}/year)`
              : "";

            return (
              <Card
                key={plan.id}
                className={`relative ${
                  plan.popular
                    ? "ring-2 ring-blue-500 shadow-lg"
                    : plan.current
                      ? "opacity-75"
                      : ""
                }`}
              >
                {plan.popular && (
                  <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                    <span className="bg-blue-500 text-white text-xs font-bold px-3 py-1 rounded-full">
                      {t("pricing.popular") || "Most Popular"}
                    </span>
                  </div>
                )}
                {plan.current && (
                  <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                    <span className="bg-gray-500 text-white text-xs font-bold px-3 py-1 rounded-full">
                      {t("pricing.current") || "Current Plan"}
                    </span>
                  </div>
                )}

                <CardHeader>
                  <div
                    className={`w-12 h-12 rounded-full ${plan.bgColor} flex items-center justify-center mb-4`}
                  >
                    <Icon className={`h-6 w-6 ${plan.color}`} />
                  </div>
                  <CardTitle className="text-xl">{plan.name}</CardTitle>
                  <div className="mt-2">
                    <span className="text-4xl font-bold">{displayPrice}</span>
                    {billingPeriod && (
                      <span className="text-sm text-muted-foreground ml-1 block mt-1">
                        {billingPeriod}
                      </span>
                    )}
                  </div>
                  <p className="text-sm text-muted-foreground mt-2">
                    {plan.description}
                  </p>
                </CardHeader>

                <CardContent>
                  <ul className="space-y-3 mb-6">
                    {plan.features.map((feature, index) => (
                      <li key={index} className="flex items-start gap-2">
                        <Check className="h-5 w-5 text-green-500 shrink-0 mt-0.5" />
                        <span className="text-sm">{feature}</span>
                      </li>
                    ))}
                  </ul>

                  {plan.current ? (
                    <Button className="w-full" variant="outline" disabled>
                      {t("pricing.currentPlan") || "Current Plan"}
                    </Button>
                  ) : (
                    <Button
                      className={`w-full ${
                        plan.popular ? "bg-blue-600 hover:bg-blue-700" : ""
                      }`}
                      variant={plan.popular ? "default" : "outline"}
                      onClick={() =>
                        handlePlanSelect(
                          plan.id,
                          isPro ? selectedBillingCycle : undefined
                        )
                      }
                    >
                      {plan.id === "free"
                        ? t("pricing.selectFree") || "Continue with Free"
                        : t("pricing.upgrade") || "Upgrade to Pro"}
                    </Button>
                  )}
                </CardContent>
              </Card>
            );
          })}
        </div>

        {selectedPlan && selectedPlan !== "free" ? (
          <div className="mt-6">
            <PaymentForm
              planId={selectedPlan}
              billingCycle={selectedBillingCycle}
              planName={plans.find((p) => p.id === selectedPlan)?.name || ""}
              price={
                selectedBillingCycle === BillingCycle.MONTHLY
                  ? MONTHLY_PRICE
                  : YEARLY_PRICE
              }
              onSuccess={handlePaymentSuccess}
              onCancel={handlePaymentCancel}
            />
          </div>
        ) : selectedPlan === "free" ? (
          <div className="mt-6 text-center">
            <p className="text-sm text-muted-foreground">
              {t("pricing.freeSelected") ||
                "You've selected the Free plan. You can upgrade anytime."}
            </p>
            <Button onClick={onClose} className="mt-4">
              {t("pricing.continueFree") || "Continue with Free Plan"}
            </Button>
          </div>
        ) : (
          <div className="mt-6 text-center">
            <Button variant="ghost" onClick={onClose} className="mt-4">
              {t("common.close") || "Close"}
            </Button>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
