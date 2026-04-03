import { useOnboarding } from '@/lib/use-onboarding';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { CheckCircle2, Circle } from 'lucide-react';

export function OnboardingBanner() {
  const { state, isAllDone } = useOnboarding();

  if (isAllDone) return null;

  return (
    <Card className="mb-8 border-primary/20 bg-primary/5">
      <CardHeader>
        <CardTitle className="text-xl text-primary">Your Time Control Layer</CardTitle>
        <CardDescription className="text-foreground/80">
          This is where work is placed into time.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <ul className="space-y-3 mb-6">
          <Step 
            done={state.scheduledOne} 
            text="Schedule one piece of work" 
          />
          <Step 
            done={state.confirmedOne} 
            text="Confirm one planned slot" 
          />
          <Step 
            done={state.completedOne} 
            text="Mark one slot complete" 
          />
        </ul>
        <p className="text-sm text-muted-foreground italic">
          This is not optimisation — this is visibility.
        </p>
      </CardContent>
    </Card>
  );
}

function Step({ done, text }: { done: boolean; text: string }) {
  return (
    <li className="flex items-center gap-3">
      {done ? (
        <CheckCircle2 className="w-5 h-5 text-primary" />
      ) : (
        <Circle className="w-5 h-5 text-muted-foreground/50" />
      )}
      <span className={done ? 'text-foreground/60 line-through' : 'text-foreground'}>
        {text}
      </span>
    </li>
  );
}
