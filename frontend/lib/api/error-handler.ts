/**
 * Check if an error is a plan limit error that should trigger the upgrade modal
 */
export function isPlanLimitError(error: any): boolean {
  if (!error) return false;

  // Check for 403 status code
  if (error.statusCode === 403 || error.status === 403) {
    return true;
  }

  // Check for plan limit message in error
  const message = error.message || error.data?.message || "";
  const limitKeywords = [
    "maximum number of goals",
    "upgrade to PRO",
    "plan limit",
    "reached the limit",
  ];

  return limitKeywords.some((keyword) =>
    message.toLowerCase().includes(keyword.toLowerCase())
  );
}

/**
 * Get a user-friendly error message
 */
export function getErrorMessage(error: any): string {
  if (error.message) return error.message;
  if (error.data?.message) return error.data.message;
  if (typeof error === "string") return error;
  return "An unexpected error occurred";
}

