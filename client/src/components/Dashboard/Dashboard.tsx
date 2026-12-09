import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';

import LayoutPreset, { LayoutPresetType } from '@/enums/LayoutPreset';
import { saveLayoutPreset, getLayoutPreset } from '@/store/actions/settings';
import { RootState } from '@/store/reducers';

import { BaseViewIconButton } from '@/components/views/BaseView';
import { ReactComponent as SettingsIcon } from '@/assets/icons/settings.svg';
import SettingsModal from './SettingsModal';
import {
  setSocketTestMode,
  startSocketWatcher,
} from '@/store/middleware/socketMiddleware';
import { receiveRobotStatus, receiveOpModeList } from '@/store/actions/status';
import { receiveConfig, receiveConfigBaseline } from '@/store/actions/config';
import { receiveHardwareConfigList } from '@/store/actions/hardwareconfig';
import { receiveTelemetry } from '@/store/actions/telemetry';
import { RECEIVE_CONNECTION_STATUS } from '@/store/types';
import OpModeStatus from '@/enums/OpModeStatus';
import { stopOpMode } from '@/store/actions/opmode';
import { setAutonomousTimerRemaining } from '@/store/actions/autonomousTimer';
import {
  TEST_CONFIG,
  TEST_HARDWARE_CONFIGS,
  TEST_OP_MODES,
  TEST_ROBOT_STATUS,
  TEST_TELEMETRY,
} from '@/store/testMode';

