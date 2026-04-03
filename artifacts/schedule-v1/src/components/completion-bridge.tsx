import { useOnboarding } from '@/lib/use-onboarding';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';

export function CompletionBridge() {
  const { state, isAllDone, dismissBridge } = useOnboarding();

  if (!isAllDone || state.bridgeDismissed) return null;

  return (
    <Card className="mb-8 border-primary bg-background shadow-lg shadow-primary/10">
      <CardHeader>
        <CardTitle className="text-xs uppercase tracking-widest text-primary mb-2">
          SCHEDULE — Completion Bridge
        </CardTitle>
        <h3 className="text-2xl font-serif text-foreground">Now time is visible</h3>
      </CardHeader>
      <CardContent className="space-y-4 text-foreground/80 leading-relaxed">
        <p>You've seen when work is meant to happen. Not assumed. Not discussed. Visible.</p>
        <p>Some time is planned. Some time is overloaded. Some work has no place in time.</p>
        <p className="text-foreground">What happens next is not a system decision. It's yours.</p>
        <p className="italic text-muted-foreground pb-4">
          You can leave time informal. Or make when work happens explicit.
        </p>
        <div className="flex gap-4 pt-2">
          <Button onClick={dismissBridge} variant="default">
            Back to your work
          </Button>
          <Button onClick={dismissBridge} variant="outline" className="border-primary/30 hover:bg-primary/10">
            Open schedule layer
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
