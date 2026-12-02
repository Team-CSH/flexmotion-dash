import { cloneElement, PropsWithChildren } from 'react';
import clsx from 'clsx';

import { ConfigurableView } from '@/enums/ConfigurableView';

import { ReactComponent as CameraIcon } from '@/assets/icons/camera.svg';
import { ReactComponent as SettingsIcon } from '@/assets/icons/settings.svg';
import { ReactComponent as ChartIcon } from '@/assets/icons/chart.svg';
import { ReactComponent as ApiIcon } from '@/assets/icons/api.svg';
import { ReactComponent as SubjectIcon } from '@/assets/icons/subject.svg';
import { ReactComponent as WidgetIcon } from '@/assets/icons/widgets.svg';
import { ReactComponent as ListIcon } from '@/assets/icons/list.svg';
import { ReactComponent as HardwareIcon } from '@/assets/icons/hardware.svg';
import { ReactComponent as GamepadIcon } from '@/assets/icons/gamepad.svg';
import { ReactComponent as ExclamationIcon } from '@/assets/icons/exclamation.svg';

type ViewPickerProps = {
  isOpen: boolean;

  bottom: string;
  right: string;

  onClick: (item: ConfigurableView) => void;
  disabledViews?: Set<ConfigurableView>;
};

const Container = (props: PropsWithChildren<ViewPickerProps>) => (
  <div
    className={clsx(
      'fixed z-[60] grid max-h-[70vh] w-96 max-w-[calc(100vw-2rem)] grid-cols-2 gap-2 overflow-y-auto rounded-lg border border-slate-300 bg-white p-3 text-slate-800 shadow-lg transition-[opacity,transform] duration-200 dark:border-[#3b4447] dark:bg-[#1c2224] dark:text-slate-100',
      props.isOpen
        ? 'pointer-events-auto translate-y-0 scale-100 opacity-100'
        : 'pointer-events-none translate-y-2 scale-95 opacity-0',
    )}
    style={{ bottom: props.bottom, right: props.right }}
  >
    <div className="col-span-2 flex items-center justify-between border-b border-slate-200 px-1 pb-2 dark:border-slate-800">
      <h2 className="m-0 text-sm font-semibold">Add a module</h2>
      <span className="text-xs text-slate-400">{listContent.length} views</span>
    </div>
    {props.children}
  </div>
);

const CardButton = ({
  isOpen,
  customStyles,
  index,
  children,
  ...props
}: PropsWithChildren<{
  isOpen: boolean;
  customStyles: string;
  index: number;
}> &
  JSX.IntrinsicElements['button']) => (
  <button
    className={clsx(
      'group flex min-w-0 items-center justify-start rounded-md border border-slate-300 bg-slate-50 px-3 py-2.5 text-left transition-colors hover:border-primary-500 hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500/30 disabled:cursor-not-allowed disabled:opacity-40 dark:border-[#3b4447] dark:bg-[#252b2d] dark:text-slate-200 dark:hover:border-primary-400 dark:hover:bg-[#30383a]',
      isOpen
        ? 'pointer-events-auto opacity-100'
        : 'pointer-events-none opacity-0',
      customStyles,
    )}
    style={{
      transitionDelay: `${8 * Math.pow(index, 1.5)}ms`,
    }}
    {...props}
  >
    {children}
  </button>
);

