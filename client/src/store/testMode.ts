import OpModeStatus from '@/enums/OpModeStatus';
import { HardwareConfig } from '@/store/types/hardwareconfig';
import { ConfigVar, ConfigVarState } from '@/store/types/config';
import { StatusState } from '@/store/types/status';
import { Telemetry } from '@/store/types/telemetry';

export const TEST_OP_MODES = [
  { name: 'Red Warehouse Auto', group: 'Competition', flavor: 'AUTONOMOUS' },
  { name: 'Blue Warehouse Auto', group: 'Competition', flavor: 'AUTONOMOUS' },
  { name: 'Dashboard Test Auto', group: 'Test', flavor: 'AUTONOMOUS' },
  { name: 'Skills Auto', group: 'Skills', flavor: 'AUTONOMOUS' },
  { name: 'Driver Controlled', group: 'Competition', flavor: 'TELEOP' },
  { name: 'Dashboard Test TeleOp', group: 'Test', flavor: 'TELEOP' },
  { name: 'Practice TeleOp', group: 'Practice', flavor: 'TELEOP' },
];

export const TEST_HARDWARE_CONFIGS: HardwareConfig[] = [
  {
    name: 'Dashboard Test Robot',
    xmlContent: `<Robot type="FirstInspires-FTC">
  <LynxUsbDevice name="Control Hub" parentModuleAddress="173" serialNumber="(embedded)">
    <LynxModule name="Control Hub" port="173">
      <Motor name="left_drive" port="0" />
      <Motor name="right_drive" port="1" />
      <Servo name="arm" port="0" />
    </LynxModule>
  </LynxUsbDevice>
</Robot>`,
    readOnly: false,
  },
];

export const TEST_CONFIG: ConfigVar = {
  __type: 'custom',
  __value: {
    DashboardTestConfig: {
      __type: 'custom',
      __value: {
        DRIVE_SPEED: { __type: 'double', __value: 0.65 },
        ENABLED: { __type: 'boolean', __value: true },
        START_DELAY: { __type: 'int', __value: 2 },
        ALLIANCE: {
          __type: 'enum',
          __enumClass: 'Alliance',
          __enumValues: ['BLUE', 'RED'],
          __value: 'BLUE',
        },
      },
    },
    __hardware__: {
      __type: 'custom',
      __value: {
        drive: {
          __type: 'custom',
          __value: {
            leftPower: { __type: 'double', __value: 0 },
            rightPower: { __type: 'double', __value: 0 },
          },
        },
      },
    },
  },
};

export const TEST_TELEMETRY: Telemetry = [0, 1, 2].map(
  (step): Telemetry[number] => ({
    timestamp: Date.now() - (2 - step) * 1000,
    data: {
      'Drive speed': (0.4 + step * 0.1).toFixed(2),
      'Battery voltage': '12.4',
      'Autonomous ready': 'true',
    },
    log: step === 0 ? ['Test mode telemetry is active'] : [],
    field: {
      ops: [
        { type: 'stroke', color: '#38bdf8' },
        { type: 'strokeWidth', lineWidth: 3 },
        { type: 'polyline', xPoints: [-60, 0, 60], yPoints: [-50, 0, 30] },
      ],
    },
    fieldOverlay: { ops: [] },
  }),
);

export function getConfigValues(state: ConfigVarState): ConfigVar {
  if (state.__type === 'custom') {
    const value = state.__value;
    return {
      __type: 'custom',
      __value:
        value === null
          ? null
          : Object.keys(value).reduce(
              (values, key) => ({
                ...values,
                [key]: getConfigValues(value[key]),
              }),
              {},
            ),
    };
  }

  if (state.__type === 'enum') {
    return {
      __type: state.__type,
      __value: state.__newValue,
      __enumClass: state.__enumClass,
      __enumValues: state.__enumValues,
    };
  }

  return {
    __type: state.__type,
    __value: state.__newValue,
  };
}

export const TEST_ROBOT_STATUS: Omit<
  StatusState,
  'opModeInfoList' | 'gamepadsSupported'
> = {
  enabled: true,
  available: true,
  activeOpMode: '$Stop$Robot$',
  activeOpModeStatus: OpModeStatus.STOPPED,
  warningMessage: '',
  errorMessage: '',
  batteryVoltage: 12.4,
};
