import { pgTable, serial, text, real, integer } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const evacuationRoutesTable = pgTable("evacuation_routes", {
  id: serial("id").primaryKey(),
  county: text("county").notNull(),
  name: text("name").notNull(),
  startPoint: text("start_point").notNull(),
  endPoint: text("end_point").notNull(),
  startLat: real("start_lat"),
  startLng: real("start_lng"),
  endLat: real("end_lat"),
  endLng: real("end_lng"),
  distance: real("distance").notNull(),
  estimatedTime: integer("estimated_time").notNull(),
  safetyLevel: text("safety_level").notNull(),
  description: text("description"),
  assemblyPoint: text("assembly_point"),
});

export const insertEvacuationRouteSchema = createInsertSchema(evacuationRoutesTable).omit({ id: true });
export type InsertEvacuationRoute = z.infer<typeof insertEvacuationRouteSchema>;
export type EvacuationRoute = typeof evacuationRoutesTable.$inferSelect;
