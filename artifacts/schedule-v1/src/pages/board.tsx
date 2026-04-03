import { useListScheduleEntries } from "@workspace/api-client-react";
import { Link } from "wouter";
import { format, parseISO } from "date-fns";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { OnboardingBanner } from "@/components/onboarding-banner";
import { CompletionBridge } from "@/components/completion-bridge";
import { ScheduleSummaryStrip } from "@/components/schedule-summary-strip";
import { ConnectionFooter } from "@/components/connection-footer";
import { Badge } from "@/components/ui/badge";

export default function Board() {
  const { data: entries, isLoading } = useListScheduleEntries();

  const groupedEntries = (entries || []).reduce((acc, entry) => {
    const date = entry.scheduledDate;
    if (!acc[date]) {
      acc[date] = {
        morning: [],
        midday: [],
        afternoon: [],
        all_day: [],
        early_morning: [],
        late_afternoon: [],
      };
    }
    acc[date][entry.timeWindow].push(entry);
    return acc;
  }, {} as Record<string, Record<string, typeof entries>>);

  const sortedDates = Object.keys(groupedEntries).sort();

  return (
    <div className="min-h-[100dvh] max-w-4xl mx-auto px-4 py-12 md:py-20">
      <header className="mb-12 flex items-center justify-between">
        <div>
          <h1 className="text-3xl md:text-4xl font-serif tracking-tight text-foreground mb-2">Time Control</h1>
          <div className="space-y-0.5">
            <p className="text-sm text-muted-foreground">This is where work is placed into time.</p>
            <p className="text-sm text-muted-foreground">It does not assign or control the work.</p>
            <p className="text-sm text-muted-foreground">It makes time visible.</p>
          </div>
        </div>
        <Link href="/new" className="inline-flex items-center justify-center whitespace-nowrap rounded-md text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 bg-primary text-primary-foreground hover:bg-primary/90 h-10 px-4 py-2 gap-2">
          <Plus className="w-4 h-4" />
          <span>Place Work</span>
        </Link>
      </header>

      <OnboardingBanner />
      <CompletionBridge />
      <ScheduleSummaryStrip />

      {isLoading ? (
        <div className="space-y-12 animate-pulse">
          {[1, 2].map((i) => (
            <div key={i} className="space-y-4">
              <div className="h-8 w-32 bg-muted rounded" />
              <div className="space-y-2">
                <div className="h-16 bg-muted/50 rounded" />
                <div className="h-16 bg-muted/50 rounded" />
              </div>
            </div>
          ))}
        </div>
      ) : entries?.length === 0 ? (
        <div className="text-center py-24 border border-dashed border-border rounded-lg bg-card/30">
          <p className="text-muted-foreground mb-4">No work placed in time.</p>
          <Link href="/new" className="inline-flex items-center justify-center whitespace-nowrap rounded-md text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 bg-secondary text-secondary-foreground hover:bg-secondary/80 h-9 px-3">
            Add first entry
          </Link>
        </div>
      ) : (
        <div className="space-y-16">
          {sortedDates.map((date) => (
            <div key={date} className="space-y-6">
              <h2 className="text-xl font-medium tracking-tight text-foreground/90 border-b border-border/50 pb-2">
                {format(parseISO(date), "EEEE, MMMM d, yyyy")}
              </h2>
              
              <div className="grid gap-6">
                {(["early_morning", "morning", "midday", "afternoon", "late_afternoon", "all_day"] as const).map(
                  (window) => {
                    const windowEntries = groupedEntries[date][window];
                    if (!windowEntries || windowEntries.length === 0) return null;

                    return (
                      <div key={window} className="grid grid-cols-[100px_1fr] md:grid-cols-[140px_1fr] gap-4">
                        <div className="text-sm font-mono text-muted-foreground pt-3">
                          {window.replace("_", " ")}
                        </div>
                        <div className="grid gap-2">
                          {windowEntries.map((entry) => (
                            <Link key={entry.id} href={`/entry/${entry.id}`} className="block group">
                              <div className="p-4 rounded-md border border-border bg-card hover:border-primary/50 transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                                <div className="space-y-1">
                                  <div className="font-medium text-foreground">
                                    {entry.jobReference || `Job #${entry.jobId}`}
                                  </div>
                                  {entry.workerId && (
                                    <div className="text-sm text-muted-foreground">
                                      Worker: {entry.workerId}
                                    </div>
                                  )}
                                </div>
                                <div>
                                  <StatusBadge status={entry.scheduleStatus} />
                                </div>
                              </div>
                            </Link>
                          ))}
                        </div>
                      </div>
                    );
                  }
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      <ConnectionFooter />
    </div>
  );
}

function StatusBadge({ status }: { status: string }) {
  switch (status) {
    case "planned":
      return <Badge variant="outline" className="text-muted-foreground border-border">Planned</Badge>;
    case "confirmed":
      return <Badge variant="secondary" className="bg-primary/20 text-primary hover:bg-primary/30">Confirmed</Badge>;
    case "completed":
      return <Badge variant="secondary" className="bg-foreground/10 text-foreground hover:bg-foreground/20">Completed</Badge>;
    case "cancelled":
      return <Badge variant="destructive" className="bg-destructive/20 text-destructive hover:bg-destructive/30 border-none">Cancelled</Badge>;
    default:
      return <Badge variant="outline">{status}</Badge>;
  }
}
