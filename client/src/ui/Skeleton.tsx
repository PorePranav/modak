import type { ReactNode } from 'react';

type SkeletonProps = {
  className?: string;
};

export default function Skeleton({ className = '' }: SkeletonProps) {
  return (
    <div
      className={`rounded-xl bg-border/60 motion-safe:animate-pulse ${className}`}
    />
  );
}

type SkeletonGroupProps = {
  children: ReactNode;
  className?: string;
};

export function SkeletonGroup({ children, className }: SkeletonGroupProps) {
  return (
    <div role="status">
      <span className="sr-only">Loading...</span>
      <div aria-hidden="true" className={className}>
        {children}
      </div>
    </div>
  );
}
