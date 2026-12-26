import { cardClass } from '../../styles/classes';
import Skeleton, { SkeletonGroup } from '../../ui/Skeleton';

type OrderSkeletonProps = {
  hasBanner?: boolean;
};

export default function OrderSkeleton({
  hasBanner = false,
}: OrderSkeletonProps) {
  return (
    <SkeletonGroup>
      {hasBanner ? (
        <Skeleton className="mb-6 h-48 rounded-3xl" />
      ) : (
        <>
          <div className="mb-6 mt-3 space-y-2">
            <Skeleton className="h-9 w-64 max-w-full sm:h-10" />
            <Skeleton className="h-5 w-52" />
          </div>
          <Skeleton className="mb-4 h-28 rounded-3xl" />
        </>
      )}
      <div className="grid items-start gap-4 md:grid-cols-[3fr_2fr]">
        {[8, 5].map((lines) => (
          <div key={lines} className={`${cardClass} space-y-3 p-5 sm:p-6`}>
            <Skeleton className="h-6 w-1/2" />
            {Array.from({ length: lines }, (_, i) => (
              <Skeleton key={i} className="h-5" />
            ))}
          </div>
        ))}
      </div>
    </SkeletonGroup>
  );
}
