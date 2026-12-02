import {
  ReactElement,
  useState,
  useEffect,
  useRef,
  cloneElement,
  ReactNode,
  forwardRef,
} from 'react';
import RGL, { WidthProvider, Layout } from 'react-grid-layout';
import { v4 as uuidv4 } from 'uuid';

import 'react-grid-layout/css/styles.css';
import 'react-resizable/css/styles.css';

import { ConfigurableView } from '@/enums/ConfigurableView';
import GraphView from '@/components/views/GraphView/GraphView';
import FieldView from '@/components/views/FieldView/FieldView';
import ConfigView from '@/components/views/ConfigView/ConfigView';
import TelemetryView from '@/components/views/TelemetryView';
import HardwareView from '@/components/views/HardwareView';
import RecorderView from '@/components/views/RecorderView/RecorderView';
import CameraView from '@/components/views/CameraView';
import OpModeView from '@/components/views/OpModeView';
import LoggingView from '@/components/views/LoggingView/LoggingView';
import HardwareConfigView from '@/components/views/HardwareConfigView/HardwareConfigView';
import GamepadView from '@/components/views/GamepadView';
import ErrorView from '@/components/views/ErrorView/ErrorView';
import LimelightView from '@/components/views/LimelightView';

import RadialFab from './RadialFab/RadialFab';
import RadialFabChild from './RadialFab/RadialFabChild';
import ViewPicker from './ViewPicker';

import useMouseIdleListener from '@/hooks/useMouseIdleListener';
import useUndoHistory from '@/hooks/useUndoHistory';

import { ReactComponent as AddIcon } from '@/assets/icons/add.svg';
import { ReactComponent as DeleteSweepIcon } from '@/assets/icons/delete_sweep.svg';
import { ReactComponent as DeleteXIcon } from '@/assets/icons/delete_x.svg';
import { ReactComponent as LockIcon } from '@/assets/icons/lock.svg';
import { ReactComponent as RemoveCircleIcon } from '@/assets/icons/remove_circle.svg';
import { ReactComponent as RemoveCircleOutlineIcon } from '@/assets/icons/remove_circle_outline.svg';
import { ReactComponent as CreateIcon } from '@/assets/icons/create.svg';

import { useTheme } from '@/hooks/useTheme';

function maxArray(a: number[], b: number[]) {
  if (a.length !== b.length) {
    throw new Error('cannot compare arrays with different lengths');
  }
  for (let i = 0; i < a.length; i++) {
    if (a[i] > b[i]) {
      return a;
    } else if (b[i] > a[i]) {
      return b;
    }
  }
  return a;
}

function intervalsIntersect([a, b]: number[], [c, d]: number[]) {
  return Math.max(a, c) < Math.min(b, d);
}

const VIEW_MAP: { [key in ConfigurableView]: ReactElement } = {
  [ConfigurableView.FIELD_VIEW]: <FieldView />,
  [ConfigurableView.GRAPH_VIEW]: <GraphView />,
  [ConfigurableView.CONFIG_VIEW]: <ConfigView />,
  [ConfigurableView.TELEMETRY_VIEW]: <TelemetryView />,
  [ConfigurableView.HARDWARE_VIEW]: <HardwareView />,
  [ConfigurableView.RECORDER_VIEW]: <RecorderView />,
  [ConfigurableView.CAMERA_VIEW]: <CameraView />,
  [ConfigurableView.OPMODE_VIEW]: <OpModeView />,
  [ConfigurableView.LOGGING_VIEW]: <LoggingView />,
  [ConfigurableView.HARDWARE_CONFIG_VIEW]: <HardwareConfigView />,
  [ConfigurableView.GAMEPAD_VIEW]: <GamepadView />,
  [ConfigurableView.ERROR_VIEW]: <ErrorView />,
  [ConfigurableView.LIMELIGHT_VIEW]: <LimelightView />,
};

const LOCAL_STORAGE_LAYOUT_KEY = 'configurableLayoutStorage';

const GRID_COL = 12;
const GRID_ROW_HEIGHT = 60;
const GRID_MARGIN = 10;
const GRID_ITEM_MIN_WIDTH = 3;
const GRID_DOT_PADDING = 10;

const ReactGridLayout = WidthProvider(RGL);

const Container = forwardRef<
  HTMLDivElement,
  {
    children: ReactNode;
    isLayoutLocked: boolean;
    bgGridSize: number;
    isDarkMode: boolean;
  }
