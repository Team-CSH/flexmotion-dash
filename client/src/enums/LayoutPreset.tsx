import { Values } from '@/typeHelpers';

import TileGrid from '@/components/Layout/TileGrid';
import Tile from '@/components/Layout/Tile';
import ConfigurableLayout from '@/components/ConfigurableLayout/ConfigurableLayout';

import OpModeView from '@/components/views/OpModeView';
import GraphView from '@/components/views/GraphView/GraphView';
import ConfigView from '@/components/views/ConfigView/ConfigView';
import HardwareConfigView from '@/components/views/HardwareConfigView/HardwareConfigView';
import TelemetryView from '@/components/views/TelemetryView';
import FieldView from '@/components/views/FieldView/FieldView';
import HardwareView from '@/components/views/HardwareView';
import FlexMotionPathView from '@/components/views/FlexMotionPathView';
import CameraView from '@/components/views/CameraView';
import LimelightView from '@/components/views/LimelightView';

const LayoutPreset = {
  DEFAULT: 'DEFAULT',
  FIELD: 'FIELD',
  GRAPH: 'GRAPH',
  HARDWARE: 'HARDWARE',
  ORIGINAL: 'ORIGINAL',
  CAMERA: 'CAMERA',
  CONFIGURABLE: 'CONFIGURABLE',
  VISUALIZER: 'VISUALIZER',
} as const;

type Layout = {
  name: string;
  content: JSX.Element;
};

const LAYOUT_DETAILS: { [key in Values<typeof LayoutPreset>]: Layout } = {
  [LayoutPreset.DEFAULT]: {
    name: 'Default',
    content: (
      <TileGrid gridTemplate="minmax(0, 1fr) / minmax(0, 1fr) minmax(0, 1fr) minmax(0, 1fr)">
        <Tile row={1} col={1} className="p-0">
          <div
            className="grid h-full min-h-0"
            style={{
              gridTemplateRows: 'minmax(130px, 0.35fr) minmax(180px, 0.65fr)',
            }}
          >
            <Tile row={1} col={1}>
              <OpModeView />
            </Tile>
            <Tile row={2} col={1}>
              <FieldView />
            </Tile>
          </div>
        </Tile>
        <Tile row={1} col={2}>
          <GraphView />
        </Tile>
        <Tile row={1} col={3} className="p-0">
          <div
            className="grid h-full min-h-0"
            style={{
              gridTemplateRows: 'minmax(0, 0.6fr) minmax(180px, 0.4fr)',
            }}
          >
            <Tile row={1} col={1}>
              <ConfigView />
            </Tile>
            <Tile row={2} col={1}>
              <TelemetryView />
            </Tile>
          </div>
        </Tile>
      </TileGrid>
    ),
  },
  [LayoutPreset.FIELD]: {
    name: 'Field',
    content: (
      <TileGrid gridTemplate="64% 36% / 34% 36% 30%">
        <Tile row={1} col="1 / span 2">
          <GraphView />
        </Tile>
        <Tile row={1} col={3}>
          <ConfigView />
        </Tile>
        <Tile row={2} col={1}>
          <OpModeView />
        </Tile>
        <Tile row={2} col={2}>
          <FieldView />
        </Tile>
        <Tile row={2} col={3}>
          <TelemetryView />
        </Tile>
      </TileGrid>
    ),
  },
  [LayoutPreset.GRAPH]: {
    name: 'Graph',
    content: (
      <TileGrid gridTemplate="100% / 50% 50%">
        <Tile row={1} col={1}>
          <GraphView />
        </Tile>
        <Tile row={1} col={2}>
          <GraphView />
        </Tile>
      </TileGrid>
    ),
  },
  [LayoutPreset.HARDWARE]: {
    name: 'Hardware',
    content: (
      <TileGrid gridTemplate="110px 1fr / 65% 35%">
        <Tile row="1 / span 2" col={1}>
          <HardwareConfigView />
        </Tile>
        <Tile row={1} col={2}>
          <OpModeView />
        </Tile>
        <Tile row={2} col={2}>
          <HardwareView />
        </Tile>
      </TileGrid>
    ),
  },
  [LayoutPreset.ORIGINAL]: {
    name: 'Original',
    content: (
      <TileGrid gridTemplate="60% 40% / 65% 35%">
        <Tile row="1 / span 2" col={1}>
          <GraphView />
        </Tile>
        <Tile row={1} col={2}>
          <ConfigView />
        </Tile>
        <Tile row={2} col={2}>
          <TelemetryView />
        </Tile>
      </TileGrid>
    ),
  },
  [LayoutPreset.CAMERA]: {
    name: 'Camera',
    content: (
      <TileGrid gridTemplate="minmax(0, 1fr) / minmax(0, 1fr) minmax(0, 2fr)">
        <Tile row={1} col={1} className="p-0">
          <div
            className="grid h-full min-h-0"
            style={{
              gridTemplateRows:
                'minmax(180px, 20%) minmax(180px, 22%) minmax(420px, 58%)',
            }}
          >
            <Tile row={1} col={1}>
              <OpModeView />
            </Tile>
            <Tile row={2} col={1}>
              <TelemetryView />
            </Tile>
            <Tile row={3} col={1}>
              <FieldView />
            </Tile>
          </div>
        </Tile>
        <Tile row={1} col={2} className="p-0">
          <div className="grid h-full min-h-0 grid-rows-2">
            <Tile row={1} col={1}>
              <CameraView />
            </Tile>
            <Tile row={2} col={1}>
              <LimelightView />
            </Tile>
          </div>
        </Tile>
      </TileGrid>
    ),
  },
  [LayoutPreset.CONFIGURABLE]: {
    name: 'Custom',
    content: <ConfigurableLayout />,
  },
  [LayoutPreset.VISUALIZER]: {
    name: 'Visualizer',
    content: (
      <TileGrid gridTemplate="minmax(0, 1fr) / minmax(0, 1fr)">
        <Tile row={1} col={1} className="p-0">
          <FlexMotionPathView />
        </Tile>
      </TileGrid>
    ),
  },
};

export default Object.freeze({
  ...LayoutPreset,

  getName: (preset: Values<typeof LayoutPreset>) => LAYOUT_DETAILS[preset].name,

  getContent: (preset: Values<typeof LayoutPreset>) =>
    LAYOUT_DETAILS[preset]?.content ??
    LAYOUT_DETAILS[LayoutPreset.DEFAULT].content,
});

export type LayoutPresetType = Values<typeof LayoutPreset>;
