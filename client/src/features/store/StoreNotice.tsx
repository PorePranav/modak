import { useStore } from './useStore';

type StoreNoticeProps = {
  className?: string;
};

export default function StoreNotice({ className = '' }: StoreNoticeProps) {
  const { store } = useStore();

  if (!store?.isPaused) return null;

  return (
    <div
      role="status"
      className={`rounded-2xl border border-warning bg-warning/15 px-4 py-3 ${className}`}
    >
      <p className="font-extrabold">Orders are paused</p>
      <p className="mt-1 wrap-break-word">{store.pauseMessage}</p>
    </div>
  );
}
