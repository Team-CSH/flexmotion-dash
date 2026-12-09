import { Component, ChangeEvent, createRef, MutableRefObject } from 'react';
import { connect, ConnectedProps } from 'react-redux';

import { RootState } from '@/store/reducers';
import { initOpMode, startOpMode, stopOpMode } from '@/store/actions/opmode';
import { setAutonomousTimerEnabled } from '@/store/actions/autonomousTimer';
import OpModeStatus from '@/enums/OpModeStatus';
import BaseView, {
  BaseViewHeading,
  BaseViewBody,
  BaseViewIcon,
  BaseViewIcons,
  BaseViewProps,
  BaseViewHeadingProps,
} from './BaseView';

import { ReactComponent as GamepadIcon } from '@/assets/icons/gamepad.svg';
import { ReactComponent as GamepadNotSupportedIcon } from '@/assets/icons/gamepad_not_supported.svg';
import { STOP_OP_MODE_TAG } from '@/store/types/opmode';
import ToolTip from '@/components/ToolTip';

type OpModeViewState = {
  selectedOpMode: string;
  shouldShowGamepadUnsupportedTooltip: boolean;
};

const mapStateToProps = ({ status, gamepad, autonomousTimer }: RootState) => ({
  ...status,
  ...gamepad,
  autonomousTimerEnabled: autonomousTimer.enabled,
  autonomousTimeRemaining: autonomousTimer.remainingSeconds,
});

const mapDispatchToProps = {
  initOpMode: (opModeName: string) => initOpMode(opModeName),
  startOpMode: () => startOpMode(),
  stopOpMode: () => stopOpMode(),
  setAutonomousTimerEnabled: (enabled: boolean) =>
    setAutonomousTimerEnabled(enabled),
};

const connector = connect(mapStateToProps, mapDispatchToProps);

type OpModeViewProps = ConnectedProps<typeof connector> &
  BaseViewProps &
  BaseViewHeadingProps;

type ActionButtonProps = JSX.IntrinsicElements['button'] & {
  variant: 'init' | 'start' | 'stop';
};

const actionButtonStyles = {
  init: 'border-primary-300/50 bg-primary-700/70 text-white hover:border-primary-200/70 hover:bg-primary-600/80 focus-visible:ring-primary-200/40',
  start:
    'border-emerald-400/50 bg-emerald-500/15 text-emerald-200 hover:bg-emerald-500/25 focus-visible:ring-emerald-300/40',
  stop: 'border-rose-400/50 bg-rose-500/15 text-rose-200 hover:bg-rose-500/25 focus-visible:ring-rose-300/40',
} as const;

const ActionButton = ({ children, variant, ...props }: ActionButtonProps) => (
  <button
    className={`inline-flex h-9 min-w-[3.5rem] items-center justify-center rounded-md border px-2 text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 disabled:cursor-not-allowed disabled:opacity-60 ${actionButtonStyles[variant]}`}
    {...props}
  >
    {children}
  </button>
);

class OpModeView extends Component<OpModeViewProps, OpModeViewState> {
  gamepadUnsupportedTooltipRef: MutableRefObject<HTMLDivElement | null>;
  gamepadUnsupportedTooltipTimeout: ReturnType<typeof setTimeout> | null = null;

  constructor(props: OpModeViewProps) {
    super(props);

    this.state = {
      selectedOpMode: '',
      shouldShowGamepadUnsupportedTooltip: false,
    };
    this.gamepadUnsupportedTooltipRef = createRef();

    this.onChange = this.onChange.bind(this);
  }

  gamepadIconsHover() {
    let myTimeout: ReturnType<typeof setTimeout> | null = null;

    this.gamepadUnsupportedTooltipTimeout = setTimeout(() => {
      if (this.gamepadUnsupportedTooltipTimeout === myTimeout)
        this.setState((prev) => ({
          ...prev,
          shouldShowGamepadUnsupportedTooltip: true,
        }));
    }, 500);
    myTimeout = this.gamepadUnsupportedTooltipTimeout;
  }
  gamepadIconsUnhover() {
    this.gamepadUnsupportedTooltipTimeout = null;
    this.setState((prev) => ({
      ...prev,
      shouldShowGamepadUnsupportedTooltip: false,
    }));
  }

  static getDerivedStateFromProps(
    props: OpModeViewProps,
    state: OpModeViewState,
  ) {
    if (props.activeOpMode !== STOP_OP_MODE_TAG) {
      return {
        selectedOpMode: props.activeOpMode,
      };
    } else if (
      state.selectedOpMode === '' ||
      !props.opModeInfoList.some((info) => info.name === state.selectedOpMode)
    ) {
      return {
        selectedOpMode: props.opModeInfoList[0]?.name || '',
      };
    } else {
      return {};
    }
  }

