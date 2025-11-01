"use client";

import { useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useAppDispatch } from "@/lib/hooks";
import { setCredentials } from "@/lib/slices/authSlice";
import { jwtDecode } from "jwt-decode";

export default function AuthCallback() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const dispatch = useAppDispatch();

  useEffect(() => {
    const token = searchParams.get("token");

    if (token) {
      try {
        // Decode the JWT to get user info
        const decoded: any = jwtDecode(token);

        // Create user object from JWT payload
        const user = {
          id: decoded.sub,
          email: decoded.email,
          role: decoded.role || "user",
          firstName: "",
          lastName: "",
        };

        // Update Redux store
        dispatch(setCredentials({ user, token }));

        // Store in localStorage for persistence
        localStorage.setItem("token", token);
        localStorage.setItem("user", JSON.stringify(user));

        // Redirect to home
        router.push("/");
      } catch (error) {
        console.error("Failed to process OAuth callback:", error);
        router.push("/login?error=oauth_failed");
      }
    } else {
      router.push("/login?error=no_token");
    }
  }, [searchParams, dispatch, router]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 via-white to-green-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900">
      <div className="text-center">
        <div className="animate-spin rounded-full h-16 w-16 border-b-4 border-blue-600 mx-auto"></div>
        <p className="mt-4 text-muted-foreground">Completing sign in...</p>
      </div>
    </div>
  );
}
