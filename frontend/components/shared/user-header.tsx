"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useAppDispatch, useAppSelector } from "@/lib/hooks";
import { logout } from "@/lib/slices/authSlice";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  LogOut,
  User,
  Shield,
  AlertTriangle,
  Crown,
  Sparkles,
  BarChart3,
  Home,
} from "lucide-react";
import { useTranslations } from "next-intl";
import { useSubscription } from "@/hooks/useSubscription";
import { useSubscriptionModal } from "@/components/providers/SubscriptionProvider";

export function UserHeader() {
  const t = useTranslations();
  const router = useRouter();
  const dispatch = useAppDispatch();
  const { user } = useAppSelector((state) => state.auth);
  const { subscription, loading: subscriptionLoading } = useSubscription();
  const { showUpgradeModal } = useSubscriptionModal();
  const [showLogoutDialog, setShowLogoutDialog] = useState(false);

  const handleLogout = () => {
    // Show confirmation dialog
    setShowLogoutDialog(true);
  };

  const confirmLogout = () => {
    // Close dialog
    setShowLogoutDialog(false);

    // Clear Redux state
    dispatch(logout());

    // Clear localStorage
    localStorage.removeItem("token");
    localStorage.removeItem("user");

    // Clear sessionStorage
    sessionStorage.clear();

    // Redirect to login
    router.push("/login");
  };

  const cancelLogout = () => {
    setShowLogoutDialog(false);
  };

  if (!user) return null;

  return (
    <div className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 px-4 py-3">
      <div className="max-w-7xl mx-auto flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-gradient-to-r from-blue-600 to-green-600 flex items-center justify-center">
            {user.role === "admin" ? (
              <Shield className="w-5 h-5 text-white" />
            ) : (
              <User className="w-5 h-5 text-white" />
            )}
          </div>
          <div>
            <p className="font-medium text-sm">
              {user.firstName || user.lastName
                ? `${user.firstName || ""} ${user.lastName || ""}`.trim()
                : user.email}
            </p>
            <p className="text-xs text-muted-foreground">
              {user.role === "admin"
                ? t("common.administrator")
                : t("common.user")}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {/* Plan Badge - Clickable to show upgrade modal */}
          {!subscriptionLoading && subscription && (
            <Badge
              variant={
                subscription.planType === "PRO" ? "default" : "secondary"
              }
              className={`flex items-center gap-1 cursor-pointer transition-all hover:opacity-80 hover:scale-105 ${
                subscription.planType === "PRO"
                  ? "bg-gradient-to-r from-blue-600 to-purple-600 text-white"
                  : "bg-gray-200 dark:bg-gray-700"
              }`}
              onClick={showUpgradeModal}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  showUpgradeModal();
                }
              }}
            >
              {subscription.planType === "PRO" ? (
                <Crown className="w-3 h-3" />
              ) : (
                <Sparkles className="w-3 h-3" />
              )}
              {subscription.planType === "PRO"
                ? t("subscription.proPlan")
                : t("subscription.freePlan")}
            </Badge>
          )}

          <Button
            variant="outline"
            size="sm"
            onClick={() => router.push("/")}
            className="gap-2"
          >
            <Home className="w-4 h-4" />
            {t("analytics.home")}
          </Button>

          <Button
            variant="outline"
            size="sm"
            onClick={() => router.push("/analytics")}
            className="gap-2"
          >
            <BarChart3 className="w-4 h-4" />
            {t("analytics.title")}
          </Button>

          {user.role === "admin" && (
            <Button
              variant="outline"
              size="sm"
              onClick={() => router.push("/admin")}
            >
              <Shield className="w-4 h-4 mr-2" />
              {t("navigation.adminPanel")}
            </Button>
          )}

          <Button
            variant="ghost"
            size="sm"
            onClick={handleLogout}
            className="text-red-600 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-900/20"
          >
            <LogOut className="w-4 h-4 mr-2" />
            {t("navigation.logout")}
          </Button>
        </div>
      </div>

      {/* Logout Confirmation Dialog */}
      <Dialog open={showLogoutDialog} onOpenChange={setShowLogoutDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <AlertTriangle className="w-5 h-5 text-amber-500" />
              {t("auth.confirmLogout")}
            </DialogTitle>
            <DialogDescription>
              {t("auth.confirmLogoutMessage")}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={cancelLogout}>
              {t("common.cancel")}
            </Button>
            <Button
              onClick={confirmLogout}
              className="bg-red-600 hover:bg-red-700 text-white"
            >
              <LogOut className="w-4 h-4 mr-2" />
              {t("auth.logout")}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