>((props, ref) => (
  <div
    ref={ref}
    className="dark:bg-primary-950/45 relative isolate overflow-x-hidden overflow-y-scroll bg-slate-100 text-slate-900 dark:text-slate-100"
    style={{
      height: 'calc(100vh - 64px)',
      backgroundImage: `radial-gradient(circle, ${
        props.isDarkMode
          ? props.isLayoutLocked
            ? 'rgba(148, 163, 184, 0.1)'
            : 'rgba(148, 163, 184, 0.18)'
          : props.isLayoutLocked
          ? 'rgba(100, 116, 139, 0.1)'
          : 'rgba(71, 85, 105, 0.16)'
      } 1px, transparent 1.5px)`,
      backgroundSize: `${props.bgGridSize}px ${props.bgGridSize}px`,
      backgroundPosition: `calc(0.5rem + ${GRID_DOT_PADDING}px) calc(0.5rem + ${GRID_DOT_PADDING}px - 5px)`,
    }}
  >
    {props.children}
  </div>
));
Container.displayName = 'Container';

type GridItem = {
  id: string;
  view: ConfigurableView;
  layout: GridItemLayout;
};

type GridItemLayout = {
  x: number;
  y: number;
  w: number;
  h: number;
  minW: number;
  isDraggable: boolean;
  isResizable: boolean;
};

const HEIGHT_BREAKPOINTS = {
  MEDIUM: 730,
  TALL: 1200,
};

const DEFAULT_GRID: GridItem[] = [
  {
    id: uuidv4(),
    view: ConfigurableView.FIELD_VIEW,
    layout: {
      x: 0,
      y: 0,
      w: 4,
      h: 9,
      minW: GRID_ITEM_MIN_WIDTH,
      isDraggable: true,
      isResizable: true,
    },
  },
  {
    id: uuidv4(),
    view: ConfigurableView.GRAPH_VIEW,
    layout: {
      x: 4,
      y: 0,
      w: 4,
      h: 9,
      minW: GRID_ITEM_MIN_WIDTH,
      isDraggable: true,
      isResizable: true,
    },
  },
  {
    id: uuidv4(),
    view: ConfigurableView.CONFIG_VIEW,
    layout: {
      x: 8,
      y: 0,
      w: 4,
      h: 7,
      minW: GRID_ITEM_MIN_WIDTH,
      isDraggable: true,
      isResizable: true,
    },
  },
  {
    id: uuidv4(),
    view: ConfigurableView.TELEMETRY_VIEW,
    layout: {
      x: 8,
      y: 7,
      w: 4,
      h: 2,
      minW: GRID_ITEM_MIN_WIDTH,
      isDraggable: true,
      isResizable: true,
    },
  },
];

const DEFAULT_GRID_MEDIUM: GridItem[] = [
  {
    id: uuidv4(),
    view: ConfigurableView.FIELD_VIEW,
    layout: {
      x: 0,
      y: 0,
      w: 4,
      h: 13,
      minW: GRID_ITEM_MIN_WIDTH,
      isDraggable: true,
      isResizable: true,
    },
  },
  {
    id: uuidv4(),
    view: ConfigurableView.GRAPH_VIEW,
    layout: {
      x: 4,
      y: 0,
      w: 4,
      h: 13,
      minW: GRID_ITEM_MIN_WIDTH,
      isDraggable: true,
      isResizable: true,
    },
  },
  {
    id: uuidv4(),
    view: ConfigurableView.CONFIG_VIEW,
    layout: {
      x: 8,
      y: 0,
      w: 4,
      h: 11,
      minW: GRID_ITEM_MIN_WIDTH,
      isDraggable: true,
      isResizable: true,
    },
  },
  {
    id: uuidv4(),
    view: ConfigurableView.TELEMETRY_VIEW,
    layout: {
      x: 8,
      y: 11,
      w: 4,
      h: 2,
      minW: GRID_ITEM_MIN_WIDTH,
      isDraggable: true,
      isResizable: true,
    },
  },
];

