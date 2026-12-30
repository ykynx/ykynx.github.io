import { AlertTriangle, Inbox, LoaderCircle, RefreshCw } from "lucide-react";

export function LoadingState({ label = "Loading data" }: { label?: string }) {
  return (
    <div className="flex min-h-[16rem] flex-col items-center justify-center gap-3 text-center">
      <LoaderCircle className="h-5 w-5 animate-spin text-ember" />
      <p className="font-mono text-[0.58rem] uppercase tracking-[0.18em] text-dim">{label}</p>
    </div>
  );
}

export function ErrorState({
  message,
  onRetry,
  title = "Could not load this data",
}: {
  message: string;
  onRetry?: () => void;
  title?: string;
}) {
  return (
    <div className="flex min-h-[16rem] flex-col items-center justify-center px-6 py-10 text-center">
      <span className="flex h-11 w-11 items-center justify-center rounded-xl border border-danger/25 bg-danger/10 text-danger">
        <AlertTriangle className="h-5 w-5" />
      </span>
      <h3 className="mt-4 text-[0.95rem] font-semibold text-paper">{title}</h3>
      <p className="mt-2 max-w-lg text-[0.78rem] leading-relaxed text-muted">{message}</p>
      {onRetry && (
        <button type="button" onClick={onRetry} className="btn btn-outline mt-5 !min-h-9 !px-4 !text-[0.62rem]">
          <RefreshCw className="h-3.5 w-3.5" />
          Try again
        </button>
      )}
    </div>
  );
}

export function EmptyState({
  title,
  description,
  action,
  icon,
}: {
  title: string;
  description?: string;
  action?: React.ReactNode;
  icon?: React.ReactNode;
}) {
  return (
    <div className="flex min-h-[14rem] flex-col items-center justify-center px-6 py-10 text-center">
      <span className="flex h-11 w-11 items-center justify-center rounded-xl border border-white/[0.08] bg-white/[0.03] text-dim">
        {icon ?? <Inbox className="h-5 w-5" />}
      </span>
      <h3 className="mt-4 text-[0.9rem] font-medium text-paper/90">{title}</h3>
      {description && <p className="mt-2 max-w-sm text-[0.75rem] leading-relaxed text-dim">{description}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}
