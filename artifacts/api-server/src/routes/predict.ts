import { Router } from "express";
import { db } from "@workspace/db";
import { predictionsTable } from "@workspace/db/schema";
import { desc, eq } from "drizzle-orm";

const router = Router();

function calculateRiskScore(rainfall: number, temperature: number, humidity: number, windSpeed: number, soilMoisture?: number): {
  riskScore: number;
  riskLevel: "Low" | "Medium" | "High";
  disasterType: string;
  confidence: number;
  recommendations: string[];
  evacuationRequired: boolean;
} {
  let riskScore = 0;
  let dominantDisaster = "None";
  let maxScore = 0;

  const floodScore = (rainfall > 50 ? 40 : rainfall > 25 ? 20 : 0) +
    (humidity > 80 ? 20 : humidity > 65 ? 10 : 0) +
    (soilMoisture && soilMoisture > 75 ? 15 : soilMoisture && soilMoisture > 60 ? 8 : 0);

  const droughtScore = (rainfall < 5 ? 45 : rainfall < 15 ? 25 : 0) +
    (temperature > 38 ? 25 : temperature > 33 ? 12 : 0) +
    (humidity < 25 ? 15 : humidity < 40 ? 8 : 0);

  const landslideScore = (rainfall > 40 ? 30 : rainfall > 20 ? 15 : 0) +
    (soilMoisture && soilMoisture > 80 ? 35 : soilMoisture && soilMoisture > 65 ? 20 : 0) +
    (windSpeed > 50 ? 10 : 0);

  const stormScore = (windSpeed > 80 ? 50 : windSpeed > 55 ? 30 : windSpeed > 35 ? 15 : 0) +
    (rainfall > 30 ? 20 : 0);

  const scores = [
    { type: "Flood", score: floodScore },
    { type: "Drought", score: droughtScore },
    { type: "Landslide", score: landslideScore },
    { type: "Storm", score: stormScore },
  ];

  scores.forEach(s => {
    if (s.score > maxScore) {
      maxScore = s.score;
      dominantDisaster = s.type;
    }
  });

  riskScore = Math.min(100, maxScore);

  const riskLevel: "Low" | "Medium" | "High" = riskScore >= 55 ? "High" : riskScore >= 28 ? "Medium" : "Low";
  const confidence = Math.min(95, 65 + Math.random() * 20);

  const recommendations: string[] = [];
  if (dominantDisaster === "Flood") {
    recommendations.push("Monitor river levels and drainage systems");
    recommendations.push("Clear blocked drainage channels immediately");
    if (riskScore >= 55) {
      recommendations.push("Prepare emergency evacuation plans for low-lying areas");
      recommendations.push("Alert communities near riverbanks");
    }
  } else if (dominantDisaster === "Drought") {
    recommendations.push("Implement water conservation measures");
    recommendations.push("Activate emergency water distribution points");
    recommendations.push("Coordinate with NDMA for food and water relief");
  } else if (dominantDisaster === "Landslide") {
    recommendations.push("Restrict movement on steep slopes and hilly terrain");
    recommendations.push("Inspect and reinforce slopes in high-risk areas");
    if (riskScore >= 55) recommendations.push("Evacuate households on unstable slopes");
  } else if (dominantDisaster === "Storm") {
    recommendations.push("Issue public weather warnings immediately");
    recommendations.push("Secure loose objects and structures");
    recommendations.push("Avoid travel during peak storm hours");
  }

  if (riskLevel === "Low") recommendations.push("Continue routine monitoring and preparedness");

  return {
    riskScore: Math.round(riskScore * 10) / 10,
    riskLevel,
    disasterType: dominantDisaster,
    confidence: Math.round(confidence * 10) / 10,
    recommendations,
    evacuationRequired: riskScore >= 65,
  };
}

router.post("/predict", async (req, res) => {
  const { county, rainfall, temperature, humidity, windSpeed, soilMoisture } = req.body;

  if (!county || rainfall === undefined || temperature === undefined || humidity === undefined || windSpeed === undefined) {
    res.status(400).json({ error: "Missing required fields" });
    return;
  }

  const result = calculateRiskScore(rainfall, temperature, humidity, windSpeed, soilMoisture);

  const [saved] = await db.insert(predictionsTable).values({
    county,
    riskLevel: result.riskLevel,
    riskScore: result.riskScore,
    disasterType: result.disasterType,
    confidence: result.confidence,
    rainfall,
    temperature,
    humidity,
    windSpeed,
    soilMoisture,
    recommendations: result.recommendations,
    evacuationRequired: result.evacuationRequired ? "true" : "false",
  }).returning();

  res.json({
    ...result,
    prediction: {
      ...saved,
      createdAt: saved.createdAt.toISOString(),
      recommendations: saved.recommendations ?? [],
    },
  });
});

router.get("/predictions", async (req, res) => {
  const limit = parseInt(req.query.limit as string) || 20;
  const county = req.query.county as string | undefined;

  let query = db.select().from(predictionsTable).orderBy(desc(predictionsTable.createdAt)).limit(limit);

  const rows = await (county
    ? db.select().from(predictionsTable).where(eq(predictionsTable.county, county)).orderBy(desc(predictionsTable.createdAt)).limit(limit)
    : query);

  res.json(rows.map(r => ({
    ...r,
    createdAt: r.createdAt.toISOString(),
    recommendations: r.recommendations ?? [],
  })));
});

export default router;
