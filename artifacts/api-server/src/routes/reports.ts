import { Router } from "express";
import { db } from "@workspace/db";
import { reportsTable } from "@workspace/db/schema";
import { desc, eq } from "drizzle-orm";

const router = Router();

router.post("/report", async (req, res) => {
  const { hazardType, severity, county, subCounty, latitude, longitude, description, reporterName, reporterPhone, affectedPeople } = req.body;

  if (!hazardType || !severity || !county || latitude === undefined || longitude === undefined || !description) {
    res.status(400).json({ error: "Missing required fields" });
    return;
  }

  const [saved] = await db.insert(reportsTable).values({
    hazardType,
    severity,
    county,
    subCounty,
    latitude,
    longitude,
    description,
    reporterName,
    reporterPhone,
    affectedPeople,
    status: "Pending",
  }).returning();

  res.status(201).json({
    ...saved,
    createdAt: saved.createdAt.toISOString(),
  });
});

router.get("/reports", async (req, res) => {
  const limit = parseInt(req.query.limit as string) || 50;
  const county = req.query.county as string | undefined;
  const hazardType = req.query.hazardType as string | undefined;

  let rows;
  if (county) {
    rows = await db.select().from(reportsTable).where(eq(reportsTable.county, county)).orderBy(desc(reportsTable.createdAt)).limit(limit);
  } else if (hazardType) {
    rows = await db.select().from(reportsTable).where(eq(reportsTable.hazardType, hazardType)).orderBy(desc(reportsTable.createdAt)).limit(limit);
  } else {
    rows = await db.select().from(reportsTable).orderBy(desc(reportsTable.createdAt)).limit(limit);
  }

  res.json(rows.map(r => ({
    ...r,
    createdAt: r.createdAt.toISOString(),
  })));
});

export default router;
