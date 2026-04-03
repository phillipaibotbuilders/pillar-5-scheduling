import { pgTable, text, serial, timestamp, integer } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const scheduleEntriesTable = pgTable("schedule_entries", {
  id: serial("id").primaryKey(),
  jobId: integer("job_id"),
  jobReference: text("job_reference"),
  workerId: text("worker_id"),
  scheduledDate: text("scheduled_date").notNull(),
  timeWindow: text("time_window").notNull(),
  scheduleStatus: text("schedule_status").notNull().default("planned"),
  notes: text("notes"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const insertScheduleEntrySchema = createInsertSchema(scheduleEntriesTable).omit({
  id: true,
  createdAt: true,
});
export type InsertScheduleEntry = z.infer<typeof insertScheduleEntrySchema>;
export type ScheduleEntry = typeof scheduleEntriesTable.$inferSelect;
