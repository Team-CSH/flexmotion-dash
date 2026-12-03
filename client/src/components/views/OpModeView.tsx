import { Component, ChangeEvent, createRef, MutableRefObject } from 'react';
import { connect, ConnectedProps } from 'react-redux';

import { RootState } from '@/store/reducers';
import { initOpMode, startOpMode, stopOpMode } from '@/store/actions/opmode';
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

const mapStateToProps = ({ status, gamepad }: RootState) => ({
  ...status,
  ...gamepad,
});

const mapDispatchToProps = {
  initOpMode: (opModeName: string) => initOpMode(opModeName),
  startOpMode: () => startOpMode(),
  stopOpMode: () => stopOpMode(),
};

const connector = connect(mapStateToProps, mapDispatchToProps);

type OpModeViewProps = ConnectedProps<typeof connector> &
  BaseViewProps &
  BaseViewHeadingProps;

type ActionButtonProps = JSX.IntrinsicElements['button'] & {
  variant: 'init' | 'start' | 'stop';
};

const actionButtonStyles = {
  init:
    'border-primary-300/50 bg-primary-700/70 text-white hover:border-primary-200/70 hover:bg-primary-600/80 focus-visible:ring-primary-200/40',
  start:
    'border-emerald-400/50 bg-emerald-500/15 text-emerald-200 hover:bg-emerald-500/25 focus-visible:ring-emerald-300/40',
  stop:
    'border-rose-400/50 bg-rose-500/15 text-rose-200 hover:bg-rose-500/25 focus-visible:ring-rose-300/40',
} as const;

const ActionButton = ({
  children,
  variant,
  ...props
}: ActionButtonProps) => (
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
      <ActionButton
        variant="start"
        onClick={() => this.props.startOpMode()}
      >
        Start
      </ActionButton>
    );
  }

  renderStopButton() {
    return (
      <ActionButton
        variant="stop"
        onClick={() => this.props.stopOpMode()}
      >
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

  renderOpModeOptions() {
    const { opModeInfoList } = this.props;

    if (opModeInfoList.length === 0) {
      return <option>Loading...</option>;
    }

    // Separate grouped and ungrouped op modes
    const groupedOpModes: Record<string, string[]> = {};
    const ungroupedOpModes: string[] = [];

    opModeInfoList.forEach((opModeInfo) => {
      if (opModeInfo.group !== '' && opModeInfo.group !== '$$$$$$$') {
        // '$$$$$$$' is from OpModeMeta.DefaultGroup
        // Has a valid group
        if (!groupedOpModes[opModeInfo.group]) {
          groupedOpModes[opModeInfo.group] = [];
        }
        groupedOpModes[opModeInfo.group].push(opModeInfo.name);
      } else {
        // No group - add to ungrouped
        ungroupedOpModes.push(opModeInfo.name);
      }
    });

    // Add grouped op modes first
    const sortedGroups = Object.keys(groupedOpModes).sort();
    const groupedElements = sortedGroups.map((group) => {
      const sortedOpModes = groupedOpModes[group].sort();
      return (
        <optgroup key={group} label={group}>
          {sortedOpModes.map((opMode) => (
            <option key={opMode} value={opMode}>
              {opMode}
            </option>
          ))}
        </optgroup>
      );
    });

    // Add ungrouped op modes at the bottom (sorted)
    const ungroupedElements =
      ungroupedOpModes.length > 0
        ? ungroupedOpModes.sort().map((opMode) => (
            <option key={opMode} value={opMode}>
              {opMode}
            </option>
          ))
        : [];

    return [...groupedElements, ...ungroupedElements];
  }

  render() {
    const {
      available,
      activeOpMode,
      opModeInfoList,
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
          <BaseViewBody className="flex-center">
            <div className="flex w-full flex-wrap items-center gap-2">
              <select
                aria-label="Op mode"
                className="dashboard-select h-9 min-w-0 flex-1 basis-48 px-3 text-sm font-medium"
                disabled
              >
                <option>Connect to robot</option>
              </select>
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
          <div className="flex w-full flex-wrap items-center gap-2">
            <select
              aria-label="Op mode"
              className="dashboard-select h-9 min-w-0 flex-1 basis-48 px-3 text-sm font-medium"
              value={this.state.selectedOpMode}
              disabled={
                activeOpMode !== STOP_OP_MODE_TAG || opModeInfoList.length === 0
              }
              onChange={this.onChange}
            >
              {this.renderOpModeOptions()}
            </select>
            {this.renderButtons()}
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