  onChange(evt: ChangeEvent<HTMLSelectElement>) {
    this.setState({
      selectedOpMode: evt.target.value,
    });
  }

  getModesByFlavor(flavor: 'AUTONOMOUS' | 'TELEOP') {
    return this.props.opModeInfoList
      .filter((opModeInfo) => opModeInfo.flavor?.toUpperCase() === flavor)
      .sort(
        (a, b) =>
          a.group.localeCompare(b.group) || a.name.localeCompare(b.name),
      );
  }

  isSelectedAutonomous() {
    return this.getModesByFlavor('AUTONOMOUS').some(
      (mode) => mode.name === this.state.selectedOpMode,
    );
  }

  renderOpModeMenu(
    flavor: 'AUTONOMOUS' | 'TELEOP',
    label: 'Autonomous' | 'TeleOp',
  ) {
    const modes = this.getModesByFlavor(flavor);
    const modesByGroup = modes.reduce<Record<string, typeof modes>>(
      (groups, mode) => {
        const group = mode.group.trim() || 'Ungrouped';
        if (!groups[group]) {
          groups[group] = [];
        }
        groups[group].push(mode);
        return groups;
      },
      {},
    );
    const isActiveModeInMenu = modes.some(
      (mode) => mode.name === this.state.selectedOpMode,
    );
    const { activeOpMode, opModeInfoList } = this.props;

    return (
      <select
        aria-label={`${label} op modes`}
        className="dashboard-select h-9 min-w-0 flex-1 basis-40 px-3 text-sm font-medium"
        style={{ opacity: isActiveModeInMenu ? 1 : 0.5 }}
        value={isActiveModeInMenu ? this.state.selectedOpMode : ''}
        disabled={
          activeOpMode !== STOP_OP_MODE_TAG ||
          opModeInfoList.length === 0 ||
          modes.length === 0
        }
        onChange={this.onChange}
      >
        <option value="" disabled>
          {modes.length === 0 ? `No ${label} modes` : label}
        </option>
        {Object.entries(modesByGroup).map(([group, groupModes]) => (
          <optgroup key={group} label={group}>
            {groupModes.map((mode) => (
              <option key={mode.name} value={mode.name}>
                {mode.name}
              </option>
            ))}
          </optgroup>
        ))}
      </select>
    );
  }

  renderAutonomousTimer(
    enabled: boolean,
    remainingSeconds: number,
    disabled: boolean,
  ) {
    const minutes = Math.floor(remainingSeconds / 60)
      .toString()
      .padStart(2, '0');
    const seconds = (remainingSeconds % 60).toString().padStart(2, '0');

    return (
      <button
        type="button"
        aria-label={`30-second autonomous timer ${
          enabled ? 'enabled' : 'disabled'
        }`}
        aria-pressed={enabled}
        disabled={disabled}
        className={`inline-flex h-9 shrink-0 items-center justify-center gap-1.5 rounded-md border px-2.5 font-mono text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 disabled:cursor-not-allowed disabled:opacity-60 ${
          enabled
            ? 'bg-cyan-400/15 border-cyan-300/60 text-cyan-100 focus-visible:ring-cyan-200/40'
            : 'border-primary-300/50 bg-primary-700/70 text-slate-200 hover:border-primary-200/70 hover:bg-primary-600/80 focus-visible:ring-primary-200/40'
        }`}
        onClick={() => this.props.setAutonomousTimerEnabled(!enabled)}
      >
        <svg
          aria-hidden="true"
          className="h-4 w-4"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <circle cx="12" cy="13" r="8" />
          <path d="M12 9v4l2.5 1.5M9 2h6M12 5V2" />
        </svg>
        <span>
          {minutes}:{seconds}
        </span>
      </button>
    );
  }

  renderInitButton() {
    return (
      <ActionButton
        variant="init"
        onClick={() => this.props.initOpMode(this.state.selectedOpMode)}
      >
        Init
      </ActionButton>
    );
  }

  renderStartButton() {
    return (
      <ActionButton variant="start" onClick={() => this.props.startOpMode()}>
        Start
      </ActionButton>
    );
  }

  renderStopButton() {
    return (
      <ActionButton variant="stop" onClick={() => this.props.stopOpMode()}>
        Stop
      </ActionButton>
    );
  }

