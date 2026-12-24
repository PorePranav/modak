import { cardClass } from '../../styles/classes';
import Skeleton, { SkeletonGroup } from '../../ui/Skeleton';

const ROWS = 2;

export default function CartSkeleton() {
  return (
    <SkeletonGroup className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[1fr_22rem]">
      <div className={`${cardClass} divide-y divide-border px-5`}>
        {Array.from({ length: ROWS }, (_, i) => (
          <div key={i} className="flex gap-4 py-5">
            <Skeleton className="h-16 w-16 shrink-0 rounded-2xl sm:h-24 sm:w-24" />
            <div className="min-w-0 flex-1">
              <div className="flex h-11 justify-between gap-3">
                <div className="flex-1 space-y-2">
                  <Skeleton className="h-5 w-1/2" />
                  <Skeleton className="h-4 w-2/3" />
                </div>
                <Skeleton className="h-5 w-14" />
              </div>
              <Skeleton className="mt-3 h-11 w-34 rounded-2xl" />
            </div>
          </div>
        ))}
      </div>
      <div className={`${cardClass} p-5 sm:p-6`}>
        <Skeleton className="h-6" />
        <Skeleton className="mt-3 h-5" />
        <Skeleton className="mt-4 h-10" />
        <Skeleton className="mt-5 h-12 rounded-2xl" />
      </div>
    </SkeletonGroup>
  );
}
