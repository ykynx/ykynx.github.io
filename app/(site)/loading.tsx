export default function SiteLoading() {
  return (
    <div className="flex min-h-[70svh] items-center justify-center pt-24" role="status" aria-live="polite">
      <div className="flex items-center gap-3 font-mono text-[0.62rem] uppercase tracking-[0.2em] text-muted">
        <span className="h-2 w-2 animate-pulse rounded-full bg-ember" />
        Loading
      </div>
    </div>
  );
}
