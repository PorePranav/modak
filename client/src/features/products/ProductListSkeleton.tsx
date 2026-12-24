import { cardClass } from '../../styles/classes';
import Skeleton, { SkeletonGroup } from '../../ui/Skeleton';

const CARDS = 3;

export default function ProductListSkeleton() {
  return (
    <SkeletonGroup className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
      {Array.from({ length: CARDS }, (_, i) => (
        <div key={i} className={`${cardClass} overflow-hidden`}>
          <Skeleton className="aspect-square rounded-none" />
          <div className="p-5">
            <div className="flex h-13 items-start justify-between gap-3">
              <div className="flex-1 space-y-2 py-1">
                <Skeleton className="h-5 w-1/2" />
                <Skeleton className="h-4 w-1/3" />
              </div>
              <Skeleton className="h-6 w-16" />
            </div>
            <Skeleton className="mt-5 h-12 rounded-2xl" />
          </div>
        </div>
      ))}
    </SkeletonGroup>
  );
}