export default function Dashboard() {
  const socket = useSelector((state: RootState) => state.socket);
  const layoutPreset = useSelector(
    (state: RootState) => state.settings.layoutPreset,
  );
  const enabled = useSelector((state: RootState) => state.status.enabled);
  const batteryVoltage = useSelector(
    (state: RootState) => state.status.batteryVoltage,
  );
  const { activeOpMode, activeOpModeStatus, opModeInfoList } = useSelector(
    (state: RootState) => state.status,
  );
  const autonomousTimer = useSelector(
    (state: RootState) => state.autonomousTimer,
  );
  const dispatch = useDispatch();

  const [isSettingsModalOpen, setIsSettingsModalOpen] = useState(false);
  const [testModeOn, setTestModeOn] = useState(false);

  useEffect(() => {
    dispatch(getLayoutPreset());

    startSocketWatcher(dispatch);
  }, [dispatch]);

  const isAutonomousRunning =
    activeOpModeStatus === OpModeStatus.RUNNING &&
    opModeInfoList.some(
      (mode) =>
        mode.name === activeOpMode &&
        mode.flavor?.toUpperCase() === 'AUTONOMOUS',
    );

  useEffect(() => {
    if (!autonomousTimer.enabled || !isAutonomousRunning) return undefined;

    const stopAt = Date.now() + 30_000;
    dispatch(setAutonomousTimerRemaining(30));
    const timer = setInterval(() => {
      const remainingSeconds = Math.max(
        0,
        Math.ceil((stopAt - Date.now()) / 1000),
      );
      dispatch(setAutonomousTimerRemaining(remainingSeconds));
      if (remainingSeconds === 0) {
        clearInterval(timer);
        dispatch(stopOpMode());
      }
    }, 1000);

    return () => clearInterval(timer);
  }, [activeOpMode, autonomousTimer.enabled, dispatch, isAutonomousRunning]);

  useEffect(() => {
    if (
      !isAutonomousRunning &&
      autonomousTimer.remainingSeconds !== 30 &&
      autonomousTimer.remainingSeconds !== 0
    ) {
      dispatch(setAutonomousTimerRemaining(30));
    }
  }, [autonomousTimer.remainingSeconds, dispatch, isAutonomousRunning]);

  const toggleTestMode = () => {
    const enabled = !testModeOn;
    setTestModeOn(enabled);
    setSocketTestMode(enabled);
    dispatch({
      type: RECEIVE_CONNECTION_STATUS,
      isConnected: enabled,
    });

    if (enabled) {
      dispatch(
        receiveRobotStatus({
          ...TEST_ROBOT_STATUS,
          opModeInfoList: TEST_OP_MODES,
          gamepadsSupported: true,
        }),
      );
      dispatch(receiveOpModeList(TEST_OP_MODES));
      dispatch(receiveConfig(TEST_CONFIG));
      dispatch(receiveConfigBaseline(TEST_CONFIG));
      dispatch(receiveHardwareConfigList(TEST_HARDWARE_CONFIGS, ''));
      dispatch(receiveTelemetry(TEST_TELEMETRY));
    } else {
      dispatch(
        receiveRobotStatus({
          ...TEST_ROBOT_STATUS,
          available: false,
          activeOpMode: '$Stop$Robot$',
          activeOpModeStatus: 'STOPPED',
          opModeInfoList: [],
          gamepadsSupported: true,
        }),
      );
      dispatch(receiveConfig({ __type: 'custom', __value: {} }));
      dispatch(receiveConfigBaseline({ __type: 'custom', __value: {} }));
      dispatch(receiveHardwareConfigList([], ''));
      dispatch(receiveTelemetry([]));
    }
  };

  return (
    <div className="bg-primary-950/45 flex h-screen w-screen flex-col overflow-hidden text-slate-100">
      <header className="relative z-30 flex h-16 shrink-0 items-center justify-between border-b border-primary-400/40 bg-primary-800/75 px-4 text-slate-100 sm:px-6">
        <div className="flex min-w-0 items-center gap-3">
          <div
            aria-hidden="true"
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded border border-primary-500/60 bg-primary-500/10 font-mono text-xs font-semibold text-primary-300"
          >
            FM
          </div>
          <div className="min-w-0 leading-none">
            <h1 className="truncate text-sm font-semibold tracking-tight text-white sm:text-base">
              FlexMotion Dashboard
            </h1>
            <p className="mt-1.5 hidden text-[11px] font-medium text-slate-400 sm:block">
              Robotics control system
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2 sm:gap-5">
          <button
            type="button"
            aria-pressed={testModeOn}
            onClick={toggleTestMode}
            className={`h-9 rounded-md border px-3 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 ${
              testModeOn
                ? 'bg-amber-400/15 border-amber-300/60 text-amber-200 focus-visible:ring-amber-200/40'
                : 'border-primary-300/50 bg-primary-700/70 text-slate-200 hover:border-primary-200/70 hover:bg-primary-600/80 focus-visible:ring-primary-200/40'
            }`}
          >
            {testModeOn ? 'Exit Test Mode' : 'Test Mode'}
          </button>
          <label className="hidden items-center gap-2 sm:flex sm:gap-3">
            <span className="hidden text-xs font-medium text-slate-400 sm:inline">
              Layout
            </span>
            <select
              aria-label="Dashboard layout"
              className="dashboard-select max-w-32 h-9 px-3 text-xs font-medium sm:max-w-none sm:text-sm"
              value={layoutPreset as LayoutPresetType}
              onChange={(evt) =>
                dispatch(saveLayoutPreset(evt.target.value as LayoutPresetType))
              }
            >
              {Object.keys(LayoutPreset)
                .filter(
                  (key) =>
                    typeof LayoutPreset[key as LayoutPresetType] === 'string',
                )
                .map((key) => (
                  <option key={key} value={key}>
                    {LayoutPreset.getName(key as LayoutPresetType)}
                  </option>
                ))}
            </select>
          </label>
          <div
            className={`flex h-9 items-center gap-2 rounded-md border px-2.5 sm:px-3 ${
              testModeOn || socket.isConnected
                ? 'border-emerald-400/40 bg-emerald-500/10'
                : 'border-amber-400/40 bg-amber-500/10'
            }`}
            aria-live="polite"
            aria-label={
              testModeOn
                ? 'Test mode active'
                : socket.isConnected
                ? 'Robot connected'
                : 'Robot disconnected'
            }
          >
            <span
              className={`h-2 w-2 rounded-full ${
                testModeOn || socket.isConnected
                  ? 'bg-emerald-400'
                  : 'bg-amber-400'
              }`}
            />
            <span
              className={`text-xs font-medium ${
                testModeOn || socket.isConnected
                  ? 'text-emerald-300'
                  : 'text-amber-200'
              }`}
            >
              <span className="sm:hidden">
                {testModeOn
                  ? 'Testing'
                  : socket.isConnected
                  ? 'Online'
                  : 'Offline'}
              </span>
              <span className="hidden sm:inline">
                {testModeOn
                  ? 'Test mode'
                  : socket.isConnected
                  ? 'Robot linked'
                  : 'Robot offline'}
              </span>
            </span>
            {socket.isConnected && !testModeOn && (
              <span className="ml-2 hidden border-l border-primary-300/40 pl-3 font-mono text-[10px] text-slate-200 md:inline">
                {socket.pingTime} ms
                {batteryVoltage > 0
                  ? `  /  ${batteryVoltage.toFixed(2)} V`
                  : ''}
              </span>
            )}
          </div>
          <BaseViewIconButton
            title="Settings"
            className="h-9 w-9 rounded-md border-primary-300/50 bg-primary-700/70 text-white hover:border-primary-200/70 hover:bg-primary-600/80"
            onClick={() => setIsSettingsModalOpen(true)}
          >
            <SettingsIcon className="h-5 w-5" />
          </BaseViewIconButton>
        </div>
      </header>
      {socket.isConnected && !enabled ? (
        <div className="bg-primary-950/45 flex flex-1 items-center justify-center p-8">
          <div className="max-w-xl rounded-lg border border-amber-700/60 bg-primary-900/30 p-8 text-center">
            <h1 className="text-lg font-semibold text-amber-200">
              FTC Dashboard is Disabled
            </h1>
            <p className="mt-3 text-sm leading-6 text-slate-400">
              To re-enable, run the &quot;Enable/Disable Dashboard&quot; op mode
              or select &quot;Enable Dashboard&quot; from the RC menu
            </p>
          </div>
        </div>
      ) : (
        LayoutPreset.getContent(layoutPreset as LayoutPresetType)
      )}
      <SettingsModal
        isOpen={isSettingsModalOpen}
        onClose={() => setIsSettingsModalOpen(false)}
      />
      {/* Insert a headless-ui portal so the .set-theme-x styles apply to the headless ui dialogs. */}
      {/* They are rendered as siblings to the root by default, outside of our scope */}
      <div id="headlessui-portal-root">
        {/* Leave an empty div here. Otherwise, headless-ui will remove this container on dialog close */}
        <div />
      </div>
    </div>
  );
}
