import {
  ReactElement,
  ReactNode,
  cloneElement,
  Children,
  PropsWithChildren,
} from 'react';

type RadialFabProps = PropsWithChildren<{
  isOpen: boolean;
  isShowing: boolean;

  icon: ReactNode;

  className: string;

  width?: string;
  height?: string;

  bottom?: string;
  right?: string;

  onClick: () => void;
}>;

const FixedContainer = ({
  bottom,
  height,
  isShowing,
  right,
  children,
}: RadialFabProps) => (
  <div
    className="fixed z-50 flex items-center gap-2 rounded-lg border border-[#3b4447] bg-[#202628] p-1.5 shadow-md transition-[bottom,opacity] duration-300"
    style={{
      position: 'fixed',
      bottom: isShowing ? bottom : `calc(${bottom} - (${height} * 2))`,
      right,
      opacity: isShowing ? 1 : 0,
      pointerEvents: isShowing ? 'auto' : 'none',
    }}
  >
    {children}
  </div>
);

const FloatingButton = ({
  children,
  width,
  height,
  className,
  ...props
}: Pick<RadialFabProps, 'children' | 'width' | 'height'> &
  JSX.IntrinsicElements['button']) => (
  <button
    className={`flex-center rounded-md border border-slate-600 bg-[#333b3e] p-0 text-slate-100 !outline-none transition-colors hover:bg-[#41494c] focus:outline-none focus:ring-2 focus:ring-slate-400 ${className}`}
    style={{ width, height }}
    {...props}
  >
    {children}
  </button>
);

const RadialFab = (props: RadialFabProps) => {
  return (
    <FixedContainer {...props}>
      <FloatingButton
        width={props.width}
        height={props.height}
        onClick={props.onClick}
        className={props.className}
      >
        <div>{props.icon}</div>
      </FloatingButton>
      {Children.map(props.children, (e) =>
        cloneElement(e as ReactElement, { isOpen: props.isOpen }),
      )}
    </FixedContainer>
  );
};

RadialFab.defaultProps = {
  width: '4em',
  height: '4em',
  bottom: '2em',
  right: '2em',
};

export default RadialFab;
