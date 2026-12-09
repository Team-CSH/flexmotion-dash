import {
  SET_AUTONOMOUS_TIMER_ENABLED,
  SET_AUTONOMOUS_TIMER_REMAINING,
  SetAutonomousTimerEnabledAction,
  SetAutonomousTimerRemainingAction,
} from '@/store/types/autonomousTimer';

export const setAutonomousTimerEnabled = (
  enabled: boolean,
): SetAutonomousTimerEnabledAction => ({
  type: SET_AUTONOMOUS_TIMER_ENABLED,
  enabled,
});

export const setAutonomousTimerRemaining = (
  remainingSeconds: number,
): SetAutonomousTimerRemainingAction => ({
  type: SET_AUTONOMOUS_TIMER_REMAINING,
  remainingSeconds,
});
