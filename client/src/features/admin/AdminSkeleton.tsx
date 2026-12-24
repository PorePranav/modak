import { cardClass } from '../../styles/classes';
import Skeleton, { SkeletonGroup } from '../../ui/Skeleton';

type AdminSkeletonProps = {
  rows?: number;
};

export default function AdminSkeleton({ rows = 5 }: AdminSkeletonProps) {
  return (
    <SkeletonGroup className="space-y-3">
      {Array.from({ length: rows }, (_, i) => (
        <div key={i} className={`${cardClass} space-y-3 p-5`}>
          <Skeleton className="h-5 w-2/5" />
          <Skeleton className="h-5 w-3/5" />
        </div>
      ))}
    </SkeletonGroup>
  );
}
