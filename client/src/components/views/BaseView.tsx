import clsx from 'clsx';
import { forwardRef, PropsWithChildren } from 'react';

type BaseViewProps = PropsWithChildren<{
  id?: string;
  isUnlocked?: boolean;
}>;

const BaseView = forwardRef<
  HTMLDivElement,
  BaseViewProps & JSX.IntrinsicElements['div']
>(({ className, isUnlocked, children, ...props }, ref) => (
  <div
    ref={ref}
    className={clsx(
      'bg-primary-50/55 border-primary-400/55 flex h-full flex-col overflow-hidden rounded-md border shadow-sm transition-colors',
      isUnlocked
        ? 'select-none border-dashed border-slate-400 dark:border-slate-500'
        : '',
      'dark:border-primary-500/50 dark:bg-primary-900/30 dark:shadow-none',
      className,
    )}
    {...props}
  >
    {children}
  </div>
));
BaseView.displayName = 'BaseView';

type BaseViewHeadingProps = {
  isDraggable?: boolean;
};

const BaseViewHeading = ({
  className,
  children,
  isDraggable,
  ...props
}: BaseViewHeadingProps & JSX.IntrinsicElements['h2']) => (
  <h2
    className={clsx(
      'dark:bg-primary-500/45 w-full border-b border-l-2 border-b-primary-400/40 border-l-primary-600 bg-primary-500/30 px-3 py-2 text-sm font-medium text-slate-800 dark:border-b-primary-300/30 dark:border-l-primary-400 dark:text-slate-100',
      isDraggable && 'grab-handle',
      className,
    )}
    {...props}
  >
    {children}
  </h2>
);

const BaseViewBody = ({
  children,
  className,
  ...props
}: JSX.IntrinsicElements['div']) => (
  <div className={`flex-1 overflow-auto px-4 ${className}`} {...props}>
    {children}
  </div>
);

const BaseViewIcons = ({
  className,
  children,
  ...props
}: JSX.IntrinsicElements['div']) => (
  <div
    className={`bg-primary-500/15 mr-3 flex items-center space-x-1 border-b border-b-primary-400/40 pr-3 dark:border-b-primary-300/30 dark:bg-primary-500/25 ${className}`}
    {...props}
  >
    {children}
  </div>
);

const BaseViewIcon = ({
  className,
  children,
  ...props
}: JSX.IntrinsicElements['div']) => (
  <div className={`flex-center h-8 w-8 ${className}`} {...props}>
    {children}
  </div>
);

const BaseViewIconButton = ({
  className,
  children,
  size = 8,
  ...props
}: JSX.IntrinsicElements['button'] & { size?: number }) => (
  <button className={`icon-btn h-${size} w-${size} ${className}`} {...props}>
    {children}
  </button>
);

export {
  BaseView as default,
  BaseViewHeading,
  BaseViewBody,
  BaseViewIcons,
  BaseViewIcon,
  BaseViewIconButton,
};
export type { BaseViewProps, BaseViewHeadingProps };
