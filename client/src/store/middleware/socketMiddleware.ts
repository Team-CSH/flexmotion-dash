import { Middleware } from 'redux';

import { RootState, AppThunkDispatch } from '@/store/reducers';
import {
  receiveConnectionStatus,
  receivePingTime,
} from '@/store/actions/socket';
import {
  GET_ROBOT_STATUS,
  INIT_OP_MODE,
  RECEIVE_GAMEPAD_STATE,
  RECEIVE_ROBOT_STATUS,
  SET_HARDWARE_CONFIG,
  WRITE_HARDWARE_CONFIG,
  DELETE_HARDWARE_CONFIG,
  START_OP_MODE,
  STOP_OP_MODE,
} from '@/store/types';
import { receiveRobotStatus } from '@/store/actions/status';
import { receiveConfig, receiveConfigBaseline } from '@/store/actions/config';
import { receiveHardwareConfigList } from '@/store/actions/hardwareconfig';
import {
  TEST_CONFIG,
  TEST_HARDWARE_CONFIGS,
  TEST_OP_MODES,
  TEST_ROBOT_STATUS,
  getConfigValues,
} from '@/store/testMode';
import OpModeStatus from '@/enums/OpModeStatus';

let socket: WebSocket;
let statusSentTime: number;
let testModeEnabled = false;

export function setSocketTestMode(enabled: boolean) {
  testModeEnabled = enabled;
  if (enabled && socket && socket.readyState < WebSocket.CLOSING) {
    socket.close();
  }
}

export function startSocketWatcher(dispatch: AppThunkDispatch) {
  setInterval(() => {
    if (testModeEnabled) {
      dispatch(receiveConnectionStatus(true));
      return;
    }

    if (socket === undefined || socket.readyState === WebSocket.CLOSED) {
      socket = new WebSocket(
        `ws://${
          import.meta.env['VITE_REACT_APP_HOST'] || window.location.hostname
        }:${import.meta.env['VITE_REACT_APP_PORT']}`,
      );

      socket.onmessage = (evt) => {
        const msg = JSON.parse(evt.data);
        dispatch(msg);
      };

      socket.onopen = () => {
        dispatch(receiveConnectionStatus(true));
      };

      socket.onclose = () => {
        if (!testModeEnabled) {
          dispatch(receiveConnectionStatus(false));
        }
      };
    } else if (socket.readyState === WebSocket.OPEN) {
      statusSentTime = Date.now();
      socket.send(JSON.stringify({ type: 'GET_ROBOT_STATUS' }));
    }

    dispatch(receiveConnectionStatus(socket.readyState === WebSocket.OPEN));
  }, 1000);
}

const socketMiddleware: Middleware<Record<string, unknown>, RootState> =
  (store) => (next) => (action) => {
    if (testModeEnabled) {
      if (action.type === 'SAVE_CONFIG') {
        next(action);
        const values = getConfigValues(store.getState().config.configRoot);
        store.dispatch(receiveConfig(values));
        store.dispatch(receiveConfigBaseline(values));
        return;
      }

      switch (action.type) {
        case INIT_OP_MODE:
          store.dispatch(
            receiveRobotStatus({
              ...TEST_ROBOT_STATUS,
              activeOpMode: String(action.opModeName),
              activeOpModeStatus: OpModeStatus.INIT,
              opModeInfoList: TEST_OP_MODES,
              gamepadsSupported: true,
            }),
          );
          break;
        case START_OP_MODE:
          store.dispatch(
            receiveRobotStatus({
              ...TEST_ROBOT_STATUS,
              activeOpMode: store.getState().status.activeOpMode,
              activeOpModeStatus: OpModeStatus.RUNNING,
              opModeInfoList: TEST_OP_MODES,
              gamepadsSupported: true,
            }),
          );
          break;
        case STOP_OP_MODE:
          store.dispatch(
            receiveRobotStatus({
              ...TEST_ROBOT_STATUS,
              opModeInfoList: TEST_OP_MODES,
              gamepadsSupported: true,
            }),
          );
          break;
        case 'GET_CONFIG':
        case 'GET_CONFIG_BASELINE':
          store.dispatch(receiveConfig(TEST_CONFIG));
          store.dispatch(receiveConfigBaseline(TEST_CONFIG));
          break;
        case 'SET_HARDWARE_CONFIG':
          store.dispatch(
            receiveHardwareConfigList(
              TEST_HARDWARE_CONFIGS,
              String(action.hardwareConfigName),
            ),
          );
          break;
        case 'WRITE_HARDWARE_CONFIG': {
          const configs = store.getState().hardwareConfig.hardwareConfigs;
          const configName = String(action.hardwareConfigName);
          const existing = configs.find((config) => config.name === configName);
          const updated = {
            name: configName,
            xmlContent: String(action.hardwareConfigContents),
            readOnly: false,
          };
          store.dispatch(
            receiveHardwareConfigList(
              existing
                ? configs.map((config) =>
                    config.name === configName ? updated : config,
                  )
                : [...configs, updated],
              configName,
            ),
          );
          break;
        }
        case 'DELETE_HARDWARE_CONFIG': {
          const configName = String(action.hardwareConfigName);
          const configs = store
            .getState()
            .hardwareConfig.hardwareConfigs.filter(
              (config) => config.name !== configName,
            );
          store.dispatch(receiveHardwareConfigList(configs, ''));
          break;
        }
        default:
          break;
      }

      if (
        action.type === 'GET_CONFIG' ||
        action.type === 'GET_CONFIG_BASELINE'
      ) {
        next(action);
        return;
      }

      if (
        action.type === INIT_OP_MODE ||
        action.type === START_OP_MODE ||
        action.type === STOP_OP_MODE ||
        action.type === 'SET_HARDWARE_CONFIG' ||
        action.type === 'WRITE_HARDWARE_CONFIG' ||
        action.type === 'DELETE_HARDWARE_CONFIG'
      ) {
        next(action);
        return;
      }
    }

    switch (action.type) {
      case RECEIVE_ROBOT_STATUS: {
        if (!testModeEnabled && statusSentTime !== undefined) {
          const pingTime = Date.now() - statusSentTime;
          store.dispatch(receivePingTime(pingTime));
        }

        next(action);

        break;
      }
      // messages forwarded to the server
      case RECEIVE_GAMEPAD_STATE:
      case GET_ROBOT_STATUS:
      case 'SAVE_CONFIG':
      case 'GET_CONFIG':
      case 'GET_CONFIG_BASELINE':
      case INIT_OP_MODE:
      case START_OP_MODE:
      case SET_HARDWARE_CONFIG:
      case WRITE_HARDWARE_CONFIG:
      case DELETE_HARDWARE_CONFIG:
      case STOP_OP_MODE: {
        if (socket !== undefined && socket.readyState === WebSocket.OPEN) {
          socket.send(JSON.stringify(action));
        }

        next(action);

        break;
      }
      default:
        next(action);

        break;
    }
  };

export default socketMiddleware;
