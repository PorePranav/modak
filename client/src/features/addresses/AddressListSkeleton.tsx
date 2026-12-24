import { cardClass } from '../../styles/classes';
import Skeleton, { SkeletonGroup } from '../../ui/Skeleton';

const CARDS = 2;

export default function AddressListSkeleton() {
  return (
    <SkeletonGroup className="grid gap-4 sm:grid-cols-2">
      {Array.from({ length: CARDS }, (_, i) => (
        <div key={i} className={`${cardClass} p-5`}>
          <Skeleton className="h-5 w-1/2" />
          <Skeleton className="mt-3 h-5" />
          <Skeleton className="mt-2 h-4 w-3/4" />
          <Skeleton className="mt-6 h-5 w-28" />
        </div>
      ))}
    </SkeletonGroup>
  );
}
