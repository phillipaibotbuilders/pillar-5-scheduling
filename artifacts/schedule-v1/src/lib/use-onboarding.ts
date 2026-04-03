import { useState, useEffect, useCallback } from 'react';

export interface OnboardingState {
  scheduledOne: boolean;
  confirmedOne: boolean;
  completedOne: boolean;
  bridgeDismissed: boolean;
}

const DEFAULT_STATE: OnboardingState = {
  scheduledOne: false,
  confirmedOne: false,
  completedOne: false,
  bridgeDismissed: false,
};

export function useOnboarding() {
  const [state, setState] = useState<OnboardingState>(() => {
    try {
      const stored = localStorage.getItem('schedule_v1_onboarding');
      return stored ? JSON.parse(stored) : DEFAULT_STATE;
    } catch {
      return DEFAULT_STATE;
    }
  });

  const updateState = useCallback((updates: Partial<OnboardingState>) => {
    setState((prev) => {
      const next = { ...prev, ...updates };
      localStorage.setItem('schedule_v1_onboarding', JSON.stringify(next));
      return next;
    });
  }, []);

  const markScheduled = useCallback(() => updateState({ scheduledOne: true }), [updateState]);
  const markConfirmed = useCallback(() => updateState({ confirmedOne: true }), [updateState]);
  const markCompleted = useCallback(() => updateState({ completedOne: true }), [updateState]);
  const dismissBridge = useCallback(() => updateState({ bridgeDismissed: true }), [updateState]);

  const isAllDone = state.scheduledOne && state.confirmedOne && state.completedOne;

  return {
    state,
    markScheduled,
    markConfirmed,
    markCompleted,
    dismissBridge,
    isAllDone,
  };
}
