import { Router } from "express";
import { db } from "@workspace/db";
import { evacuationRoutesTable } from "@workspace/db/schema";
import { eq } from "drizzle-orm";

const router = Router();

router.get("/evacuation-routes", async (req, res) => {
  const county = req.query.county as string | undefined;

  let rows;
  if (county) {
    rows = await db.select().from(evacuationRoutesTable).where(eq(evacuationRoutesTable.county, county));
  } else {
    rows = await db.select().from(evacuationRoutesTable);
  }

  res.json(rows);
});

export default router;
