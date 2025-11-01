"use client";

import { useState } from "react";
import { useAppSelector } from "@/lib/hooks";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Eye, EyeOff } from "lucide-react";

export function AuthDebugPanel() {
  const [isVisible, setIsVisible] = useState(false);
  const { user, token } = useAppSelector((state) => state.auth);

  if (process.env.NODE_ENV === "production") return null;

  // Decode JWT token
  const decodeToken = (token: string | null) => {
    if (!token) return null;
    try {
      const parts = token.split(".");
      if (parts.length !== 3) return null;
      const payload = JSON.parse(atob(parts[1]));
      return payload;
    } catch {
      return null;
    }
  };

  const decodedToken = decodeToken(token);

  return (
    <div className="fixed bottom-4 right-4 z-50">
      <Button
        onClick={() => setIsVisible(!isVisible)}
        variant="outline"
        size="sm"
        className="mb-2 bg-yellow-100 dark:bg-yellow-900 border-yellow-400"
      >
        {isVisible ? (
          <EyeOff className="w-4 h-4" />
        ) : (
          <Eye className="w-4 h-4" />
        )}
        <span className="ml-2">Debug Auth</span>
      </Button>

      {isVisible && (
        <Card className="p-4 max-w-md bg-white dark:bg-gray-800 shadow-xl border-2 border-yellow-400">
          <h3 className="font-bold text-lg mb-3 text-yellow-800 dark:text-yellow-400">
            🔍 Auth Debug Panel
          </h3>

          <div className="space-y-3 text-xs">
            <div>
              <div className="font-semibold text-gray-700 dark:text-gray-300">
                Redux User:
              </div>
              <pre className="bg-gray-100 dark:bg-gray-900 p-2 rounded mt-1 overflow-auto max-h-32">
                {JSON.stringify(user, null, 2)}
              </pre>
            </div>

            <div>
              <div className="font-semibold text-gray-700 dark:text-gray-300">
                Token Present:
              </div>
              <div
                className={`mt-1 font-mono ${token ? "text-green-600" : "text-red-600"}`}
              >
                {token ? "✅ Yes" : "❌ No"}
              </div>
            </div>

            {token && (
              <div>
                <div className="font-semibold text-gray-700 dark:text-gray-300">
                  Decoded Token Payload:
                </div>
                <pre className="bg-gray-100 dark:bg-gray-900 p-2 rounded mt-1 overflow-auto max-h-32">
                  {JSON.stringify(decodedToken, null, 2)}
                </pre>
              </div>
            )}

            <div>
              <div className="font-semibold text-gray-700 dark:text-gray-300">
                LocalStorage Token:
              </div>
              <div className="mt-1 font-mono text-xs break-all">
                {typeof window !== "undefined" && localStorage.getItem("token")
                  ? "✅ Present"
                  : "❌ Missing"}
              </div>
            </div>

            <div>
              <div className="font-semibold text-gray-700 dark:text-gray-300">
                LocalStorage User:
              </div>
              <pre className="bg-gray-100 dark:bg-gray-900 p-2 rounded mt-1 overflow-auto max-h-32">
                {typeof window !== "undefined"
                  ? localStorage.getItem("user") || "null"
                  : "N/A"}
              </pre>
            </div>
          </div>

          <div className="mt-3 pt-3 border-t border-gray-300 dark:border-gray-600">
            <div className="text-xs text-gray-600 dark:text-gray-400">
              <strong>What to check:</strong>
              <ul className="list-disc ml-4 mt-1 space-y-1">
                <li>User ID should match in Redux and Token</li>
                <li>Token should be present in all API requests</li>
                <li>Open Network tab to see Authorization header</li>
              </ul>
            </div>
          </div>
        </Card>
      )}
    </div>
  );
}
