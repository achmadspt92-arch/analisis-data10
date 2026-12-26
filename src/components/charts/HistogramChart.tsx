import { buildHistogramBins, formatIdNumber } from '../../utils/stats';

interface HistogramChartProps {
  values: number[];
  domainMin: number;
  domainMax: number;
  binWidth: number;
  yMin?: number;
  unit?: string;
  height?: number;
  highlightRange?: [number, number] | null;
  onHoverBin?: (range: [number, number] | null) => void;
  barColor?: string;
  showTruncatedWarning?: boolean;
}

export function HistogramChart({
  values,
  domainMin,
  domainMax,
  binWidth,
  yMin = 0,
  unit = '',
  height = 220,
  highlightRange = null,
  onHoverBin,
  barColor = '#0284C7',
  showTruncatedWarning = false,
}: HistogramChartProps) {
  const width = 520;
  const padLeft = 44;
  const padRight = 24;
  const padTop = 26;
  const padBottom = 44;
  const plotW = width - padLeft - padRight;
  const plotH = height - padTop - padBottom;

  const actualMin = values.length > 0 ? Math.min(domainMin, ...values) : domainMin;
  const actualMax = values.length > 0 ? Math.max(domainMax, ...values) : domainMax;
  const bins = buildHistogramBins(values, binWidth, actualMin, actualMax);

  const maxCount = Math.max(1, ...bins.map((b) => b.count));
  const yMax = Math.max(yMin + 2, Math.ceil(maxCount * 1.15));
  const ySpan = Math.max(1, yMax - yMin);

  const scaleY = (count: number) => {
    const clamped = Math.max(yMin, count);
    return padTop + plotH - ((clamped - yMin) / ySpan) * plotH;
  };

  const baseY = padTop + plotH;
  const barSlotW = bins.length > 0 ? plotW / bins.length : plotW;

  // Build clean Y ticks
  const yTickCount = 4;
  const yStep = Math.max(1, Math.ceil(ySpan / yTickCount));
  const yTicks: number[] = [];
  for (let yt = yMin; yt <= yMax; yt += yStep) {
    yTicks.push(yt);
  }
  if (yTicks[yTicks.length - 1] < yMax) {
    yTicks.push(yMax);
  }

  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      className="w-full h-auto select-none"
      role="img"
      aria-label={`Histogram frekuensi dengan lebar kelas ${binWidth} dan batas bawah sumbu Y ${yMin}`}
    >
      {/* Y Gridlines */}
      {yTicks.map((yt) => {
        const y = scaleY(yt);
        return (
          <g key={yt}>
            <line
              x1={padLeft}
              y1={y}
              x2={width - padRight}
              y2={y}
              stroke="#E2E8F0"
              strokeWidth={1}
              strokeDasharray={yt === yMin ? undefined : '3 4'}
            />
            <text
              x={padLeft - 8}
              y={y + 4}
              textAnchor="end"
              className={`text-[12px] font-mono tabular-nums ${
                yt === yMin && yMin > 0 ? 'fill-red-600 font-semibold' : 'fill-slate-600'
              }`}
            >
              {yt}
            </text>
          </g>
        );
      })}

      {/* Truncated axis zigzag indicator */}
      {yMin > 0 && (
        <g>
          <path
            d={`M ${padLeft - 6} ${baseY - 4} L ${padLeft + 6} ${baseY - 10} L ${padLeft - 6} ${baseY - 16} L ${padLeft + 6} ${baseY - 22}`}
            fill="none"
            stroke="#DC2626"
            strokeWidth={2}
          />
          {showTruncatedWarning && (
            <text
              x={padLeft + 12}
              y={padTop - 8}
              className="fill-red-700 text-[11px] font-semibold"
            >
              Sumbu Y terpotong (mulai dari {yMin}, bukan 0)
            </text>
          )}
        </g>
      )}

      {/* Bars */}
      {bins.map((bin, idx) => {
        const x = padLeft + idx * barSlotW + 1.5;
        const w = Math.max(2, barSlotW - 3);
        const topY = scaleY(bin.count);
        const barH = Math.max(0, baseY - topY);
        const isHighlighted =
          highlightRange &&
          !(bin.end < highlightRange[0] || bin.start > highlightRange[1]);

        return (
          <g
            key={bin.label}
            onMouseEnter={() => onHoverBin?.([bin.start, bin.end])}
            onMouseLeave={() => onHoverBin?.(null)}
            className="cursor-pointer"
          >
            {bin.count > yMin && (
              <rect
                x={x}
                y={topY}
                width={w}
                height={barH}
                rx={3}
                fill={isHighlighted ? '#CA8A04' : barColor}
                fillOpacity={isHighlighted ? 0.95 : 0.88}
                className="transition-opacity duration-150"
              >
                <title>
                  Kelas {bin.label} {unit}: {bin.count} data
                </title>
              </rect>
            )}

            {/* Count label above bar */}
            {bin.count > 0 && bin.count > yMin && barH >= 16 && (
              <text
                x={x + w / 2}
                y={topY + 15}
                textAnchor="middle"
                className="fill-white text-[11px] font-mono font-semibold tabular-nums"
              >
                {bin.count}
              </text>
            )}

            {/* Count label if bar is short or clipped by truncated axis */}
            {bin.count > 0 && (bin.count <= yMin || barH < 16) && (
              <text
                x={x + w / 2}
                y={baseY - Math.max(barH, 0) - 6}
                textAnchor="middle"
                className={`text-[11px] font-mono font-semibold tabular-nums ${
                  bin.count <= yMin ? 'fill-red-600' : 'fill-slate-700'
                }`}
              >
                {bin.count}
              </text>
            )}

            {/* X-axis boundary labels */}
            {(idx === 0 || bins.length <= 8 || idx % 2 === 0) && (
              <text
                x={x + 1}
                y={baseY + 18}
                textAnchor="middle"
                className="fill-slate-600 text-[11px] font-mono tabular-nums"
              >
                {formatIdNumber(bin.start, 0)}
              </text>
            )}
          </g>
        );
      })}

      {/* Last upper boundary tick */}
      {bins.length > 0 && (
        <text
          x={width - padRight}
          y={baseY + 18}
          textAnchor="middle"
          className="fill-slate-600 text-[11px] font-mono tabular-nums"
        >
          {formatIdNumber(bins[bins.length - 1].end, 0)}
        </text>
      )}

      {/* Axes */}
      <line x1={padLeft} y1={padTop} x2={padLeft} y2={baseY} stroke="#94A3B8" strokeWidth={1.5} />
      <line x1={padLeft} y1={baseY} x2={width - padRight} y2={baseY} stroke="#94A3B8" strokeWidth={1.5} />

      {/* Axis labels */}
      <text
        x={padLeft - 32}
        y={padTop + plotH / 2}
        textAnchor="middle"
        transform={`rotate(-90 ${padLeft - 32} ${padTop + plotH / 2})`}
        className="fill-slate-500 text-[11px]"
      >
        Frekuensi
      </text>
      <text
        x={width - padRight}
        y={height - 6}
        textAnchor="end"
        className="fill-slate-500 text-[11px]"
      >
        Lebar kelas: {binWidth} {unit}
      </text>
    </svg>
  );
}