const listContent = [
  {
    title: 'OpMode View',
    view: ConfigurableView.OPMODE_VIEW,
    icon: <WidgetIcon className="h-6 w-6 text-white" />,
    customStyles: 'focus:ring-slate-500',
    iconBg: 'bg-slate-600',
  },
  {
    title: 'Field View',
    view: ConfigurableView.FIELD_VIEW,
    icon: <ApiIcon className="h-7 w-7 rotate-45 transform text-white" />,
    customStyles: 'focus:ring-slate-500',
    iconBg: 'bg-slate-600',
  },
  {
    title: 'Graph View',
    view: ConfigurableView.GRAPH_VIEW,
    icon: <ChartIcon className="h-6 w-6 text-white" />,
    customStyles: 'focus:ring-slate-500',
    iconBg: 'bg-slate-600',
  },
  {
    title: 'Config View',
    view: ConfigurableView.CONFIG_VIEW,
    icon: <SettingsIcon className="h-6 w-6 text-white" />,
    customStyles: 'focus:ring-slate-500',
    iconBg: 'bg-slate-600',
  },
  {
    title: 'Telemetry View',
    view: ConfigurableView.TELEMETRY_VIEW,
    icon: <ListIcon className="h-7 w-7 text-white" />,
    customStyles: 'focus:ring-slate-500',
    iconBg: 'bg-slate-600',
  },
  {
    title: 'Logging View',
    view: ConfigurableView.LOGGING_VIEW,
    icon: <SubjectIcon className="h-6 w-6 text-white" />,
    customStyles: 'focus:ring-slate-500',
    iconBg: 'bg-slate-600',
  },
  {
    title: 'Camera View',
    view: ConfigurableView.CAMERA_VIEW,
    icon: <CameraIcon className="h-5 w-5 text-white" />,
    customStyles: 'focus:ring-slate-500',
    iconBg: 'bg-slate-600',
  },
  {
    title: 'Hardware View',
    view: ConfigurableView.HARDWARE_VIEW,
    icon: <HardwareIcon className="h-6 w-6 text-white" />,
    customStyles: 'focus:ring-slate-500',
    iconBg: 'bg-slate-600',
  },
  {
    title: 'Recorder View',
    view: ConfigurableView.RECORDER_VIEW,
    icon: <CameraIcon className="h-6 w-6 text-white" />,
    customStyles: 'focus:ring-slate-500',
    iconBg: 'bg-slate-600',
  },
  {
    title: 'Hardware Config View',
    view: ConfigurableView.HARDWARE_CONFIG_VIEW,
    icon: <SettingsIcon className="h-6 w-6 text-white" />,
    customStyles: 'focus:ring-slate-500',
    iconBg: 'bg-slate-600',
  },
  {
    title: 'Gamepad View',
    view: ConfigurableView.GAMEPAD_VIEW,
    icon: <GamepadIcon className="h-6 w-6 text-white" />,
    customStyles: 'focus:ring-slate-500',
    iconBg: 'bg-slate-600',
  },
  {
    title: 'Error View',
    view: ConfigurableView.ERROR_VIEW,
    icon: <ExclamationIcon className="h-5 w-5 text-white" />,
    customStyles: 'focus:ring-slate-500',
    iconBg: 'bg-slate-600',
  },
  {
    title: 'Limelight View',
    view: ConfigurableView.LIMELIGHT_VIEW,
    icon: <CameraIcon className="h-5 w-5 text-white" />,
    customStyles: 'focus:ring-slate-500',
    iconBg: 'bg-slate-600',
  },
];

const ViewPicker = (props: ViewPickerProps) => {
  return (
    <Container {...props}>
      {listContent.map((item, index) => (
        <CardButton
          key={item.title}
          isOpen={props.isOpen}
          index={index}
          customStyles={item.customStyles}
          onClick={() => props.onClick(item.view)}
          disabled={!props.isOpen || props.disabledViews?.has(item.view)}
        >
          <>
            <div
              className={`flex-center mr-3 h-9 w-9 shrink-0 rounded-md border border-slate-500 ${item.iconBg}`}
            >
              {cloneElement(item.icon)}
            </div>
            <div className="flex min-w-0 flex-col items-start">
              <h3 className="m-0 w-full truncate text-xs font-semibold tracking-wide">
                {item.title}
              </h3>
            </div>
          </>
        </CardButton>
      ))}
    </Container>
  );
};

export default ViewPicker;