  renderButtons() {
    const { activeOpMode, activeOpModeStatus, opModeInfoList } = this.props;

    if (opModeInfoList.length === 0) {
      return null;
    } else if (activeOpMode === STOP_OP_MODE_TAG) {
      return this.renderInitButton();
    } else if (activeOpModeStatus === OpModeStatus.INIT) {
      return (
        <>
          {this.renderStartButton()}
          {this.renderStopButton()}
        </>
      );
    } else if (activeOpModeStatus === OpModeStatus.RUNNING) {
      return this.renderStopButton();
    } else if (activeOpModeStatus === OpModeStatus.STOPPED) {
      return null;
    } else {
      return <p>Unknown op mode status: {activeOpModeStatus}</p>;
    }
  }

  render() {
    const {
      available,
      activeOpMode,
      warningMessage,
      errorMessage,
      gamepadsSupported,
    } = this.props;

    const { gamepad1Connected, gamepad2Connected } = this.props;

    if (!available) {
      return (
        <BaseView isUnlocked={this.props.isUnlocked}>
          <BaseViewHeading isDraggable={this.props.isDraggable}>
            Op Mode
          </BaseViewHeading>
          <BaseViewBody className="flex flex-col justify-center gap-3 py-3">
            <div className="flex w-full flex-col gap-2">
              <div className="flex w-full flex-wrap items-center gap-2">
                <select
                  aria-label="Autonomous op modes"
                  className="dashboard-select h-9 min-w-0 flex-1 basis-40 px-3 text-sm font-medium"
                  disabled
                >
                  <option>Autonomous</option>
                </select>
                <select
                  aria-label="TeleOp op modes"
                  className="dashboard-select h-9 min-w-0 flex-1 basis-40 px-3 text-sm font-medium"
                  disabled
                >
                  <option>TeleOp</option>
                </select>
                {this.renderAutonomousTimer(false, 30, true)}
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <ActionButton variant="init" disabled>
                  Init
                </ActionButton>
                <ActionButton variant="start" disabled>
                  Start
                </ActionButton>
                <ActionButton variant="stop" disabled>
                  Stop
                </ActionButton>
              </div>
            </div>
            <p className="text-xs leading-5 text-slate-400">
              Waiting for the robot. Check that it is reachable on this network;
              the dashboard retries the connection automatically.
            </p>
          </BaseViewBody>
        </BaseView>
      );
    }

    const isShowingGamepadUnsupportedTooltip =
      !gamepadsSupported && this.state.shouldShowGamepadUnsupportedTooltip;

    return (
      <BaseView isUnlocked={this.props.isUnlocked}>
        <div className="flex">
          <BaseViewHeading isDraggable={this.props.isDraggable}>
            Op Mode
          </BaseViewHeading>
          <div
            onPointerEnter={this.gamepadIconsHover.bind(this)}
            onPointerLeave={this.gamepadIconsUnhover.bind(this)}
            ref={this.gamepadUnsupportedTooltipRef}
          >
            <BaseViewIcons>
              <BaseViewIcon>
                {gamepadsSupported ? (
                  <GamepadIcon
                    className="h-6 w-6"
                    style={{
                      opacity: gamepad1Connected ? 1.0 : 0.3,
                    }}
                  />
                ) : (
                  <GamepadNotSupportedIcon className="h-6 w-6" />
                )}
              </BaseViewIcon>
              <BaseViewIcon>
                {gamepadsSupported ? (
                  <GamepadIcon
                    className="h-6 w-6"
                    style={{
                      opacity: gamepad2Connected ? 1.0 : 0.3,
                    }}
                  />
                ) : (
                  <GamepadNotSupportedIcon className="h-6 w-6" />
                )}
              </BaseViewIcon>
            </BaseViewIcons>
            <ToolTip
              isShowing={isShowingGamepadUnsupportedTooltip}
              hoverRef={this.gamepadUnsupportedTooltipRef}
            >
              Due to changes to JavaScript, gamepads are no longer supported in
              your browser.
            </ToolTip>
          </div>
        </div>
        <BaseViewBody className="flex flex-col gap-3 py-3">
          <div className="flex w-full flex-col gap-2">
            <div className="flex w-full flex-wrap items-center gap-2">
              {this.renderOpModeMenu('AUTONOMOUS', 'Autonomous')}
              {this.renderOpModeMenu('TELEOP', 'TeleOp')}
              {this.isSelectedAutonomous() &&
                this.renderAutonomousTimer(
                  this.props.autonomousTimerEnabled,
                  this.props.autonomousTimeRemaining,
                  activeOpMode !== STOP_OP_MODE_TAG,
                )}
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {this.renderButtons()}
            </div>
          </div>
          {errorMessage !== '' && (
            <p className="error mt-5 ml-1">Error: {errorMessage}</p>
          )}
          {warningMessage !== '' && (
            <p className="warning mt-5 ml-1">Warning: {warningMessage}</p>
          )}
        </BaseViewBody>
      </BaseView>
    );
  }
}

export default connector(OpModeView);
