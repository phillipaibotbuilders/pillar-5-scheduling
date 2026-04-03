import { Router, type IRouter } from "express";
import { asc, eq, sql } from "drizzle-orm";
import { db, scheduleEntriesTable } from "@workspace/db";
import {
  CreateScheduleEntryBody,
  GetScheduleEntryParams,
  UpdateScheduleEntryParams,
  UpdateScheduleEntryBody,
  DeleteScheduleEntryParams,
  ListScheduleEntriesResponse,
  GetScheduleEntryResponse,
  UpdateScheduleEntryResponse,
  GetScheduleSummaryResponse,
} from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/schedule-entries/summary", async (req, res): Promise<void> => {
  const entries = await db.select().from(scheduleEntriesTable);

  const byStatus = { planned: 0, confirmed: 0, completed: 0, cancelled: 0 };
  const byTimeWindow = { morning: 0, midday: 0, afternoon: 0, all_day: 0 };

  for (const entry of entries) {
    const s = entry.scheduleStatus as keyof typeof byStatus;
    if (s in byStatus) byStatus[s]++;

    const tw = entry.timeWindow as keyof typeof byTimeWindow;
    if (tw in byTimeWindow) byTimeWindow[tw]++;
  }

  const summary = GetScheduleSummaryResponse.parse({
    totalEntries: entries.length,
    byStatus,
    byTimeWindow,
  });

  res.json(summary);
});

router.get("/schedule-entries", async (req, res): Promise<void> => {
  const entries = await db
    .select()
    .from(scheduleEntriesTable)
    .orderBy(asc(scheduleEntriesTable.scheduledDate), asc(scheduleEntriesTable.timeWindow));

  res.json(ListScheduleEntriesResponse.parse(entries));
});

router.post("/schedule-entries", async (req, res): Promise<void> => {
  const parsed = CreateScheduleEntryBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const data = {
    ...parsed.data,
    scheduleStatus: parsed.data.scheduleStatus ?? "planned",
  };

  const [entry] = await db.insert(scheduleEntriesTable).values(data).returning();
  res.status(201).json(GetScheduleEntryResponse.parse(entry));
});

router.get("/schedule-entries/:id", async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const params = GetScheduleEntryParams.safeParse({ id: parseInt(raw, 10) });
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [entry] = await db
    .select()
    .from(scheduleEntriesTable)
    .where(eq(scheduleEntriesTable.id, params.data.id));

  if (!entry) {
    res.status(404).json({ error: "Schedule entry not found" });
    return;
  }

  res.json(GetScheduleEntryResponse.parse(entry));
});

router.patch("/schedule-entries/:id", async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const params = UpdateScheduleEntryParams.safeParse({ id: parseInt(raw, 10) });
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const parsed = UpdateScheduleEntryBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [entry] = await db
    .update(scheduleEntriesTable)
    .set(parsed.data)
    .where(eq(scheduleEntriesTable.id, params.data.id))
    .returning();

  if (!entry) {
    res.status(404).json({ error: "Schedule entry not found" });
    return;
  }

  res.json(UpdateScheduleEntryResponse.parse(entry));
});

router.delete("/schedule-entries/:id", async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const params = DeleteScheduleEntryParams.safeParse({ id: parseInt(raw, 10) });
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [entry] = await db
    .delete(scheduleEntriesTable)
    .where(eq(scheduleEntriesTable.id, params.data.id))
    .returning();

  if (!entry) {
    res.status(404).json({ error: "Schedule entry not found" });
    return;
  }

  res.sendStatus(204);
});

export default router;
