"use client";

import { useState, useEffect } from "react";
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Target, Sparkles } from "lucide-react";
import { useTranslations } from "next-intl";
import { Goal } from "@/types/goal";
import { GoalTemplates } from "@/components/features/GoalTemplates";
import { GoalTemplate } from "@/lib/api/templates";
import { useAppSelector } from "@/lib/hooks";
import { CURRENCIES } from "@/lib/currencies";

interface GoalFormProps {
  editingGoal?: Goal | null;
  onSubmit: (data: {
    name: string;
    targetAmount: number;
    description: string;
    category: string;
    currency: string;
  }) => void;
  onCancel: () => void;
}

export function GoalForm({ editingGoal, onSubmit, onCancel }: GoalFormProps) {
  const t = useTranslations();
  const { token } = useAppSelector((state) => state.auth);
  const [goalName, setGoalName] = useState("");
  const [targetAmount, setTargetAmount] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("");
  const [currency, setCurrency] = useState("USD");
  const [showTemplates, setShowTemplates] = useState(false);

  useEffect(() => {
    if (editingGoal) {
      setGoalName(editingGoal.name);
      setTargetAmount(editingGoal.targetAmount.toString());
      setDescription(editingGoal.description || "");
      setCategory(editingGoal.category || "");
      setCurrency(editingGoal.currency || "USD");
      setShowTemplates(false); // Don't show templates when editing
    }
  }, [editingGoal]);

  const handleSubmit = () => {
    onSubmit({
      name: goalName,
      targetAmount: parseFloat(targetAmount),
      description,
      category,
      currency,
    });
  };

  const handleSelectTemplate = (template: GoalTemplate) => {
    setGoalName(template.name);
    setTargetAmount(template.targetAmount.toString());
    setDescription(template.description);
    setCategory(template.category);
    setShowTemplates(false); // Close templates view
  };

  return (
    <Card className="shadow-lg animate-slideIn">
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="flex items-center gap-2">
              <Target className="w-5 h-5" />
              {editingGoal ? t("goals.editTitle") : t("goals.addTitle")}
            </CardTitle>
            <CardDescription>
              {editingGoal
                ? t("goals.editDescription")
                : t("goals.addDescription")}
            </CardDescription>
          </div>
          {!editingGoal && (
            <Button
              variant="outline"
              size="sm"
              onClick={() => setShowTemplates(!showTemplates)}
              className="gap-2"
            >
              <Sparkles className="h-4 w-4" />
              {showTemplates
                ? t("templates.manualEntry")
                : t("templates.useTemplate")}
            </Button>
          )}
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {showTemplates && !editingGoal ? (
          <GoalTemplates
            onSelectTemplate={handleSelectTemplate}
            token={token}
          />
        ) : (
          <>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label htmlFor="goalName">{t("goals.name")} *</Label>
                <Input
                  id="goalName"
                  placeholder={t("goals.namePlaceholder")}
                  value={goalName}
                  onChange={(e) => setGoalName(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="targetAmount">
                  {t("goals.targetAmount")} *
                </Label>
                <Input
                  id="targetAmount"
                  type="number"
                  placeholder={t("goals.targetPlaceholder")}
                  value={targetAmount}
                  onChange={(e) => setTargetAmount(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="currency">{t("goals.currency")} *</Label>
                <Select value={currency} onValueChange={setCurrency}>
                  <SelectTrigger id="currency">
                    <SelectValue placeholder={t("goals.selectCurrency")} />
                  </SelectTrigger>
                  <SelectContent>
                    {CURRENCIES.map((curr) => (
                      <SelectItem key={curr.code} value={curr.code}>
                        {curr.symbol} - {curr.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="category">{t("goals.category")}</Label>
                <Input
                  id="category"
                  placeholder={t("goals.categoryPlaceholder")}
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="description">{t("goals.description")}</Label>
                <Input
                  id="description"
                  placeholder={t("goals.descriptionPlaceholder")}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                />
              </div>
            </div>
            <div className="flex gap-2">
              <Button
                onClick={handleSubmit}
                className="bg-gradient-to-r from-[#1e40af] to-[#059669] hover:opacity-90 transition-all hover:scale-105 active:scale-95"
              >
                {editingGoal ? t("actions.updateGoal") : t("actions.addGoal")}
              </Button>
              <Button
                variant="outline"
                onClick={onCancel}
                className="transition-all hover:scale-105 active:scale-95"
              >
                {t("navigation.cancel")}
              </Button>
            </div>
          </>
        )}
      </CardContent>
    </Card>
  );
}
