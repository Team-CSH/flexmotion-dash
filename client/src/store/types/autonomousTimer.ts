export const SET_AUTONOMOUS_TIMER_ENABLED = 'SET_AUTONOMOUS_TIMER_ENABLED';
export const SET_AUTONOMOUS_TIMER_REMAINING = 'SET_AUTONOMOUS_TIMER_REMAINING';

export type AutonomousTimerState = {
  enabled: boolean;
  remainingSeconds: number;
};

export type SetAutonomousTimerEnabledAction = {
  type: typeof SET_AUTONOMOUS_TIMER_ENABLED;
  enabled: boolean;
};

export type SetAutonomousTimerRemainingAction = {
  type: typeof SET_AUTONOMOUS_TIMER_REMAINING;
  remainingSeconds: number;
};
