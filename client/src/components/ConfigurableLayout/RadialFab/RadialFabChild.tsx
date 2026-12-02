import { forwardRef, PropsWithChildren, useRef } from 'react';

import useDelayedTooltip from '@/hooks/useDelayedTooltip';
import ToolTip from '@/components/ToolTip';

type RadialFabChildProps = {
  className?: string;
  isOpen?: boolean;
  toolTipText?: string;
};

const ButtonContainer = forwardRef<
  HTMLButtonElement,
  Omit<RadialFabChildProps, 'toolTipText'> & JSX.IntrinsicElements['button']
>(({ isOpen = false, className, children, style, ...props }, ref) => (
  <button
    ref={ref}
    className={`flex-center relative shrink-0 overflow-hidden rounded-xl transition-all duration-200 ${
      isOpen
        ? 'scale-100 opacity-100'
        : 'pointer-events-none scale-75 opacity-0'
    } ${className}`}
    style={{
      ...style,
      width: isOpen ? '3rem' : 0,
      height: isOpen ? '3rem' : 0,
    }}
    aria-hidden={!isOpen}
    tabIndex={isOpen ? undefined : -1}
    {...props}
  >
    {children}
  </button>
));
ButtonContainer.displayName = 'ButtonContainer';

const RadialFabChild = ({
  toolTipText = '',
  ...props
}: PropsWithChildren<RadialFabChildProps> &
  JSX.IntrinsicElements['button']) => {
  const buttonRef = useRef<HTMLButtonElement>(null);
  const isShowingTooltip = useDelayedTooltip(0.5, buttonRef);

  return (
    <ButtonContainer {...props} ref={buttonRef}>
      {props.children}
      {toolTipText !== '' && (
        <ToolTip isShowing={isShowingTooltip} hoverRef={buttonRef}>
          {toolTipText}
        </ToolTip>
      )}
    </ButtonContainer>
  );
};

export default RadialFabChild;
