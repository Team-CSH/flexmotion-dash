import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';

import LayoutPreset, { LayoutPresetType } from '@/enums/LayoutPreset';
import { saveLayoutPreset, getLayoutPreset } from '@/store/actions/settings';
import { RootState } from '@/store/reducers';

import { BaseViewIconButton } from '@/components/views/BaseView';
import { ReactComponent as SettingsIcon } from '@/assets/icons/settings.svg';
import SettingsModal from './SettingsModal';
import { startSocketWatcher } from '@/store/middleware/socketMiddleware';

export default function Dashboard() {
  const socket = useSelector((state: RootState) => state.socket);
  const layoutPreset = useSelector(
    (state: RootState) => state.settings.layoutPreset,
  );
  const enabled = useSelector((state: RootState) => state.status.enabled);
  const batteryVoltage = useSelector(
    (state: RootState) => state.status.batteryVoltage,
  );
  const dispatch = useDispatch();

  const [isSettingsModalOpen, setIsSettingsModalOpen] = useState(false);

  useEffect(() => {
    dispatch(getLayoutPreset());

    startSocketWatcher(dispatch);
  }, [dispatch]);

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
          <label className="flex items-center gap-2 sm:gap-3">
            <span className="hidden text-xs font-medium text-slate-400 sm:inline">
              Layout
            </span>
            <select
              aria-label="Dashboard layout"
              className="max-w-32 h-9 rounded-md border border-primary-300/50 bg-primary-700/70 px-3 text-xs font-medium text-white transition hover:border-primary-200/70 hover:bg-primary-600/80 focus:border-primary-200 focus:ring-1 focus:ring-primary-200/40 sm:max-w-none sm:text-sm"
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
            className={`hidden h-9 items-center gap-2 rounded-md border border-primary-300/50 bg-primary-700/70 px-3 sm:flex ${
              socket.isConnected ? 'text-emerald-300' : 'text-rose-300'
            }`}
            aria-live="polite"
          >
            <span
              className={`h-2 w-2 rounded-full ${
                socket.isConnected ? 'bg-emerald-400' : 'bg-rose-400'
              }`}
            />
            <span
              className={`text-xs font-medium ${
                socket.isConnected ? 'text-emerald-300' : 'text-rose-300'
              }`}
            >
              {socket.isConnected ? 'Robot linked' : 'No robot link'}
            </span>
            {socket.isConnected && (
              <span className="ml-2 border-l border-primary-300/40 pl-3 font-mono text-[10px] text-slate-200">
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
