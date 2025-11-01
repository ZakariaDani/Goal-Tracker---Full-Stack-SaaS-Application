"use client";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Calendar } from "lucide-react";
import { useTranslations } from "next-intl";
import { getCurrencySymbol } from "@/lib/currencies";

interface DepositFormProps {
  amount: string;
  date: string;
  currency?: string;
  editingId: string | null;
  onAmountChange: (value: string) => void;
  onDateChange: (value: string) => void;
  onSubmit: () => void;
  onCancel: () => void;
}

export function DepositForm({
  amount,
  date,
  currency = "USD",
  editingId,
  onAmountChange,
  onDateChange,
  onSubmit,
  onCancel,
}: DepositFormProps) {
  const t = useTranslations();

  return (
    <Card className="shadow-lg lg:col-span-1">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Calendar className="w-5 h-5" />
          {editingId ? t("deposits.editTitle") : t("deposits.title")}
        </CardTitle>
        <CardDescription>
          {editingId
            ? t("deposits.editDescription")
            : t("deposits.description")}
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="depositAmount">
            {t("deposits.amount")} ({getCurrencySymbol(currency)})
          </Label>
          <Input
            id="depositAmount"
            type="number"
            placeholder={t("deposits.amountPlaceholder")}
            value={amount}
            onChange={(e) => onAmountChange(e.target.value)}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="depositDate">{t("deposits.date")}</Label>
          <Input
            id="depositDate"
            type="date"
            value={date}
            onChange={(e) => onDateChange(e.target.value)}
          />
        </div>
        <div className="space-y-2">
          <Button
            onClick={onSubmit}
            className="w-full bg-gradient-to-r from-[#1e40af] to-[#059669] hover:opacity-90 transition-all hover:scale-105 active:scale-95"
          >
            {editingId ? t("actions.updateDeposit") : t("actions.addDeposit")}
          </Button>
          {editingId && (
            <Button
              onClick={onCancel}
              variant="outline"
              className="w-full transition-all hover:scale-105 active:scale-95"
            >
              {t("actions.cancelEdit")}
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
