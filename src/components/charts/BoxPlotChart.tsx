import { computeStats, formatIdNumber } from '../../utils/stats';

interface BoxPlotChartProps {
  values: number[];
  domainMin: number;
  domainMax: number;
  unit?: string;
  height?: number;
  tickStep?: number;
}

export function BoxPlotChart({
  values,
  domainMin,
  domainMax,
  unit = '',
  height = 175,
  tickStep,
}: BoxPlotChartProps) {
  const width = 520;
  const padLeft = 36;
  const padRight = 28;
  const plotW = width - padLeft - padRight;
  const centerY = 76;
  const boxH = 44;
  const axisY = height - 38;

  const stats = computeStats(values);
  const safeMin = Math.min(domainMin, stats.n > 0 ? stats.min : domainMin);
  const safeMax = Math.max(domainMax, stats.n > 0 ? stats.max : domainMax);
  const span = Math.max(1, safeMax - safeMin);
  const scaleX = (v: number) => padLeft + ((v - safeMin) / span) * plotW;

  const step = tickStep ?? (span <= 20 ? 2 : span <= 50 ? 5 : 10);
  const ticks: number[] = [];
  for (let t = Math.ceil(safeMin / step) * step; t <= safeMax; t += step) {
    ticks.push(t);
  }

  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      className="w-full h-auto select-none"
      role="img"
      aria-label={`Box plot menunjukkan Q1 ${formatIdNumber(stats.q1)}, median Q2 ${formatIdNumber(stats.q2)}, Q3 ${formatIdNumber(stats.q3)}, IQR ${formatIdNumber(stats.iqr)}`}
    >
      {/* Ticks */}
      <line x1={padLeft} y1={axisY} x2={width - padRight} y2={axisY} stroke="#CBD5E1" strokeWidth={1.5} />
      {ticks.map((t) => {
        const x = scaleX(t);
        return (
          <g key={t}>
            <line
              x1={x}
              y1={20}
              x2={x}
              y2={axisY}
              stroke="#E2E8F0"
              strokeDasharray="3 4"
              strokeWidth={1}
            />
            <line x1={x} y1={axisY} x2={x} y2={axisY + 6} stroke="#94A3B8" strokeWidth={1.5} />
            <text
              x={x}
              y={axisY + 21}
              textAnchor="middle"
              className="fill-slate-600 text-[12px] font-mono tabular-nums"
            >
              {t}
            </text>
          </g>
        );
      })}

      {stats.n > 0 && (
        <g>
          {/* Fence indicator guides */}
          {stats.lowerFence >= safeMin && (
            <line
              x1={scaleX(stats.lowerFence)}
              y1={centerY - 30}
              x2={scaleX(stats.lowerFence)}
              y2={centerY + 30}
              stroke="#FDBA74"
              strokeWidth={1.5}
              strokeDasharray="3 3"
            />
          )}
          {stats.upperFence <= safeMax && (
            <line
              x1={scaleX(stats.upperFence)}
              y1={centerY - 30}
              x2={scaleX(stats.upperFence)}
              y2={centerY + 30}
              stroke="#FDBA74"
              strokeWidth={1.5}
              strokeDasharray="3 3"
            />
          )}

          {/* Whisker line */}
          <line
            x1={scaleX(stats.whiskerMin)}
            y1={centerY}
            x2={scaleX(stats.whiskerMax)}
            y2={centerY}
            stroke="#0F172A"
            strokeWidth={2}
          />
          <line
            x1={scaleX(stats.whiskerMin)}
            y1={centerY - 14}
            x2={scaleX(stats.whiskerMin)}
            y2={centerY + 14}
            stroke="#0F172A"
            strokeWidth={2}
          />
          <line
            x1={scaleX(stats.whiskerMax)}
            y1={centerY - 14}
            x2={scaleX(stats.whiskerMax)}
            y2={centerY + 14}
            stroke="#0F172A"
            strokeWidth={2}
          />

          {/* IQR Box */}
          <rect
            x={scaleX(stats.q1)}
            y={centerY - boxH / 2}
            width={Math.max(4, scaleX(stats.q3) - scaleX(stats.q1))}
            height={boxH}
            fill="#CCFBF1"
            stroke="#0F766E"
            strokeWidth={2.2}
            rx={4}
          />

          {/* Median line (Q2) */}
          <line
            x1={scaleX(stats.q2)}
            y1={centerY - boxH / 2}
            x2={scaleX(stats.q2)}
            y2={centerY + boxH / 2}
            stroke="#1D4ED8"
            strokeWidth={3}
          />

          {/* Top IQR brace label */}
          <line
            x1={scaleX(stats.q1)}
            y1={centerY - boxH / 2 - 12}
            x2={scaleX(stats.q3)}
            y2={centerY - boxH / 2 - 12}
            stroke="#C2410C"
            strokeWidth={1.8}
          />
          <text
            x={(scaleX(stats.q1) + scaleX(stats.q3)) / 2}
            y={centerY - boxH / 2 - 19}
            textAnchor="middle"
            className="fill-orange-700 text-[11px] font-mono font-semibold tabular-nums"
          >
            IQR = {formatIdNumber(stats.iqr)}
          </text>

          {/* Q1 / Q2 / Q3 bottom labels */}
          <text
            x={scaleX(stats.q1) - 4}
            y={centerY + boxH / 2 + 18}
            textAnchor="end"
            className="fill-teal-800 text-[11px] font-mono font-semibold tabular-nums"
          >
            Q1: {formatIdNumber(stats.q1)}
          </text>
          <text
            x={scaleX(stats.q2)}
            y={centerY + boxH / 2 + 32}
            textAnchor="middle"
            className="fill-blue-700 text-[11px] font-mono font-semibold tabular-nums"
          >
            Q2: {formatIdNumber(stats.q2)}
          </text>
          <text
            x={scaleX(stats.q3) + 4}
            y={centerY + boxH / 2 + 18}
            textAnchor="start"
            className="fill-teal-800 text-[11px] font-mono font-semibold tabular-nums"
          >
            Q3: {formatIdNumber(stats.q3)}
          </text>

          {/* Outlier circles */}
          {stats.outliers.map((out, idx) => (
            <g key={`${out}-${idx}`}>
              <circle
                cx={scaleX(out)}
                cy={centerY}
                r={7}
                fill="#DC2626"
                stroke="#FFFFFF"
                strokeWidth={2}
              >
                <title>
                  Pencilan: {formatIdNumber(out)} {unit}
                </title>
              </circle>
              <text
                x={scaleX(out)}
                y={centerY - 14}
                textAnchor="middle"
                className="fill-red-700 text-[10px] font-mono font-semibold tabular-nums"
              >
                {formatIdNumber(out)}
              </text>
            </g>
          ))}
        </g>
      )}

      {unit && (
        <text x={width - padRight} y={height - 4} textAnchor="end" className="fill-slate-500 text-[11px]">
          Satuan: {unit}
        </text>
      )}
    </svg>
  );
}
