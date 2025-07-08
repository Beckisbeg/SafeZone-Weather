export const keys: Record<string, Record<string, string>> = {
  GET_USER: {
    key: "get-user-key",
    url: "/api/auth/me",
  },
  GET_RECOMMENDATIONS_HISTORY: {
    key: "get-recommendations-history",
    url: "/api/health-recommendations/history",
  },
  GET_DASHBOARD_DATA: {
    key: "dashboard",
    url: "/api/dashboard",
  },
};
