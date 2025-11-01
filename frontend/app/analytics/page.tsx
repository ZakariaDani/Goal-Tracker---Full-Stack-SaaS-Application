"use client";

import { useEffect, useState } from "react";
import { AdvancedAnalytics } from "@/components/features/AdvancedAnalytics";
import { ExportButtons } from "@/components/features/ExportButtons";
import { useRouter } from "next/navigation";
import { BarChart3, Crown, Lock } from "lucide-react";
import { useSubscription } from "@/hooks/useSubscription";
import { useSubscriptionModal } from "@/components/providers/SubscriptionProvider";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { UserHeader } from "@/components/shared/user-header";

export default function AnalyticsPage() {
  const [token, setToken] = useState<string | null>(null);
  const router = useRouter();
  const { subscription, loading } = useSubscription();
  const { showUpgradeModal } = useSubscriptionModal();

  useEffect(() => {
    const storedToken = localStorage.getItem("token");
    if (!storedToken) {
      router.push("/login");
      return;
    }
    setToken(storedToken);
  }, [router]);

  if (!token) {
    return null;
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-green-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900">
        <UserHeader />
        <div className="container mx-auto py-8 px-4">
          <div className="flex items-center justify-center min-h-[400px]">
            <div className="text-center">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
              <p className="mt-4 text-muted-foreground">Loading...</p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Check if user has PRO plan
  if (subscription && subscription.planType !== "PRO") {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-green-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900">
        <UserHeader />
        <div className="container mx-auto py-8 px-4 space-y-8">
          <div className="flex items-center gap-3">
            <BarChart3 className="h-8 w-8 text-primary" />
            <div>
              <h1 className="text-3xl font-bold">Advanced Analytics</h1>
              <p className="text-muted-foreground">
                Deep insights into your savings behavior and goal progress
              </p>
            </div>
          </div>

          <Card className="border-2 border-blue-200 dark:border-blue-800">
            <CardHeader className="text-center">
              <div className="flex justify-center mb-4">
                <div className="p-4 bg-gradient-to-r from-blue-600 to-purple-600 rounded-full">
                  <Lock className="h-8 w-8 text-white" />
                </div>
              </div>
              <CardTitle className="text-2xl">PRO Feature</CardTitle>
              <CardDescription className="text-base">
                Advanced Analytics is available exclusively for PRO plan
                subscribers
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-3">
                <h3 className="font-semibold text-lg">
                  What you'll get with PRO:
                </h3>
                <ul className="space-y-2 text-sm">
                  <li className="flex items-start gap-2">
                    <BarChart3 className="h-5 w-5 text-blue-600 mt-0.5 flex-shrink-0" />
                    <span>
                      <strong>Monthly Trends:</strong> Track your savings
                      velocity over 12 months
                    </span>
                  </li>
                  <li className="flex items-start gap-2">
                    <BarChart3 className="h-5 w-5 text-blue-600 mt-0.5 flex-shrink-0" />
                    <span>
                      <strong>Category Breakdown:</strong> Visualize spending by
                      category with charts
                    </span>
                  </li>
                  <li className="flex items-start gap-2">
                    <BarChart3 className="h-5 w-5 text-blue-600 mt-0.5 flex-shrink-0" />
                    <span>
                      <strong>Goal Progress:</strong> Compare progress across
                      all your goals
                    </span>
                  </li>
                  <li className="flex items-start gap-2">
                    <BarChart3 className="h-5 w-5 text-blue-600 mt-0.5 flex-shrink-0" />
                    <span>
                      <strong>Predictions:</strong> AI-powered completion date
                      estimates
                    </span>
                  </li>
                  <li className="flex items-start gap-2">
                    <BarChart3 className="h-5 w-5 text-blue-600 mt-0.5 flex-shrink-0" />
                    <span>
                      <strong>Export Options:</strong> Download reports as PDF
                      or CSV
                    </span>
                  </li>
                </ul>
              </div>

              <div className="flex flex-col gap-3">
                <Button
                  onClick={showUpgradeModal}
                  className="w-full bg-gradient-to-r from-blue-600 to-purple-600 hover:opacity-90 text-white"
                  size="lg"
                >
                  <Crown className="h-5 w-5 mr-2" />
                  Upgrade to PRO
                </Button>
                <Button
                  onClick={() => router.push("/")}
                  variant="outline"
                  className="w-full"
                >
                  Back to Dashboard
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-green-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900">
      <UserHeader />
      <div className="container mx-auto py-8 px-4 space-y-8">
        <div className="flex items-center gap-3">
          <BarChart3 className="h-8 w-8 text-primary" />
          <div>
            <h1 className="text-3xl font-bold">Advanced Analytics</h1>
            <p className="text-muted-foreground">
              Deep insights into your savings behavior and goal progress
            </p>
          </div>
        </div>

        <ExportButtons token={token} />

        <AdvancedAnalytics token={token} />
      </div>
    </div>
  );
}
