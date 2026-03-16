import { Router } from "express";
import { db } from "@workspace/db";
import { alertsTable } from "@workspace/db/schema";
import { desc, eq } from "drizzle-orm";

const router = Router();

const formatAlert = (a: typeof alertsTable.$inferSelect) => ({
  ...a,
  createdAt: a.createdAt.toISOString(),
  expiresAt: a.expiresAt ? a.expiresAt.toISOString() : undefined,
  recommendedActions: a.recommendedActions ?? [],
  emergencyContacts: a.emergencyContacts ?? [],
});

router.get("/alerts", async (req, res) => {
  const county = req.query.county as string | undefined;
  const riskLevel = req.query.riskLevel as string | undefined;

  let rows;
  if (county) {
    rows = await db.select().from(alertsTable).where(eq(alertsTable.county, county)).orderBy(desc(alertsTable.createdAt));
  } else if (riskLevel) {
    rows = await db.select().from(alertsTable).where(eq(alertsTable.riskLevel, riskLevel)).orderBy(desc(alertsTable.createdAt));
  } else {
    rows = await db.select().from(alertsTable).orderBy(desc(alertsTable.createdAt));
  }

  res.json(rows.map(formatAlert));
});

router.post("/alerts/:id/acknowledge", async (req, res) => {
  const id = parseInt(req.params.id);

  const [updated] = await db
    .update(alertsTable)
    .set({ acknowledged: true })
    .where(eq(alertsTable.id, id))
    .returning();

  if (!updated) {
    res.status(404).json({ error: "Alert not found" });
    return;
  }

  res.json(formatAlert(updated));
});

export default router;
