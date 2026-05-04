import { DashboardData } from "@/types/dashboard";

const hasPositiveNumbers = (arr: number[]): boolean => arr.every((x) => Number.isFinite(x));

export const validateDashboardData = (data: DashboardData): void => {
  const required = [
    data.pnl.revenue,
    data.pnl.grossProfit,
    data.pnl.operatingIncome,
    data.pnl.pbt,
    data.balanceSheet.totalAssets,
    data.balanceSheet.totalLiabilities,
    data.balanceSheet.totalEquity,
  ];

  if (!required.every(hasPositiveNumbers)) {
    throw new Error("Dashboard data contains invalid numeric values.");
  }

  if (!data.customerRevenue.customers.length || !data.segmentRevenue.segments.length) {
    throw new Error("Revenue distribution data is missing.");
  }
};

