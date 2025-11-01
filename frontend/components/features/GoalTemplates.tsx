"use client";

import { useState, useEffect } from "react";
import { getGoalTemplates, GoalTemplate } from "@/lib/api/templates";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { useTranslations } from "next-intl";
import { toast } from "sonner";

interface GoalTemplatesProps {
  onSelectTemplate: (template: GoalTemplate) => void;
  token: string | null;
}

export function GoalTemplates({ onSelectTemplate, token }: GoalTemplatesProps) {
  const t = useTranslations();
  const [templates, setTemplates] = useState<GoalTemplate[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchTemplates = async () => {
      if (!token) {
        setLoading(false);
        return;
      }

      try {
        const data = await getGoalTemplates(token);
        setTemplates(data);
      } catch (err: any) {
        const errorMsg =
          err.response?.data?.message || "Failed to load templates";
        setError(errorMsg);

        if (err.response?.status === 403) {
          toast.error(t("templates.proFeature"), {
            description: t("templates.upgradeMessage"),
          });
        } else {
          toast.error(errorMsg);
        }
      } finally {
        setLoading(false);
      }
    };

    fetchTemplates();
  }, [token]);

  if (loading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {[...Array(6)].map((_, i) => (
          <Card key={i} className="animate-pulse">
            <CardHeader>
              <div className="h-6 bg-gray-200 dark:bg-gray-700 rounded w-3/4"></div>
            </CardHeader>
            <CardContent>
              <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-full mb-2"></div>
              <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-2/3"></div>
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  if (error) {
    return (
      <Card className="border-yellow-200 dark:border-yellow-800">
        <CardContent className="pt-6">
          <p className="text-center text-yellow-600 dark:text-yellow-400">
            {error}
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-semibold">{t("templates.title")}</h3>
          <p className="text-sm text-muted-foreground">
            {t("templates.description")}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {templates.map((template) => (
          <Card
            key={template.id}
            className="cursor-pointer hover:shadow-lg transition-shadow hover:border-primary"
            onClick={() => onSelectTemplate(template)}
          >
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <span className="text-2xl">{template.icon}</span>
                <span>{template.name}</span>
              </CardTitle>
              <CardDescription>{template.description}</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">
                    {t("templates.category")}:
                  </span>
                  <span className="font-medium">{template.category}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">
                    {t("templates.target")}:
                  </span>
                  <span className="font-bold text-primary">
                    ${template.targetAmount.toLocaleString()}
                  </span>
                </div>
                {template.suggestedMonthlyDeposit && (
                  <div className="flex justify-between text-xs">
                    <span className="text-muted-foreground">
                      {t("templates.suggestedMonthly")}:
                    </span>
                    <span className="font-medium">
                      ${template.suggestedMonthlyDeposit.toLocaleString()}/mo
                    </span>
                  </div>
                )}
              </div>
              <Button className="w-full mt-4" variant="outline">
                {t("templates.useTemplate")}
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
