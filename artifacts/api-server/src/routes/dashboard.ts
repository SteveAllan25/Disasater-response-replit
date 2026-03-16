import { Router } from "express";
import { db } from "@workspace/db";
import { alertsTable, reportsTable, predictionsTable } from "@workspace/db/schema";
import { eq, count, avg } from "drizzle-orm";

const router = Router();

router.get("/dashboard/stats", async (req, res) => {
  const [alertCount] = await db.select({ count: count() }).from(alertsTable).where(eq(alertsTable.isActive, true));
  const [reportCount] = await db.select({ count: count() }).from(reportsTable);
  const [avgRisk] = await db.select({ avg: avg(predictionsTable.riskScore) }).from(predictionsTable);

  const highRiskAlerts = await db.select({ count: count() }).from(alertsTable)
    .where(eq(alertsTable.riskLevel, "High"));

  const reports = await db.select().from(reportsTable);
  const disasterFreq: Record<string, number> = {};
  reports.forEach(r => {
    disasterFreq[r.hazardType] = (disasterFreq[r.hazardType] || 0) + 1;
  });

  const predictions = await db.select().from(predictionsTable).limit(50);
  const countyRisk: Record<string, { totalScore: number; count: number; riskLevel: string }> = {};
  predictions.forEach(p => {
    if (!countyRisk[p.county]) {
      countyRisk[p.county] = { totalScore: 0, count: 0, riskLevel: p.riskLevel };
    }
    countyRisk[p.county].totalScore += p.riskScore;
    countyRisk[p.county].count += 1;
    if (p.riskLevel === "High") countyRisk[p.county].riskLevel = "High";
    else if (p.riskLevel === "Medium" && countyRisk[p.county].riskLevel !== "High") countyRisk[p.county].riskLevel = "Medium";
  });

  res.json({
    totalAlerts: alertCount.count,
    activeHighRiskZones: highRiskAlerts[0].count,
    totalReports: reportCount.count,
    averageRiskScore: avgRisk.avg ? parseFloat(String(avgRisk.avg)) : 0,
    disasterFrequency: Object.entries(disasterFreq).map(([disasterType, c]) => ({ disasterType, count: c })),
    countyRiskSummary: Object.entries(countyRisk).map(([county, data]) => ({
      county,
      riskLevel: data.riskLevel,
      riskScore: Math.round((data.totalScore / data.count) * 10) / 10,
    })).slice(0, 20),
  });
});

export default router;
