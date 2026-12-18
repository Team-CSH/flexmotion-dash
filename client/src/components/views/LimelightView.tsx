import { useState } from 'react';
import { useSelector } from 'react-redux';
import { RootState } from '@/store/reducers';
import BaseView, {
  BaseViewHeading,
  BaseViewBody,
  BaseViewIcons,
  BaseViewIconButton,
} from './BaseView';
import { ReactComponent as RefreshIcon } from '@/assets/icons/refresh.svg';

function getLimelightHost(): string {
  return import.meta.env['VITE_REACT_APP_HOST'] || window.location.hostname;
}

type LimelightViewProps = {
  isDraggable?: boolean;
  isUnlocked?: boolean;
};

export default function LimelightView({
  isDraggable,
  isUnlocked,
}: LimelightViewProps) {
  const isConnected = useSelector(
    (state: RootState) => state.socket.isConnected,
  );
  const [portalKey, setPortalKey] = useState(0);

  const host = getLimelightHost();
  const portalUrl = `http://${host}:5801`;

  return (
    <BaseView isUnlocked={isUnlocked}>
      <div className="flex">
        <BaseViewHeading isDraggable={isDraggable}>Limelight</BaseViewHeading>
        <BaseViewIcons>
          <BaseViewIconButton
            title="Refresh Limelight portal"
            onClick={() => setPortalKey((key) => key + 1)}
          >
            <RefreshIcon className="h-6 w-6" />
          </BaseViewIconButton>
        </BaseViewIcons>
      </div>
      <BaseViewBody className="!p-0">
        {!isConnected ? (
          <p className="py-4 text-center text-gray-500">
            Not connected to robot
          </p>
        ) : (
          <div className="h-full min-h-0">
            <iframe
              key={portalKey}
              title="Limelight portal"
              src={portalUrl}
              allow="autoplay; fullscreen"
              className="block h-full min-h-0 w-full border-0"
            />
          </div>
        )}
      </BaseViewBody>
    </BaseView>
  );
}
