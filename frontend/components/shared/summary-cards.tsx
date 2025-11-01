"use client";

import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { formatCurrency } from "@/lib/formatters";

interface SummaryCard {
  label: string;
  value: number;
  colorClass: string;
  staggerClass?: string;
  isPercentage?: boolean;
  currency?: string;
}

interface SummaryCardsProps {
  cards: SummaryCard[];
}

export function SummaryCards({ cards }: SummaryCardsProps) {
  // Determine grid columns based on number of cards
  const gridColsClass =
    cards.length === 4
      ? "md:grid-cols-2 lg:grid-cols-4"
      : cards.length === 3
        ? "md:grid-cols-3"
        : "md:grid-cols-2";

  return (
    <div className={`grid grid-cols-1 ${gridColsClass} gap-4`}>
      {cards.map((card, index) => (
        <Card
          key={index}
          className={`shadow-lg border-2 transition-all hover:shadow-xl hover:scale-105 animate-scaleIn ${
            card.staggerClass || ""
          }`}
        >
          <CardHeader className="pb-3">
            <CardDescription>{card.label}</CardDescription>
            <CardTitle className={`text-2xl ${card.colorClass}`}>
              {card.isPercentage
                ? `${card.value.toFixed(1)}%`
                : formatCurrency(card.value, card.currency)}
            </CardTitle>
          </CardHeader>
        </Card>
      ))}
    </div>
  );
}