const DEFAULT_GRID_TALL: GridItem[] = [
  {
    id: uuidv4(),
    view: ConfigurableView.FIELD_VIEW,
    layout: {
      x: 0,
      y: 0,
      w: 4,
      h: 18,
      minW: GRID_ITEM_MIN_WIDTH,
      isDraggable: true,
      isResizable: true,
    },
  },
  {
    id: uuidv4(),
    view: ConfigurableView.GRAPH_VIEW,
    layout: {
      x: 4,
      y: 0,
      w: 4,
      h: 18,
      minW: GRID_ITEM_MIN_WIDTH,
      isDraggable: true,
      isResizable: true,
    },
  },
  {
    id: uuidv4(),
    view: ConfigurableView.CONFIG_VIEW,
    layout: {
      x: 8,
      y: 0,
      w: 4,
      h: 14,
      minW: GRID_ITEM_MIN_WIDTH,
      isDraggable: true,
      isResizable: true,
    },
  },
  {
    id: uuidv4(),
    view: ConfigurableView.TELEMETRY_VIEW,
    layout: {
      x: 8,
      y: 11,
      w: 4,
      h: 4,
      minW: GRID_ITEM_MIN_WIDTH,
      isDraggable: true,
      isResizable: true,
    },
  },
];

export default function ConfigurableLayout() {
  const containerRef = useRef<HTMLDivElement>(null);
  const gridWrapperRef = useRef<HTMLDivElement>(null);

  const theme = useTheme();

  const [isLayoutLocked, setIsLayoutLocked] = useState(true);
  const [isInDeleteMode, setIsInDeleteMode] = useState(false);
  const [isShowingViewPicker, setIsShowingViewPicker] = useState(false);

  const [gridBgSize, setGridBgSize] = useState(40);

  const [
    gridItems,
    {
      initialize: initializeGrid,
      append: setGrid,
      undo: undoGrid,
      redo: redoGrid,
    },
  ] = useUndoHistory<GridItem[]>([]);

  const isFabIdle = useMouseIdleListener({
    bottom: '0',
    right: '0',
    width: '14em',
    height: '13em',
  });

  useEffect(() => {
    const containerResizerObserver = new ResizeObserver(
      (entries: ResizeObserverEntry[]) => {
        if (gridWrapperRef.current) {
          for (const entry of entries) {
            if (entry.target === gridWrapperRef.current) {
              const width =
                gridWrapperRef.current.clientWidth - 2 * GRID_DOT_PADDING;
              setGridBgSize(
                width / ((GRID_COL / 4) * Math.floor(width / 300) + 1) / 3,
              );
            }
          }
        }
      },
    );

    if (gridWrapperRef.current !== null)
      containerResizerObserver.observe(gridWrapperRef.current);

    return () => {
      containerResizerObserver.disconnect();
    };
  }, []);

  useEffect(() => {
    const initialLayoutStorageValue = window.localStorage.getItem(
      LOCAL_STORAGE_LAYOUT_KEY,
    );

    const newGridItems = (() => {
      if (initialLayoutStorageValue !== null) {
        return JSON.parse(initialLayoutStorageValue) as GridItem[];
      } else {
        // This assumes that containerRef isn't null on render
        // This works completely fine now as containerRef is set
        // Right now refs are guaranteed to be set before componentDidMount
        // https://stackoverflow.com/a/50019873/3360147
        // However, I don't know if this works with concurrent mode
        // Refs aren't very safe in concurrent mode
        // This project doesn't use concurrent mode since it's in beta
        // Check back here if concurrent mode is ever enabled
        // Solution then is to use something like useCallback similar to the useDelayedTooltip hook
        const height = containerRef.current?.clientHeight;

        if (height) {
          if (height > HEIGHT_BREAKPOINTS.TALL) {
            return DEFAULT_GRID_TALL;
          } else if (height > HEIGHT_BREAKPOINTS.MEDIUM) {
            return DEFAULT_GRID_MEDIUM;
          } else {
            return DEFAULT_GRID;
          }
        } else {
          return DEFAULT_GRID;
        }
      }
    })();

    newGridItems.forEach((e) => {
      e.layout.isResizable = false;
      e.layout.isDraggable = false;
    });

    initializeGrid(newGridItems);
  }, [initializeGrid]);

  useEffect(() => {
    const keyDownListener = (e: KeyboardEvent) => {
      if (!isLayoutLocked) {
        if (navigator.platform.indexOf('Mac') > -1) {
          if (e.metaKey && e.key === 'z') {
            if (e.shiftKey) {
              redoGrid();
            } else {
              undoGrid();
            }
          } else {
            if (e.ctrlKey && e.key === 'z') {
              undoGrid();
            } else if (e.ctrlKey && e.key === 'y') {
              redoGrid();
            }
          }
        }
      }
    };

    document.addEventListener('keydown', keyDownListener);

    return () => {
      document.removeEventListener('keydown', keyDownListener);
    };
  }, [isLayoutLocked, undoGrid, redoGrid]);

  useEffect(() => {
    window.localStorage.setItem(
      LOCAL_STORAGE_LAYOUT_KEY,
      JSON.stringify([...gridItems]),
    );
  }, [gridItems]);

  // Views that should only appear once in the layout
  const singletonViews = new Set([ConfigurableView.GAMEPAD_VIEW]);

  const existingViews = new Set(gridItems.map((e) => e.view));

  const addItem = (item: ConfigurableView) => {
    if (singletonViews.has(item) && existingViews.has(item)) return;
    const ITEM_WIDTH = 4;
    const ITEM_HEIGHT = 4;

    // find the bottom, right grid item and tentatively place the new item to its right with bottoms aligned
    let [newItemBotMin, newItemLeft] = gridItems
      .map((e) => [e.layout.y + e.layout.h, e.layout.x + e.layout.w])
      .reduce(maxArray, [0, 0]);

    // if this placement puts the new item off the screen, push it to the row below
    if (newItemLeft + ITEM_WIDTH > GRID_COL) {
      newItemLeft = 0;
      newItemBotMin += ITEM_HEIGHT;
    }

    // find the minimum top for the new item to avoid intersecting items above
    const newItemTopMin = gridItems
      .filter((e) =>
        intervalsIntersect(
          [newItemLeft, newItemLeft + ITEM_WIDTH],
          [e.layout.x, e.layout.x + e.layout.w],
        ),
      )
      .map((e) => e.layout.y + e.layout.h)
      .reduce((bottom, acc) => Math.max(bottom, acc), 0);

    // adjust the original new item bottom if necessary given the minimum top
    const newItemTop = Math.max(newItemBotMin - ITEM_HEIGHT, newItemTopMin);

    setGrid([
      ...gridItems,
      {
        id: uuidv4(),
        view: item,
        layout: {
          x: newItemLeft,
          y: newItemTop,
          w: ITEM_WIDTH,
          h: ITEM_HEIGHT,
          minW: GRID_ITEM_MIN_WIDTH,
          isDraggable: !isLayoutLocked,
          isResizable: !isLayoutLocked,
        },
      },
    ]);
  };

  const removeItem = (id: string) => {
    setGrid(gridItems.filter((e) => e.id !== id));
  };

  const clickFAB = () => {
    const toBeLocked = !isLayoutLocked;

    setIsLayoutLocked(toBeLocked);
    setGrid(
      gridItems.map((i) => {
        i.layout = {
          ...i.layout,
          isResizable: !toBeLocked,
          isDraggable: !toBeLocked,
        };
        return i;
      }),
    );

    if (toBeLocked) {
      setIsShowingViewPicker(false);
      setIsInDeleteMode(false);
    }
  };

  const onLayoutChange = (layout: Layout[]) => {
    const newGrid = gridItems.map((e) => {
      const newLayoutValue = layout.find((item) => item.i === e.id);
      if (newLayoutValue != null) {
        const newLayout = {
          x: newLayoutValue.x,
          y: newLayoutValue.y,
          w: newLayoutValue.w,
          h: newLayoutValue.h,
          minW: newLayoutValue.minW ?? GRID_ITEM_MIN_WIDTH,
          isDraggable: newLayoutValue.isDraggable ?? true,
          isResizable: newLayoutValue.isResizable ?? true,
        };

        e = { ...e, layout: newLayout };
      }

      return e;
    });

    setGrid(newGrid);
  };

  return (
    <Container
      ref={containerRef}
      isLayoutLocked={isLayoutLocked}
      bgGridSize={gridBgSize}
      isDarkMode={theme.isDarkMode}
    >
      {gridItems.length === 0 && (
        <div className="mx-6 mt-10 rounded-lg border border-slate-300 bg-white p-8 text-center dark:border-[#3b4447] dark:bg-[#1c2224]">
          <h3 className="text-xl font-medium">Your custom layout is empty</h3>
          <p className="mx-auto mt-3 max-w-lg text-slate-600 dark:text-slate-400">
            Unlock the layout with the floating button, then add a view to start
            building your dashboard.
            <br />
            Arrange panels to make it your own.
          </p>
        </div>
      )}
      <div ref={gridWrapperRef}>
        <ReactGridLayout
          className="layout"
          cols={GRID_COL}
          resizeHandles={['se']}
          draggableHandle=".grab-handle"
          compactType={null}
          rowHeight={
            isLayoutLocked ? GRID_ROW_HEIGHT + GRID_MARGIN : GRID_ROW_HEIGHT
          }
          layout={gridItems.map((item) => ({ i: item.id, ...item.layout }))}
          onLayoutChange={onLayoutChange}
          margin={isLayoutLocked ? [0, 0] : [GRID_MARGIN, GRID_MARGIN]}
        >
          {gridItems.map((item) => (
            <div
              className={`h-full transition-shadow ${
                isLayoutLocked ? 'p-2' : 'p-1'
              }`}
              key={item.id}
            >
              {cloneElement(VIEW_MAP[item.view], {
                id: item.id,
                isDraggable: item.layout.isDraggable,
                isUnlocked: !isLayoutLocked,
              })}
              <div
                className={`flex-center absolute top-0 left-0 h-full w-full rounded bg-amber-300/30 backdrop-blur-[1px] transition ${
                  isInDeleteMode
                    ? 'pointer-events opacity-100'
                    : 'pointer-events-none opacity-0'
                }`}
              >
                <button
                  className="rounded-md border border-amber-600 bg-amber-50 p-3 text-amber-700 focus:outline-none focus:ring-2 focus:ring-amber-500/40 dark:border-amber-700 dark:bg-[#29231b] dark:text-amber-300"
                  onClick={() => {
                    removeItem(item.id);
                  }}
                  disabled={!isInDeleteMode}
                >
                  <DeleteXIcon className="h-16 w-16" />
                </button>
              </div>
            </div>
          ))}
        </ReactGridLayout>
      </div>
      <RadialFab
        width="4em"
        height="4em"
        bottom="1.5em"
        right="1.5em"
        isOpen={!isLayoutLocked}
        isShowing={!(isFabIdle && isLayoutLocked)}
        onClick={clickFAB}
        icon={
          !isLayoutLocked ? (
            <LockIcon className="h-8 w-8" />
          ) : (
            <CreateIcon className="h-7 w-7" />
          )
        }
        className={
          isLayoutLocked
            ? 'border-primary-800 bg-primary-700 text-white hover:bg-primary-600 focus:ring-2 focus:ring-primary-500'
            : 'border-slate-500 bg-[#333b3e] hover:bg-[#41494c] focus:ring-2 focus:ring-slate-400'
        }
      >
        <RadialFabChild
          className="h-12 w-12 border border-primary-800 bg-primary-700 text-white hover:bg-primary-600 focus:ring-2 focus:ring-primary-500"
          toolTipText="Add Item"
          onClick={() => setIsShowingViewPicker(!isShowingViewPicker)}
        >
          <AddIcon className="h-6 w-6 text-white" />
        </RadialFabChild>
        <RadialFabChild
          className={`h-12 w-12 border focus:ring-2 ${
            isInDeleteMode
              ? 'border-amber-500 bg-amber-700 focus:ring-amber-400'
              : 'border-amber-700 bg-amber-600 focus:ring-amber-400'
          }`}
          toolTipText="Delete Item"
          onClick={() => setIsInDeleteMode(!isInDeleteMode)}
        >
          {isInDeleteMode ? (
            <RemoveCircleOutlineIcon className="h-5 w-5 text-white" />
          ) : (
            <RemoveCircleIcon className="h-5 w-5 text-white" />
          )}
        </RadialFabChild>
        <RadialFabChild
          className="h-12 w-12 border border-slate-600 bg-[#333b3e] text-slate-100 hover:bg-[#41494c] focus:ring-2 focus:ring-slate-400"
          toolTipText="Clear Layout"
          onClick={() => setGrid([])}
        >
          <DeleteSweepIcon className="h-5 w-5 text-white" />
        </RadialFabChild>
      </RadialFab>
      <ViewPicker
        isOpen={isShowingViewPicker}
        bottom="7.5em"
        right="1.5em"
        onClick={addItem}
        disabledViews={
          new Set([...singletonViews].filter((v) => existingViews.has(v)))
        }
      />
    </Container>
  );
}
