"use client";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Eye, Edit, Trash2, PiggyBank, TrendingUp } from "lucide-react";
import { useTranslations } from "next-intl";
import { Goal } from "@/types/goal";
import { formatCurrency } from "@/lib/formatters";

interface GoalsTableProps {
  goals: Goal[];
  onView: (id: string) => void;
  onEdit: (goal: Goal) => void;
  onDelete: (id: string) => void;
  calculateStats: (goal: Goal) => {
    totalDeposited: number;
    remaining: number;
    percentage: number;
  };
}

export function GoalsTable({
  goals,
  onView,
  onEdit,
  onDelete,
  calculateStats,
}: GoalsTableProps) {
  const t = useTranslations();

  if (goals.length === 0) {
    return (
      <Card className="shadow-lg">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <TrendingUp className="w-5 h-5" />
            {t("app.title")}
          </CardTitle>
          <CardDescription>{t("app.description")}</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="text-center py-12 text-muted-foreground">
            <PiggyBank className="w-16 h-16 mx-auto mb-4 opacity-20" />
            <p className="mb-2">{t("goals.noGoals")}</p>
            <p className="text-sm">{t("goals.noGoalsDescription")}</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="shadow-lg">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <TrendingUp className="w-5 h-5" />
          {t("app.title")}
        </CardTitle>
        <CardDescription>{t("app.description")}</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="rounded-md border overflow-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>{t("table.goalName")}</TableHead>
                <TableHead>{t("table.category")}</TableHead>
                <TableHead className="text-right">
                  {t("table.target")}
                </TableHead>
                <TableHead className="text-right">
                  {t("table.deposited")}
                </TableHead>
                <TableHead className="text-right">
                  {t("table.remaining")}
                </TableHead>
                <TableHead className="text-center">
                  {t("table.progress")}
                </TableHead>
                <TableHead className="text-center">
                  {t("table.actions")}
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {goals.map((goal) => {
                const stats = calculateStats(goal);
                return (
                  <TableRow
                    key={goal.id}
                    className={`transition-all hover:bg-muted/50 ${
                      stats.percentage >= 100
                        ? "bg-green-50 dark:bg-green-950/30"
                        : ""
                    }`}
                  >
                    <TableCell>
                      <div>
                        <p className="font-medium">{goal.name}</p>
                        {goal.description && (
                          <p className="text-sm text-muted-foreground">
                            {goal.description}
                          </p>
                        )}
                      </div>
                    </TableCell>
                    <TableCell>
                      <span className="text-sm text-muted-foreground">
                        {goal.category || "-"}
                      </span>
                    </TableCell>
                    <TableCell className="text-right font-medium text-[#1e40af] dark:text-blue-400">
                      {formatCurrency(goal.targetAmount, goal.currency)}
                    </TableCell>
                    <TableCell className="text-right font-medium text-[#059669] dark:text-green-400">
                      {formatCurrency(stats.totalDeposited, goal.currency)}
                    </TableCell>
                    <TableCell className="text-right text-orange-600 dark:text-orange-400">
                      {formatCurrency(stats.remaining, goal.currency)}
                    </TableCell>
                    <TableCell className="text-center">
                      <div className="flex items-center gap-2">
                        <div className="flex-1 h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
                          <div
                            className="h-full bg-gradient-to-r from-[#1e40af] to-[#059669] transition-all duration-500"
                            style={{ width: `${stats.percentage}%` }}
                          />
                        </div>
                        <span className="text-sm font-medium w-12 text-right">
                          {stats.percentage.toFixed(0)}%
                        </span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex gap-1 justify-center">
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => onView(goal.id)}
                          className="h-8 w-8 hover:bg-blue-100 dark:hover:bg-blue-900 transition-all hover:scale-110"
                        >
                          <Eye className="w-4 h-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => onEdit(goal)}
                          className="h-8 w-8 hover:bg-yellow-100 dark:hover:bg-yellow-900 transition-all hover:scale-110"
                        >
                          <Edit className="w-4 h-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => onDelete(goal.id)}
                          className="h-8 w-8 hover:bg-red-100 dark:hover:bg-red-900 hover:text-red-600 transition-all hover:scale-110"
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </div>
      </CardContent>
    </Card>
  );
}
