import { useState } from 'react';
import type { ScatterPoint } from '../../types';
import { computeRegression, formatIdNumber } from '../../utils/stats';

interface ScatterPlotChartProps {
  points: ScatterPoint[];
  xLabel: string;
  yLabel: string;
  xUnit?: string;
  yUnit?: string;
  showTrendLine?: boolean;
  isTimeSeries?: boolean;
  height?: number;
}

export function ScatterPlotChart({
  points,
  xLabel,
  yLabel,
  xUnit = '',
  yUnit = '',
  showTrendLine = true,
  isTimeSeries = false,
  height = 300,
}: ScatterPlotChartProps) {
  const [hovered, setHovered] = useState<ScatterPoint | null>(null);

  const width = 620;
  const padLeft = 58;
  const padRight = 28;
  const padTop = 26;
  const padBottom = 52;
  const plotW = width - padLeft - padRight;
  const plotH = height - padTop - padBottom;

  const xs = points.map((p) => p.x);
  const ys = points.map((p) => p.y);
  const rawXMin = Math.min(...xs);
  const rawXMax = Math.max(...xs);
  const rawYMin = Math.min(...ys);
  const rawYMax = Math.max(...ys);

  const xPad = Math.max(0.5, (rawXMax - rawXMin) * 0.1);
  const yPad = Math.max(1, (rawYMax - rawYMin) * 0.14);
  const xMin = Math.floor(rawXMin - xPad);
  const xMax = Math.ceil(rawXMax + xPad);
  const yMin = Math.floor(rawYMin - yPad);
  const yMax = Math.ceil(rawYMax + yPad);

  const scaleX = (x: number) => padLeft + ((x - xMin) / Math.max(1, xMax - xMin)) * plotW;
  const scaleY = (y: number) => padTop + plotH - ((y - yMin) / Math.max(1, yMax - yMin)) * plotH;

  const reg = computeRegression(points);

  const xTicks = Array.from({ length: 5 }, (_, i) => xMin + ((xMax - xMin) * i) / 4);
  const yTicks = Array.from({ length: 5 }, (_, i) => yMin + ((yMax - yMin) * i) / 4);

  const sortedByX = [...points].sort((a, b) => a.x - b.x);
  const polylinePts = sortedByX.map((p) => `${scaleX(p.x)},${scaleY(p.y)}`).join(' ');

  const trendY1 = reg.slope * xMin + reg.intercept;
  const trendY2 = reg.slope * xMax + reg.intercept;

  return (
    <div className="relative">
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="w-full h-auto select-none"
        role="img"
        aria-label={`Diagram pencar ${xLabel} terhadap ${yLabel}`}
      >
        <defs>
          <clipPath id="scatter-clip">
            <rect x={padLeft} y={padTop} width={plotW} height={plotH} />
          </clipPath>
        </defs>

        {/* Grid */}
        {xTicks.map((t, idx) => {
          const x = scaleX(t);
          return (
            <g key={`x-${idx}`}>
              <line
                x1={x}
                y1={padTop}
                x2={x}
                y2={padTop + plotH}
                stroke="#E2E8F0"
                strokeDasharray="3 4"
              />
              <text
                x={x}
                y={padTop + plotH + 20}
                textAnchor="middle"
                className="fill-slate-600 text-[12px] font-mono tabular-nums"
              >
                {formatIdNumber(t, 1)}
              </text>
            </g>
          );
        })}

        {yTicks.map((t, idx) => {
          const y = scaleY(t);
          return (
            <g key={`y-${idx}`}>
              <line
                x1={padLeft}
                y1={y}
                x2={padLeft + plotW}
                y2={y}
                stroke="#E2E8F0"
                strokeDasharray="3 4"
              />
              <text
                x={padLeft - 10}
                y={y + 4}
                textAnchor="end"
                className="fill-slate-600 text-[12px] font-mono tabular-nums"
              >
                {formatIdNumber(t, 1)}
              </text>
            </g>
          );
        })}

        {/* Axes */}
        <line x1={padLeft} y1={padTop} x2={padLeft} y2={padTop + plotH} stroke="#94A3B8" strokeWidth={1.6} />
        <line
          x1={padLeft}
          y1={padTop + plotH}
          x2={padLeft + plotW}
          y2={padTop + plotH}
          stroke="#94A3B8"
          strokeWidth={1.6}
        />

        {/* Time-series subtle path */}
        {isTimeSeries && (
          <polyline
            points={polylinePts}
            fill="none"
            stroke="#0F766E"
            strokeWidth={2}
            strokeOpacity={0.55}
            clipPath="url(#scatter-clip)"
          />
        )}

        {/* Trend line */}
        {showTrendLine && (
          <line
            x1={scaleX(xMin)}
            y1={scaleY(trendY1)}
            x2={scaleX(xMax)}
            y2={scaleY(trendY2)}
            stroke="#CA8A04"
            strokeWidth={2.6}
            strokeDasharray="7 5"
            clipPath="url(#scatter-clip)"
          />
        )}

        {/* Points */}
        {points.map((p, idx) => {
          const cx = scaleX(p.x);
          const cy = scaleY(p.y);
          const isHovered = hovered === p;
          return (
            <g
              key={idx}
              onMouseEnter={() => setHovered(p)}
              onMouseLeave={() => setHovered(null)}
              className="cursor-pointer"
            >
              <circle
                cx={cx}
                cy={cy}
                r={isHovered ? 9 : 6.5}
                fill={isHovered ? '#CA8A04' : '#1D4ED8'}
                stroke="#FFFFFF"
                strokeWidth={2}
              />
            </g>
          );
        })}

        {/* Axis Titles */}
        <text
          x={padLeft + plotW / 2}
          y={height - 10}
          textAnchor="middle"
          className="fill-slate-700 text-[12px] font-medium"
        >
          {xLabel}
        </text>
        <text
          x={18}
          y={padTop + plotH / 2}
          textAnchor="middle"
          transform={`rotate(-90 18 ${padTop + plotH / 2})`}
          className="fill-slate-700 text-[12px] font-medium"
        >
          {yLabel}
        </text>
      </svg>

      {hovered && (
        <div className="mt-2 flex flex-wrap items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 px-4 py-2 text-sm text-slate-800">
          <span className="font-semibold">{hovered.label ?? 'Titik Data'}</span>
          <span aria-hidden="true" className="text-slate-300">
            ·
          </span>
          <span className="font-mono tabular-nums">
            x = {formatIdNumber(hovered.x, 1)} {xUnit}
          </span>
          <span aria-hidden="true" className="text-slate-300">
            ·
          </span>
          <span className="font-mono tabular-nums">
            y = {formatIdNumber(hovered.y, 1)} {yUnit}
          </span>
        </div>
      )}
    </div>
  );
}
