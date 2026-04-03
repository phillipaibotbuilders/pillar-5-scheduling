import { useGetScheduleSummary } from '@workspace/api-client-react';

export function ScheduleSummaryStrip() {
  const { data: summary, isLoading } = useGetScheduleSummary();

  if (isLoading || !summary) return <div className="h-6 mb-8 animate-pulse bg-muted rounded w-full max-w-md" />;

  return (
    <div className="flex items-center gap-4 text-sm mb-8 px-4 py-2 bg-secondary/50 rounded-md text-muted-foreground border border-border/50">
      <div className="font-mono">{summary.totalEntries} <span className="text-xs uppercase tracking-wider text-muted-foreground/70">Entries</span></div>
      <div className="w-px h-4 bg-border/50" />
      <div className="flex gap-3">
        <span title="Planned">P: <span className="text-foreground">{summary.byStatus.planned}</span></span>
        <span title="Confirmed">C: <span className="text-primary">{summary.byStatus.confirmed}</span></span>
        <span title="Completed">D: <span className="text-foreground">{summary.byStatus.completed}</span></span>
        <span title="Cancelled">X: <span className="text-destructive/80">{summary.byStatus.cancelled}</span></span>
      </div>
    </div>
  );
}
