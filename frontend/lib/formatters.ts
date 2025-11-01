import { getCurrencySymbol } from "./currencies";

export const formatCurrency = (amount: number, currencyCode?: string) => {
  const symbol = getCurrencySymbol(currencyCode || "USD");
  return (
    symbol +
    new Intl.NumberFormat("en-US", {
      style: "decimal",
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(amount)
  );
};

export const formatDate = (dateString: string) => {
  return new Intl.DateTimeFormat("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  }).format(new Date(dateString));
};

export const getTodayDate = () => {
  return new Date().toISOString().split("T")[0];
};

