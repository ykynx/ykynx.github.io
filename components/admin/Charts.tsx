"use client";

import { useMemo, useRef, useState } from "react";
import { cn, formatNumber } from "@/lib/utils";

interface TrafficPoint {
  date: string;
  pageviews: number;
  visitors: number;
  sessions?: number;
}

function shortDate(day: string): string {
  const date = new Date(`${day}T00:00:00Z`);
  if (Number.isNaN(date.getTime())) return day;
  return new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", timeZone: "UTC" }).format(date);
}

function linePath(values: number[], max: number, width = 800, height = 220): string {
  if (values.length === 0) return "";
  const step = values.length > 1 ? width / (values.length - 1) : 0;
  return values
    .map((value, index) => {
      const x = values.length > 1 ? index * step : width / 2;
      const y = height - (Math.max(0, value) / max) * (height - 16) - 6;
      return `${index === 0 ? "M" : "L"}${x.toFixed(2)},${y.toFixed(2)}`;
    })
    .join(" ");
}

function areaPath(values: number[], max: number, width = 800, height = 220): string {
  if (values.length === 0) return "";
  const line = linePath(values, max, width, height);
  const step = values.length > 1 ? width / (values.length - 1) : 0;
  const lastX = values.length > 1 ? (values.length - 1) * step : width / 2;
  const firstX = values.length > 1 ? 0 : width / 2;
  return `${line} L${lastX.toFixed(2)},${height} L${firstX.toFixed(2)},${height} Z`;
}

export function TrafficChart({ data, className }: { data: TrafficPoint[]; className?: string }) {
  const [active, setActive] = useState<number | null>(null);
  const wrapRef = useRef<HTMLDivElement>(null);

  const max = useMemo(() => {
    const highest = Math.max(
      0,
      ...data.map((point) => Math.max(point.pageviews, point.visitors)),
    );
    return highest <= 0 ? 1 : highest * 1.12;
  }, [data]);

  const hasTraffic = data.some((point) => point.pageviews > 0 || point.visitors > 0);
  const pageviews = data.map((point) => point.pageviews);
  const visitors = data.map((point) => point.visitors);
  const step = data.length > 1 ? 800 / (data.length - 1) : 0;
  const activeX = active !== null ? (data.length > 1 ? active * step : 400) : null;
  const activePoint = active !== null ? data[active] : null;
  const labelIndexes = data.length <= 1 ? [0] : [0, Math.floor((data.length - 1) / 2), data.length - 1];

  function handlePointer(event: React.PointerEvent<HTMLDivElement>) {
    const rect = wrapRef.current?.getBoundingClientRect();
    if (!rect || data.length === 0) return;
    const ratio = Math.min(1, Math.max(0, (event.clientX - rect.left) / rect.width));
    setActive(Math.round(ratio * (data.length - 1)));
  }

  function handleKey(event: React.KeyboardEvent<HTMLDivElement>) {
    if (data.length === 0) return;
    if (event.key === "ArrowRight") {
      event.preventDefault();
      setActive((current) => Math.min(data.length - 1, (current ?? data.length - 1) + 1));
    } else if (event.key === "ArrowLeft") {
      event.preventDefault();
      setActive((current) => Math.max(0, (current ?? data.length) - 1));
    } else if (event.key === "Escape") {
      setActive(null);
    }
  }

  const totalPageviews = pageviews.reduce((sum, value) => sum + value, 0);
  const totalVisitorsMax = Math.max(0, ...visitors);

  return (
    <div className={cn("w-full", className)}>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-4 font-mono text-[0.55rem] uppercase tracking-[0.14em] text-dim">
          <span className="inline-flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-ember" />
            Page views
          </span>
          <span className="inline-flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-ion" />
            Visitors
          </span>
        </div>
        {activePoint && (
          <div className="flex items-center gap-3 rounded-lg border border-white/10 bg-[#07090c]/95 px-3 py-1.5 font-mono text-[0.55rem] uppercase tracking-[0.1em] text-muted">
            <span className="text-paper">{shortDate(activePoint.date)}</span>
            <span className="text-ember">{formatNumber(activePoint.pageviews)} views</span>
            <span className="text-ion">{formatNumber(activePoint.visitors)} visitors</span>
          </div>
        )}
      </div>

      {!hasTraffic ? (
        <div className="flex h-[13rem] flex-col items-center justify-center rounded-lg border border-dashed border-white/[0.08] bg-white/[0.015] text-center">
          <p className="text-[0.8rem] text-paper/70">No traffic recorded in this range</p>
          <p className="mt-1 max-w-xs text-[0.68rem] leading-relaxed text-dim">
            Real page views appear here once visitors browse the public site.
          </p>
        </div>
      ) : (
        <>
          <div
            ref={wrapRef}
            role="img"
            tabIndex={0}
            aria-label={`Traffic chart: ${formatNumber(totalPageviews)} page views. Use left and right arrow keys to inspect individual days.`}
            onPointerMove={handlePointer}
            onPointerLeave={() => setActive(null)}
            onKeyDown={handleKey}
            onBlur={() => setActive(null)}
            className="relative h-[13rem] w-full cursor-crosshair overflow-hidden rounded-lg border border-white/[0.06] bg-[linear-gradient(180deg,rgba(255,255,255,0.02),transparent)] outline-none focus-visible:ring-2 focus-visible:ring-ember/60"
          >
            <svg
              viewBox="0 0 800 220"
              preserveAspectRatio="none"
              className="absolute inset-0 h-full w-full"
              aria-hidden="true"
            >
              <defs>
                <linearGradient id="traffic-area" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#ff5c35" stopOpacity="0.32" />
                  <stop offset="100%" stopColor="#ff5c35" stopOpacity="0" />
                </linearGradient>
              </defs>
              {[0, 55, 110, 165, 220].map((y) => (
                <line
                  key={y}
                  x1="0"
                  x2="800"
                  y1={y}
                  y2={y}
                  stroke="rgba(241,237,228,0.07)"
                  strokeWidth="1"
                  vectorEffect="non-scaling-stroke"
                />
              ))}
              <path d={areaPath(pageviews, max)} fill="url(#traffic-area)" />
              <path
                d={linePath(pageviews, max)}
                fill="none"
                stroke="#ff5c35"
                strokeWidth="2.2"
                strokeLinejoin="round"
                strokeLinecap="round"
                vectorEffect="non-scaling-stroke"
              />
              <path
                d={linePath(visitors, max)}
                fill="none"
                stroke="#bcebff"
                strokeWidth="1.6"
                strokeLinejoin="round"
                strokeLinecap="round"
                vectorEffect="non-scaling-stroke"
                opacity="0.9"
              />
              {activeX !== null && data.length > 0 && (
                <line
                  x1={activeX}
                  x2={activeX}
                  y1="0"
                  y2="220"
                  stroke="rgba(241,237,228,0.28)"
                  strokeWidth="1"
                  strokeDasharray="4 4"
                  vectorEffect="non-scaling-stroke"
                />
              )}
            </svg>

            {activePoint && activeX !== null && (
              <>
                <span
                  className="pointer-events-none absolute z-10 h-2.5 w-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-[#0b0e12] bg-ember"
                  style={{
                    left: `${(activeX / 800) * 100}%`,
                    top: `${((220 - (activePoint.pageviews / max) * 204 - 6) / 220) * 100}%`,
                  }}
                />
                <span
                  className="pointer-events-none absolute z-10 h-2.5 w-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-[#0b0e12] bg-ion"
                  style={{
                    left: `${(activeX / 800) * 100}%`,
                    top: `${((220 - (activePoint.visitors / max) * 204 - 6) / 220) * 100}%`,
                  }}
                />
              </>
            )}
          </div>

          <div className="mt-2 flex justify-between font-mono text-[0.52rem] uppercase tracking-[0.12em] text-dim">
            {labelIndexes.map((index, position) => (
              <span key={`${index}-${position}`}>{shortDate(data[index]?.date || "")}</span>
            ))}
          </div>
          <p className="mt-2 text-right font-mono text-[0.52rem] uppercase tracking-[0.12em] text-dim">
            Peak {formatNumber(totalVisitorsMax)} visitors / day
          </p>
        </>
      )}
    </div>
  );
}

