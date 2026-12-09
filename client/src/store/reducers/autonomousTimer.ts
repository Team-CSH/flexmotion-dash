import {
  AutonomousTimerState,
  SET_AUTONOMOUS_TIMER_ENABLED,
  SET_AUTONOMOUS_TIMER_REMAINING,
  SetAutonomousTimerEnabledAction,
  SetAutonomousTimerRemainingAction,
} from '@/store/types/autonomousTimer';

const initialState: AutonomousTimerState = {
  enabled: false,
  remainingSeconds: 30,
};

const autonomousTimerReducer = (
  state = initialState,
  action: SetAutonomousTimerEnabledAction | SetAutonomousTimerRemainingAction,
): AutonomousTimerState => {
  switch (action.type) {
    case SET_AUTONOMOUS_TIMER_ENABLED:
      return {
        enabled: action.enabled,
        remainingSeconds: 30,
      };
    case SET_AUTONOMOUS_TIMER_REMAINING:
      return {
        ...state,
        remainingSeconds: Math.max(0, action.remainingSeconds),
      };
    default:
      return state;
  }
};

export default autonomousTimerReducer;
