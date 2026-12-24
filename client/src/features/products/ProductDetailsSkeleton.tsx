import Skeleton, { SkeletonGroup } from '../../ui/Skeleton';

export default function ProductDetailsSkeleton() {
  return (
    <SkeletonGroup className="grid items-start gap-8 md:grid-cols-2">
      <Skeleton className="aspect-square rounded-3xl" />
      <div>
        <Skeleton className="h-9 w-2/3 sm:h-10" />
        <Skeleton className="mt-4 h-5" />
        <Skeleton className="mt-2 h-5 w-4/5" />
        <Skeleton className="mt-8 h-4 w-12" />
        <div className="mt-3 grid grid-cols-2 gap-3">
          <Skeleton className="h-20 rounded-2xl" />
          <Skeleton className="h-20 rounded-2xl" />
        </div>
        <Skeleton className="mt-6 h-4 w-20" />
        <Skeleton className="mt-3 h-11 w-34 rounded-2xl" />
        <Skeleton className="mt-8 h-12 rounded-2xl" />
      </div>
    </SkeletonGroup>
  );
}
