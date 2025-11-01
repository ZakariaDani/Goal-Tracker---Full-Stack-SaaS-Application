"use client";

import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { CheckCircle2, AlertCircle } from "lucide-react";
import { useTranslations } from "next-intl";

interface AlertMessageProps {
  show: boolean;
  type: "error" | "success";
  message: string;
}

export function AlertMessage({ show, type, message }: AlertMessageProps) {
  const t = useTranslations();

  if (!show) return null;

  return (
    <Alert
      variant={type === "error" ? "destructive" : "default"}
      className={`animate-slideIn ${
        type === "success"
          ? "border-[#059669] bg-green-50 dark:bg-green-950"
          : ""
      }`}
    >
      {type === "success" ? (
        <CheckCircle2 className="h-4 w-4 text-[#059669]" />
      ) : (
        <AlertCircle className="h-4 w-4" />
      )}
      <AlertTitle className={type === "success" ? "text-[#059669]" : ""}>
        {type === "success" ? t("alerts.success") : t("alerts.error")}
      </AlertTitle>
      <AlertDescription
        className={
          type === "success" ? "text-green-800 dark:text-green-200" : ""
        }
      >
        {message}
      </AlertDescription>
    </Alert>
  );
}
