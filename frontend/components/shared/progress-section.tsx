"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Progress } from "@/components/ui/progress";
import { TrendingUp, CheckCircle2 } from "lucide-react";
import { useTranslations } from "next-intl";
import { formatCurrency, formatDate } from "@/lib/formatters";
import { getCurrencySymbol } from "@/lib/currencies";

interface ProgressSectionProps {
  progressPercentage: number;
  totalDeposited: number;
  targetAmount: number;
  currency?: string;
  goalReachedDate?: string | null;
}

export function ProgressSection({
  progressPercentage,
  totalDeposited,
  targetAmount,
  currency = "USD",
  goalReachedDate,
}: ProgressSectionProps) {
  const t = useTranslations();

  return (
    <Card className="shadow-lg">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <TrendingUp className="w-5 h-5" />
          {t("summary.goalProgress")}
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        <Progress value={progressPercentage} className="h-3" />
        <div className="flex justify-between text-sm text-muted-foreground">
          <span>{getCurrencySymbol(currency)}0</span>
          <span className="font-semibold text-foreground">
            {formatCurrency(totalDeposited, currency)} /{" "}
            {formatCurrency(targetAmount, currency)}
          </span>
          <span>{formatCurrency(targetAmount, currency)}</span>
        </div>
        {goalReachedDate && (
          <Alert className="border-[#059669] bg-green-50 dark:bg-green-950 animate-scaleIn">
            <CheckCircle2 className="h-4 w-4 text-[#059669]" />
            <AlertTitle className="text-[#059669]">
              {t("alerts.goalReachedTitle")}
            </AlertTitle>
            <AlertDescription className="text-green-800 dark:text-green-200">
              {t("alerts.goalReachedMessage", {
                date: formatDate(goalReachedDate),
              })}
            </AlertDescription>
          </Alert>
        )}
      </CardContent>
    </Card>
  );
}
