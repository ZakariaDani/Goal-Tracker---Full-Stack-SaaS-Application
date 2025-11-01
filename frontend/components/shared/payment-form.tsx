"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { CreditCard, Lock, CheckCircle } from "lucide-react";
import { toast } from "sonner";
import { useSubscription } from "@/hooks/useSubscription";
import { PlanType, BillingCycle } from "@/types/subscription";

interface PaymentFormProps {
  planId: string;
  planName: string;
  price: number;
  billingCycle: BillingCycle;
  onSuccess: () => void;
  onCancel: () => void;
}

export function PaymentForm({
  planId,
  planName,
  price,
  billingCycle,
  onSuccess,
  onCancel,
}: PaymentFormProps) {
  const t = useTranslations();
  const { upgrade } = useSubscription();
  const [isProcessing, setIsProcessing] = useState(false);
  const [formData, setFormData] = useState({
    cardNumber: "",
    expiryDate: "",
    cvv: "",
    cardholderName: "",
  });

  const handleInputChange = (field: string, value: string) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const formatCardNumber = (value: string) => {
    // Remove all non-digits
    const digits = value.replace(/\D/g, "");
    // Add spaces every 4 digits
    return digits.replace(/(\d{4})(?=\d)/g, "$1 ").substring(0, 19);
  };

  const formatExpiryDate = (value: string) => {
    // Remove all non-digits
    const digits = value.replace(/\D/g, "");
    // Add slash after 2 digits
    if (digits.length >= 2) {
      return digits.substring(0, 2) + "/" + digits.substring(2, 4);
    }
    return digits;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    setIsProcessing(true);

    try {
      // Simulate payment processing (e.g., Stripe integration)
      await new Promise((resolve) => setTimeout(resolve, 2000));

      // Calculate end date based on billing cycle
      const now = new Date();
      const endDate = new Date(now);
      if (billingCycle === BillingCycle.MONTHLY) {
        endDate.setMonth(endDate.getMonth() + 1);
      } else if (billingCycle === BillingCycle.YEARLY) {
        endDate.setFullYear(endDate.getFullYear() + 1);
      }

      // Create subscription via API
      await upgrade({
        planType: PlanType.PRO,
        billingCycle,
        price,
        endDate: endDate.toISOString(),
      });

      toast.success(
        t("payment.success", { planName }) ||
          `Successfully upgraded to ${planName}!`
      );

      onSuccess();
    } catch (error: unknown) {
      console.error("Payment processing failed:", error);

      // Extract error message
      let errorMessage =
        t("payment.error.generic") || "Payment failed. Please try again.";

      if (error && typeof error === "object") {
        const err = error as any;
        if (err.message) {
          errorMessage = err.message;
        }
      }

      toast.error(errorMessage);
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <Card className="w-full max-w-md mx-auto">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <CreditCard className="h-5 w-5" />
          {t("payment.title", { planName }) || `Payment for ${planName}`}
        </CardTitle>
        <div className="text-sm text-muted-foreground">
          {t("payment.upgradingTo") || "Upgrading to"}{" "}
          <strong>{planName}</strong> - ${price.toFixed(2)}
          {billingCycle === BillingCycle.MONTHLY ? "/month" : "/year"}
        </div>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="cardholderName">
              {t("payment.cardholderName")}
            </Label>
            <Input
              id="cardholderName"
              type="text"
              placeholder={t("payment.cardholderNamePlaceholder")}
              value={formData.cardholderName}
              onChange={(e) =>
                handleInputChange("cardholderName", e.target.value)
              }
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="cardNumber">{t("payment.cardNumber")}</Label>
            <Input
              id="cardNumber"
              type="text"
              placeholder="1234 5678 9012 3456"
              value={formData.cardNumber}
              onChange={(e) =>
                handleInputChange(
                  "cardNumber",
                  formatCardNumber(e.target.value)
                )
              }
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="expiryDate">{t("payment.expiryDate")}</Label>
              <Input
                id="expiryDate"
                type="text"
                placeholder="MM/YY"
                value={formData.expiryDate}
                onChange={(e) =>
                  handleInputChange(
                    "expiryDate",
                    formatExpiryDate(e.target.value)
                  )
                }
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="cvv">{t("payment.cvv")}</Label>
              <Input
                id="cvv"
                type="text"
                placeholder="123"
                value={formData.cvv}
                onChange={(e) =>
                  handleInputChange(
                    "cvv",
                    e.target.value.replace(/\D/g, "").substring(0, 4)
                  )
                }
                required
              />
            </div>
          </div>

          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <Lock className="h-3 w-3" />
            {t("payment.securePayment")}
          </div>

          <div className="flex gap-2 pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={onCancel}
              className="flex-1"
              disabled={isProcessing}
            >
              {t("payment.cancel")}
            </Button>
            <Button type="submit" className="flex-1" disabled={isProcessing}>
              {isProcessing ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                  {t("payment.processing")}
                </>
              ) : (
                <>
                  <CheckCircle className="h-4 w-4 mr-2" />
                  {t("payment.subscribe")}
                </>
              )}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
