import { cardClass } from '../../styles/classes';
import Skeleton, { SkeletonGroup } from '../../ui/Skeleton';

const CARDS = 4;

export default function OrderListSkeleton() {
  return (
    <SkeletonGroup className="space-y-4">
      {Array.from({ length: CARDS }, (_, i) => (
        <div key={i} className={`${cardClass} p-5`}>
          <div className="flex h-7 items-center justify-between gap-2">
            <Skeleton className="h-5 w-36" />
            <Skeleton className="h-6 w-24 rounded-full" />
          </div>
          <Skeleton className="mt-3 h-5 w-3/5" />
          <div className="mt-3 flex h-6 items-center justify-between gap-3">
            <Skeleton className="h-4 w-40" />
            <Skeleton className="h-5 w-16" />
          </div>
        </div>
      ))}
    </SkeletonGroup>
  );
}
