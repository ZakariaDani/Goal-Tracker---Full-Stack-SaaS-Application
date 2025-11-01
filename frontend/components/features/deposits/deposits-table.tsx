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
import { Edit, Trash2, PiggyBank } from "lucide-react";
import { useTranslations } from "next-intl";
import { Deposit } from "@/types/goal";
import { formatCurrency, formatDate } from "@/lib/formatters";

interface DepositsTableProps {
  deposits: Array<Deposit & { cumulative: number }>;
  targetAmount: number;
  currency?: string;
  editingId: string | null;
  onEdit: (deposit: Deposit) => void;
  onDelete: (id: string) => void;
}

export function DepositsTable({
  deposits,
  targetAmount,
  currency = "USD",
  editingId,
  onEdit,
  onDelete,
}: DepositsTableProps) {
  const t = useTranslations();

  if (deposits.length === 0) {
    return (
      <Card className="shadow-lg lg:col-span-2">
        <CardHeader>
          <CardTitle>{t("deposits.history")}</CardTitle>
          <CardDescription>{t("deposits.historyDescription")}</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="text-center py-12 text-muted-foreground">
            <PiggyBank className="w-16 h-16 mx-auto mb-4 opacity-20" />
            <p>{t("deposits.noDeposits")}</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="shadow-lg lg:col-span-2">
      <CardHeader>
        <CardTitle>{t("deposits.history")}</CardTitle>
        <CardDescription>{t("deposits.historyDescription")}</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="rounded-md border overflow-auto max-h-[500px]">
          <Table>
            <TableHeader className="sticky top-0 bg-background">
              <TableRow>
                <TableHead className="w-12">{t("table.number")}</TableHead>
                <TableHead>{t("table.date")}</TableHead>
                <TableHead className="text-right">
                  {t("table.deposit")}
                </TableHead>
                <TableHead className="text-right">
                  {t("table.cumulative")}
                </TableHead>
                <TableHead className="text-right">
                  {t("table.remaining")}
                </TableHead>
                <TableHead className="w-24 text-center">
                  {t("table.actions")}
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {deposits.map((deposit, index) => {
                const remaining = Math.max(
                  0,
                  targetAmount - deposit.cumulative
                );
                const isGoalRow =
                  deposit.cumulative >= targetAmount &&
                  (index === 0 ||
                    deposits[index - 1].cumulative < targetAmount);

                return (
                  <TableRow
                    key={deposit.id}
                    className={`transition-all hover:bg-muted/50 ${
                      isGoalRow
                        ? "bg-green-50 dark:bg-green-950/30 border-l-4 border-l-[#059669] font-semibold"
                        : ""
                    } ${
                      editingId === deposit.id
                        ? "bg-blue-50 dark:bg-blue-950/30"
                        : ""
                    }`}
                  >
                    <TableCell>{index + 1}</TableCell>
                    <TableCell className="whitespace-nowrap">
                      {formatDate(deposit.date)}
                    </TableCell>
                    <TableCell className="text-right font-medium text-[#059669] dark:text-green-400">
                      {formatCurrency(deposit.amount, currency)}
                    </TableCell>
                    <TableCell className="text-right">
                      {formatCurrency(deposit.cumulative, currency)}
                    </TableCell>
                    <TableCell className="text-right text-orange-600 dark:text-orange-400">
                      {formatCurrency(remaining, currency)}
                    </TableCell>
                    <TableCell>
                      <div className="flex gap-1 justify-center">
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => onEdit(deposit)}
                          className="h-8 w-8 hover:bg-blue-100 dark:hover:bg-blue-900 transition-all hover:scale-110"
                        >
                          <Edit className="w-4 h-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => onDelete(deposit.id)}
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
