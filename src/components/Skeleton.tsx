interface SkeletonProps {
  count: number
  className: string
}

export function Skeleton({ count, className }: SkeletonProps) {
  return Array.from({ length: count }, (_, index) => (
    <div
      key={index}
      className={`rounded-xl bg-line motion-safe:animate-pulse ${className}`}
    />
  ))
}
