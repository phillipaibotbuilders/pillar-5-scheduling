export function ConnectionFooter() {
  return (
    <footer className="mt-24 pt-8 border-t border-border/40">
      <div className="space-y-4 text-sm text-muted-foreground">
        <div className="space-y-1">
          <p>This shows when work happens.</p>
          <p>It does not assign or control work.</p>
        </div>
        <ul className="space-y-1.5 pt-2">
          <li>
            If work is not assigned &rarr; go to{" "}
            <span className="text-foreground/70">Work Allocation</span>
          </li>
          <li>
            If job details need changing &rarr; go to{" "}
            <span className="text-foreground/70">Work Control</span>
          </li>
          <li>
            If communication is required &rarr; go to{" "}
            <span className="text-foreground/70">Customer Response</span>
          </li>
        </ul>
      </div>
    </footer>
  );
}