export function Sparkline({
  values,
  tone = "ember",
  className,
}: {
  values: number[];
  tone?: "ember" | "ion" | "success" | "muted";
  className?: string;
}) {
  const color = {
    ember: "#ff5c35",
    ion: "#bcebff",
    success: "#8de4b0",
    muted: "#686e75",
  }[tone];
  const max = Math.max(1, ...values);
  const path = linePath(values, max, 240, 64);
  return (
    <svg viewBox="0 0 240 64" preserveAspectRatio="none" className={cn("h-12 w-full", className)} aria-hidden="true">
      <path
        d={path}
        fill="none"
        stroke={color}
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  );
}

export function UptimeBars({
  data,
  className,
}: {
  data: { date: string; up: number; degraded: number; down: number; total: number }[];
  className?: string;
}) {
  const max = Math.max(1, ...data.map((point) => point.total));
  const hasSamples = data.some((point) => point.total > 0);
  if (!hasSamples) {
    return (
      <div className={cn("flex h-36 items-center justify-center rounded-lg border border-dashed border-white/[0.08] text-[0.72rem] text-dim", className)}>
        No uptime checks recorded yet
      </div>
    );
  }
  return (
    <div className={cn("w-full", className)}>
      <div className="flex h-36 items-end gap-[3px]" role="img" aria-label="Daily uptime checks">
        {data.map((point) => {
          const height = point.total > 0 ? Math.max(8, (point.total / max) * 100) : 2;
          const upPct = point.total > 0 ? (point.up / point.total) * 100 : 0;
          const degradedPct = point.total > 0 ? (point.degraded / point.total) * 100 : 0;
          const downPct = point.total > 0 ? (point.down / point.total) * 100 : 0;
          return (
            <div
              key={point.date}
              title={`${point.date}: ${point.up} up, ${point.degraded} degraded, ${point.down} down`}
              className="group relative flex min-w-[3px] flex-1 flex-col justify-end overflow-hidden rounded-sm bg-white/[0.035]"
              style={{ height: `${height}%` }}
            >
              {point.total === 0 ? (
                <span className="block h-full w-full bg-white/[0.06]" />
              ) : (
                <>
                  {downPct > 0 && <span className="block w-full bg-danger" style={{ height: `${downPct}%` }} />}
                  {degradedPct > 0 && <span className="block w-full bg-amber" style={{ height: `${degradedPct}%` }} />}
                  {upPct > 0 && <span className="block w-full bg-success/80" style={{ height: `${upPct}%` }} />}
                </>
              )}
            </div>
          );
        })}
      </div>
      <div className="mt-2 flex justify-between font-mono text-[0.52rem] uppercase tracking-[0.12em] text-dim">
        <span>{shortDate(data[0]?.date || "")}</span>
        <span>{shortDate(data[Math.floor(data.length / 2)]?.date || "")}</span>
        <span>{shortDate(data[data.length - 1]?.date || "")}</span>
      </div>
    </div>
  );
}
