import { formatTime } from '../../utils/dates';
import { useStore } from './useStore';

export default function StoreHours() {
  const { store } = useStore();

  if (!store) return null;

  return (
    <>
      Open {formatTime(store.opensAt)} to {formatTime(store.closesAt)}
      {store.isClosedOnSundays && ', Monday to Saturday'}.
    </>
  );
}
