"use client";

import { useState, useEffect } from "react";
import {
  getAdvancedAnalytics,
  AdvancedAnalytics as AnalyticsData,
} from "@/lib/api/analytics";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { useTranslations } from "next-intl";
import { toast } from "sonner";
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  Area,
  AreaChart,
} from "recharts";
import {
  TrendingUp,
  TrendingDown,
  Minus,
  Calendar,
  Target,
} from "lucide-react";
import { getCurrencySymbol } from "@/lib/currencies";

interface AdvancedAnalyticsProps {
  token: string | null;
}

const COLORS = [
  "#0088FE",
  "#00C49F",
  "#FFBB28",
  "#FF8042",
  "#8884D8",
  "#82CA9D",
  "#FFC658",
  "#FF6B9D",
];

export function AdvancedAnalytics({ token }: AdvancedAnalyticsProps) {
  const t = useTranslations();
  const [analytics, setAnalytics] = useState<AnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchAnalytics = async () => {
      if (!token) {
        setLoading(false);
        return;
      }

      try {
        const data = await getAdvancedAnalytics(token);
        setAnalytics(data);
      } catch (err: any) {
        const errorMsg =
          err.response?.data?.message || "Failed to load analytics";
        setError(errorMsg);

        if (err.response?.status === 403) {
          toast.error("Advanced analytics is a PRO feature", {
            description:
              "Please upgrade to access advanced analytics and charts.",
          });
        } else {
          toast.error(errorMsg);
        }
      } finally {
        setLoading(false);
      }
    };

    fetchAnalytics();
  }, [token]);

  if (loading) {
    return (
      <div className="space-y-4">
        {[...Array(3)].map((_, i) => (
          <Card key={i} className="animate-pulse">
            <CardHeader>
              <div className="h-6 bg-gray-200 dark:bg-gray-700 rounded w-1/4"></div>
            </CardHeader>
            <CardContent>
              <div className="h-64 bg-gray-200 dark:bg-gray-700 rounded"></div>
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  if (error || !analytics) {
    return (
      <Card className="border-yellow-200 dark:border-yellow-800">
        <CardContent className="pt-6">
          <p className="text-center text-yellow-600 dark:text-yellow-400">
            {error || "No analytics data available"}
          </p>
        </CardContent>
      </Card>
    );
  }

  const {
    monthlyTrendsByCurrency,
    categoryBreakdownByCurrency,
    goalProgressChart,
    depositTrendsByCurrency,
    savingsVelocityByCurrency,
    predictions,
  } = analytics;

  return (
    <div className="space-y-6">
      {/* Savings Velocity Cards - One per Currency */}
      {savingsVelocityByCurrency.map((velocity) => (
        <Card key={velocity.currency}>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="h-5 w-5" />
              Savings Velocity ({getCurrencySymbol(velocity.currency)})
            </CardTitle>
            <CardDescription>
              Your savings rate over the last 30 days
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="space-y-2">
                <p className="text-sm text-muted-foreground">Last 30 Days</p>
                <p className="text-2xl font-bold text-primary">
                  {getCurrencySymbol(velocity.currency)}
                  {velocity.last30Days.toLocaleString()}
                </p>
              </div>
              <div className="space-y-2">
                <p className="text-sm text-muted-foreground">
                  Previous 30 Days
                </p>
                <p className="text-2xl font-bold">
                  {getCurrencySymbol(velocity.currency)}
                  {velocity.previous30Days.toLocaleString()}
                </p>
              </div>
              <div className="space-y-2">
                <p className="text-sm text-muted-foreground">Change</p>
                <div className="flex items-center gap-2">
                  {velocity.trend === "up" && (
                    <TrendingUp className="h-5 w-5 text-green-500" />
                  )}
                  {velocity.trend === "down" && (
                    <TrendingDown className="h-5 w-5 text-red-500" />
                  )}
                  {velocity.trend === "stable" && (
                    <Minus className="h-5 w-5 text-gray-500" />
                  )}
                  <p
                    className={`text-2xl font-bold ${
                      velocity.trend === "up"
                        ? "text-green-500"
                        : velocity.trend === "down"
                          ? "text-red-500"
                          : "text-gray-500"
                    }`}
                  >
                    {velocity.changePercentage > 0 ? "+" : ""}
                    {velocity.changePercentage}%
                  </p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      ))}

      {/* Monthly Trends Charts - One per Currency */}
      {monthlyTrendsByCurrency.map((currencyTrends) => (
        <Card key={currencyTrends.currency}>
          <CardHeader>
            <CardTitle>
              Monthly Savings Trends (
              {getCurrencySymbol(currencyTrends.currency)})
            </CardTitle>
            <CardDescription>
              Your deposit activity over the last 12 months
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <AreaChart data={currencyTrends.data}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis
                  dataKey="month"
                  tickFormatter={(value) => {
                    const date = new Date(value + "-01");
                    return date.toLocaleDateString("en-US", {
                      month: "short",
                      year: "2-digit",
                    });
                  }}
                />
                <YAxis />
                <Tooltip
                  formatter={(value: number) =>
                    `${getCurrencySymbol(currencyTrends.currency)}${value.toLocaleString()}`
                  }
                  labelFormatter={(label) => {
                    const date = new Date(label + "-01");
                    return date.toLocaleDateString("en-US", {
                      month: "long",
                      year: "numeric",
                    });
                  }}
                />
                <Legend />
                <Area
                  type="monotone"
                  dataKey="deposited"
                  stroke="#8884d8"
                  fill="#8884d8"
                  name="Deposited"
                />
              </AreaChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      ))}

      {/* Goal Progress Chart */}
      <Card>
        <CardHeader>
          <CardTitle>Goal Progress Overview</CardTitle>
          <CardDescription>
            Progress percentage for your recent goals
          </CardDescription>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={goalProgressChart}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis
                dataKey="goalName"
                angle={-45}
                textAnchor="end"
                height={100}
              />
              <YAxis domain={[0, 100]} />
              <Tooltip formatter={(value: number) => `${value.toFixed(1)}%`} />
              <Legend />
              <Bar
                dataKey="progressPercentage"
                fill="#00C49F"
                name="Progress %"
              />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* Category Breakdown - One per Currency */}
      {categoryBreakdownByCurrency.map(
        (currencyCategories) =>
          currencyCategories.data.length > 0 && (
            <Card key={currencyCategories.currency}>
              <CardHeader>
                <CardTitle>
                  Category Breakdown (
                  {getCurrencySymbol(currencyCategories.currency)})
                </CardTitle>
                <CardDescription>
                  Your savings distributed by category
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <ResponsiveContainer width="100%" height={300}>
                    <PieChart>
                      <Pie
                        data={currencyCategories.data as any}
                        dataKey="totalTarget"
                        nameKey="category"
                        cx="50%"
                        cy="50%"
                        outerRadius={80}
                        label={(entry: any) =>
                          `${entry.percentage.toFixed(0)}%`
                        }
                        labelLine={false}
                      >
                        {currencyCategories.data.map((entry, index) => (
                          <Cell
                            key={`cell-${index}`}
                            fill={COLORS[index % COLORS.length]}
                          />
                        ))}
                      </Pie>
                      <Tooltip
                        formatter={(value: number) =>
                          `${getCurrencySymbol(currencyCategories.currency)}${value.toLocaleString()}`
                        }
                      />
                      <Legend />
                    </PieChart>
                  </ResponsiveContainer>

                  <div className="space-y-3">
                    {currencyCategories.data.map((cat, index) => (
                      <div
                        key={cat.category}
                        className="flex items-center justify-between p-3 border rounded"
                      >
                        <div className="flex items-center gap-2">
                          <div
                            className="w-4 h-4 rounded"
                            style={{
                              backgroundColor: COLORS[index % COLORS.length],
                            }}
                          />
                          <div>
                            <p className="font-medium">{cat.category}</p>
                            <p className="text-xs text-muted-foreground">
                              {cat.count} goal{cat.count !== 1 ? "s" : ""}
                            </p>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="font-bold">
                            {getCurrencySymbol(currencyCategories.currency)}
                            {cat.totalTarget.toLocaleString()}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            {cat.percentage.toFixed(1)}%
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>
          )
      )}

      {/* Cumulative Deposits Trend - One per Currency */}
      {depositTrendsByCurrency.map(
        (currencyTrends) =>
          currencyTrends.data.length > 0 && (
            <Card key={currencyTrends.currency}>
              <CardHeader>
                <CardTitle>
                  Cumulative Savings Growth (
                  {getCurrencySymbol(currencyTrends.currency)})
                </CardTitle>
                <CardDescription>Your total savings over time</CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <LineChart data={currencyTrends.data}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis
                      dataKey="date"
                      tickFormatter={(value) =>
                        new Date(value).toLocaleDateString("en-US", {
                          month: "short",
                          day: "numeric",
                        })
                      }
                    />
                    <YAxis />
                    <Tooltip
                      formatter={(value: number) =>
                        `${getCurrencySymbol(currencyTrends.currency)}${value.toLocaleString()}`
                      }
                      labelFormatter={(label) =>
                        new Date(label).toLocaleDateString()
                      }
                    />
                    <Legend />
                    <Line
                      type="monotone"
                      dataKey="cumulativeAmount"
                      stroke="#8884d8"
                      strokeWidth={2}
                      name="Total Saved"
                    />
                  </LineChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          )
      )}

      {/* Predictions */}
      {predictions.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Target className="h-5 w-5" />
              Goal Completion Predictions
            </CardTitle>
            <CardDescription>
              Estimated completion dates based on your savings patterns
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {predictions.map((pred: any) => (
                <div
                  key={pred.goalId}
                  className="flex items-center justify-between p-4 border rounded hover:bg-accent transition-colors"
                >
                  <div className="space-y-1">
                    <p className="font-medium">{pred.goalName}</p>
                    <p className="text-sm text-muted-foreground">
                      {getCurrencySymbol(pred.currency)}
                      {pred.remainingAmount.toLocaleString()} remaining
                    </p>
                  </div>
                  <div className="text-right">
                    <div className="flex items-center gap-2 text-primary">
                      <Calendar className="h-4 w-4" />
                      <p className="font-bold">
                        {new Date(
                          pred.estimatedCompletionDate
                        ).toLocaleDateString("en-US", {
                          month: "short",
                          day: "numeric",
                          year: "numeric",
                        })}
                      </p>
                    </div>
                    <p className="text-xs text-muted-foreground">
                      ~{pred.daysRemaining} days remaining
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
