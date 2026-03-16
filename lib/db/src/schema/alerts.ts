import { pgTable, serial, text, boolean, timestamp, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const alertsTable = pgTable("alerts", {
  id: serial("id").primaryKey(),
  county: text("county").notNull(),
  riskLevel: text("risk_level").notNull(),
  alertType: text("alert_type").notNull(),
  message: text("message").notNull(),
  recommendedActions: jsonb("recommended_actions").$type<string[]>().default([]),
  emergencyContacts: jsonb("emergency_contacts").$type<Array<{ name: string; phone: string; role: string }>>().default([]),
  isActive: boolean("is_active").default(true).notNull(),
  acknowledged: boolean("acknowledged").default(false).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  expiresAt: timestamp("expires_at"),
});

export const insertAlertSchema = createInsertSchema(alertsTable).omit({ id: true, createdAt: true });
export type InsertAlert = z.infer<typeof insertAlertSchema>;
export type Alert = typeof alertsTable.$inferSelect;
