import { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';

import BaseView, {
  BaseViewHeading,
  BaseViewBody,
  BaseViewProps,
  BaseViewHeadingProps,
} from './BaseView';
import { RootState } from '@/store/reducers';

type TelemetryViewProps = BaseViewProps & BaseViewHeadingProps;

const TelemetryView = ({
  isDraggable = false,
  isUnlocked = false,
}: TelemetryViewProps) => {
  const [log, setLog] = useState<string[]>([]);
  const [data, setData] = useState<{ [key: string]: string }>({});

  const packets = useSelector((state: RootState) => state.telemetry);
  const isConnected = useSelector(
    (state: RootState) => state.socket.isConnected,
  );
  useEffect(() => {
    if (packets.length === 0) {
      setLog([]);
      setData({});
      return;
    }

    setLog((prevLog) =>
      packets.reduce(
        (acc, { log: newLog }) => (newLog.length === 0 ? acc : newLog),
        prevLog,
      ),
    );

    setData((prevData) =>
      packets.reduce(
        (acc, { data: newData }) =>
          Object.keys(newData).reduce(
            (acc, k) => ({ ...acc, [k]: newData[k] }),
            acc,
          ),
        prevData,
      ),
    );
  }, [packets]);

  const telemetryLines = Object.keys(data).map((key) => (
    <span
      key={key}
      dangerouslySetInnerHTML={{ __html: `${key}: ${data[key]}<br />` }}
    />
  ));

  const telemetryLog = log.map((line, i) => (
    <span key={i} dangerouslySetInnerHTML={{ __html: `${line}<br />` }} />
  ));
  const hasTelemetry =
    Object.keys(data).length > 0 || log.some((line) => line.length > 0);

  return (
    <BaseView isUnlocked={isUnlocked}>
      <BaseViewHeading isDraggable={isDraggable}>Telemetry</BaseViewHeading>
      <BaseViewBody
        className={hasTelemetry ? '' : 'flex items-center justify-center py-3'}
      >
        {hasTelemetry ? (
          <>
            <p>{telemetryLines}</p>
            <p>{telemetryLog}</p>
          </>
        ) : (
          <div
            aria-live="polite"
            className="w-full rounded-md border border-primary-300/25 bg-primary-800/20 px-4 py-3 text-center"
          >
            <p className="text-sm font-medium text-slate-200">
              {isConnected ? 'Waiting for telemetry' : 'Robot is offline'}
            </p>
            <p className="mt-1 text-xs text-slate-400">
              {isConnected
                ? 'Start an Op Mode to see live robot data.'
                : 'Telemetry will appear when the dashboard reconnects.'}
            </p>
          </div>
        )}
      </BaseViewBody>
    </BaseView>
  );
};

export default TelemetryView;
