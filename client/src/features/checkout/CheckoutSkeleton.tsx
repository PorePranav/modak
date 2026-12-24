import { cardClass } from '../../styles/classes';
import Skeleton, { SkeletonGroup } from '../../ui/Skeleton';

const sectionClass = `${cardClass} p-5 sm:p-6`;

export default function CheckoutSkeleton() {
  return (
    <SkeletonGroup className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[1fr_22rem]">
      <div className="space-y-4">
        <div className={sectionClass}>
          <Skeleton className="h-6 w-44" />
          <div className="mt-5 grid gap-3 sm:grid-cols-2">
            <Skeleton className="h-20 rounded-2xl" />
            <Skeleton className="h-20 rounded-2xl" />
          </div>
        </div>
        <div className={sectionClass}>
          <Skeleton className="h-6 w-40" />
          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <Skeleton className="h-19 rounded-2xl" />
            <Skeleton className="h-19 rounded-2xl" />
          </div>
          <Skeleton className="mt-4 h-12" />
          <Skeleton className="mt-2 h-6 w-52" />
        </div>
        <div className={sectionClass}>
          <Skeleton className="h-6 w-32" />
          <Skeleton className="mt-5 h-5" />
          <Skeleton className="mt-4 h-89.5 max-w-90 rounded-3xl" />
          <Skeleton className="mt-4 h-6 w-40" />
        </div>
      </div>
      <div className={sectionClass}>
        <Skeleton className="h-6 w-28" />
        <Skeleton className="mt-5 h-5" />
        <Skeleton className="mt-8 h-5" />
        <Skeleton className="mt-2 h-5" />
        <Skeleton className="mt-2 h-6" />
        <Skeleton className="mt-3 h-4 w-40" />
        <Skeleton className="mt-5 h-10" />
        <Skeleton className="mt-3 h-12 rounded-2xl" />
      </div>
    </SkeletonGroup>
  );
}
