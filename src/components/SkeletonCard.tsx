export default function SkeletonCard() {
  return (
    <div className="space-y-2 animate-pulse">
      <div className="aspect-[2/3] rounded-lg bg-secondary" />
      <div className="h-3 w-3/4 rounded bg-secondary" />
      <div className="h-3 w-1/2 rounded bg-secondary" />
    </div>
  );
}
