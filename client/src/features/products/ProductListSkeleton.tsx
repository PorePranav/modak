import { cardClass } from '../../styles/classes';
import Skeleton, { SkeletonGroup } from '../../ui/Skeleton';
import { productGridClass } from './productUi';

const CARDS = 8;

export default function ProductListSkeleton() {
  return (
    <SkeletonGroup className="grid items-start gap-6 lg:grid-cols-[13rem_minmax(0,1fr)]">
      <Skeleton className="h-22 lg:h-120 lg:rounded-3xl" />
      <div>
        <Skeleton className="mb-3 h-7 w-28" />
        <div className={productGridClass}>
          {Array.from({ length: CARDS }, (_, i) => (
            <div key={i} className={`${cardClass} mb-4 overflow-hidden`}>
              <Skeleton className="aspect-square rounded-none" />
              <div className="p-3">
                <Skeleton className="h-5 w-3/4" />
                <Skeleton className="mt-2 h-4 w-1/2" />
                <Skeleton className="mt-2 h-4 w-1/3" />
                <Skeleton className="mt-2 h-6 w-2/3" />
                <Skeleton className="mt-3 h-9 rounded-2xl" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </SkeletonGroup>
  );
}
