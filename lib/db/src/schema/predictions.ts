import { pgTable, serial, text, real, timestamp, integer, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const predictionsTable = pgTable("predictions", {
  id: serial("id").primaryKey(),
  county: text("county").notNull(),
  riskLevel: text("risk_level").notNull(),
  riskScore: real("risk_score").notNull(),
  disasterType: text("disaster_type").notNull(),
  confidence: real("confidence").notNull(),
  rainfall: real("rainfall"),
  temperature: real("temperature"),
  humidity: real("humidity"),
  windSpeed: real("wind_speed"),
  soilMoisture: real("soil_moisture"),
  recommendations: jsonb("recommendations").$type<string[]>().default([]),
  evacuationRequired: text("evacuation_required").default("false"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertPredictionSchema = createInsertSchema(predictionsTable).omit({ id: true, createdAt: true });
export type InsertPrediction = z.infer<typeof insertPredictionSchema>;
export type Prediction = typeof predictionsTable.$inferSelect;
