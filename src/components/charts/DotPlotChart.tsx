import { computeStats, formatIdNumber } from '../../utils/stats';

interface DotPlotChartProps {
  values: number[];
  domainMin: number;
  domainMax: number;
  unit?: string;
  height?: number;
  highlightRange?: [number, number] | null;
  onHoverValue?: (val: number | null) => void;
  showOutlierHighlight?: boolean;
  accentColor?: string;
  tickStep?: number;
}

export function DotPlotChart({
  values,
  domainMin,
  domainMax,
  unit = '',
  height = 220,
  highlightRange = null,
  onHoverValue,
  showOutlierHighlight = true,
  accentColor = '#0F766E',
  tickStep,
}: DotPlotChartProps) {
  const width = 520;
  const padLeft = 36;
  const padRight = 28;
  const padTop = 26;
  const padBottom = 42;
  const plotW = width - padLeft - padRight;
  const plotH = height - padTop - padBottom;

  const stats = computeStats(values);
  const safeMin = Math.min(domainMin, stats.n > 0 ? stats.min : domainMin);
  const safeMax = Math.max(domainMax, stats.n > 0 ? stats.max : domainMax);
  const span = Math.max(1, safeMax - safeMin);

  const scaleX = (val: number) => padLeft + ((val - safeMin) / span) * plotW;

  // Group identical (rounded) values to stack dots vertically
  const counts = new Map<number, number>();
  const plotted = values.map((v, idx) => {
    const key = Math.round(v * 10) / 10;
    const stackIndex = counts.get(key) ?? 0;
    counts.set(key, stackIndex + 1);
    const isOutlier =
      showOutlierHighlight && (v < stats.lowerFence || v > stats.upperFence);
    return { v, key, stackIndex, idx, isOutlier };
  });

  const maxStack = Math.max(1, ...Array.from(counts.values()));
  const dotRadius = maxStack > 5 ? 6.5 : 8;
  const rowGap = Math.min(dotRadius * 2.35, (plotH - 12) / Math.max(1, maxStack));

  const step = tickStep ?? (span <= 20 ? 2 : span <= 50 ? 5 : 10);
  const ticks: number[] = [];
  for (let t = Math.ceil(safeMin / step) * step; t <= safeMax; t += step) {
    ticks.push(t);
  }

  const baseY = padTop + plotH;

  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      className="w-full h-auto select-none"
      role="img"
      aria-label={`Dot plot distribusi data dalam satuan ${unit}`}
    >
      {/* Subtle highlighted bin range synced with histogram */}
      {highlightRange && (
        <rect
          x={scaleX(Math.max(safeMin, highlightRange[0]))}
          y={padTop}
          width={Math.max(
            0,
            scaleX(Math.min(safeMax, highlightRange[1])) -
              scaleX(Math.max(safeMin, highlightRange[0]))
          )}
          height={plotH}
          fill="#FEF08A"
          fillOpacity={0.55}
          rx={6}
        />
      )}

      {/* Horizontal baseline */}
      <line x1={padLeft} y1={baseY} x2={width - padRight} y2={baseY} stroke="#CBD5E1" strokeWidth={1.5} />

      {/* Ticks & faint vertical guides */}
      {ticks.map((t) => {
        const x = scaleX(t);
        return (
          <g key={t}>
            <line
              x1={x}
              y1={padTop}
              x2={x}
              y2={baseY}
              stroke="#E2E8F0"
              strokeDasharray="3 4"
              strokeWidth={1}
            />
            <line x1={x} y1={baseY} x2={x} y2={baseY + 6} stroke="#94A3B8" strokeWidth={1.5} />
            <text
              x={x}
              y={baseY + 22}
              textAnchor="middle"
              className="fill-slate-600 text-[12px] font-mono tabular-nums"
            >
              {t}
            </text>
          </g>
        );
      })}

      {/* Median guide line */}
      {stats.n > 0 && (
        <g>
          <line
            x1={scaleX(stats.q2)}
            y1={padTop - 4}
            x2={scaleX(stats.q2)}
            y2={baseY}
            stroke="#1D4ED8"
            strokeWidth={1.5}
            strokeDasharray="4 3"
          />
          <text
            x={scaleX(stats.q2)}
            y={padTop - 10}
            textAnchor="middle"
            className="fill-blue-700 text-[11px] font-mono font-semibold"
          >
            Q2 = {formatIdNumber(stats.q2)}
          </text>
        </g>
      )}

      {/* Dots */}
      {plotted.map((p) => {
        const cx = scaleX(p.v);
        const cy = baseY - dotRadius - 3 - p.stackIndex * rowGap;
        const inHighlight =
          highlightRange && p.v >= highlightRange[0] && p.v <= highlightRange[1];
        const fill = p.isOutlier ? '#DC2626' : inHighlight ? '#CA8A04' : accentColor;

        return (
          <g
            key={`${p.idx}-${p.v}`}
            onMouseEnter={() => onHoverValue?.(p.v)}
            onMouseLeave={() => onHoverValue?.(null)}
            className="cursor-pointer transition-transform duration-150"
          >
            <circle
              cx={cx}
              cy={cy}
              r={inHighlight ? dotRadius + 1.5 : dotRadius}
              fill={fill}
              fillOpacity={0.92}
              stroke="#FFFFFF"
              strokeWidth={1.8}
            >
              <title>
                Nilai: {formatIdNumber(p.v)} {unit}
                {p.isOutlier ? ' (Pencilan)' : ''}
              </title>
            </circle>
          </g>
        );
      })}

      {/* Unit label */}
      {unit && (
        <text
          x={width - padRight}
          y={height - 4}
          textAnchor="end"
          className="fill-slate-500 text-[11px]"
        >
          Satuan: {unit}
        </text>
      )}
    </svg>
  );
}
