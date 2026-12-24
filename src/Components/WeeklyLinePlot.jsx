import { useMemo } from "react";
import { getDateKey } from "../utils/dateUtils.js";

const shiftDate = (dateKey, amount) => {
  const date = new Date(`${dateKey}T12:00:00`);
  date.setDate(date.getDate() + amount);
  return getDateKey(date);
};

const WeeklyLinePlot = ({ todayKey, endKey = todayKey, values, label }) => {
  const plot = useMemo(() => {
    const width = 360;
    const height = 144;
    const left = 31;
    const right = 9;
    const top = 10;
    const bottom = 24;
    const plotWidth = width - left - right;
    const plotHeight = height - top - bottom;
    const dates = Array.from({ length: 7 }, (_, index) => shiftDate(endKey, index - 6));
    const maxCount = Math.max(1, ...dates.filter((date) => Number.isInteger(values[date])).map((date) => values[date]));
    const points = dates.map((date, index) => ({
      date,
      count: values[date],
      x: left + index * plotWidth / (dates.length - 1),
      y: Number.isInteger(values[date]) ? top + (maxCount - values[date]) * plotHeight / maxCount : null,
    }));
    const segments = [];
    let segment = [];
    for (const point of points) {
      if (!Number.isInteger(point.count)) {
        if (segment.length) segments.push(segment);
        segment = [];
      } else segment.push(point);
    }
    if (segment.length) segments.push(segment);
    const ticks = [...new Set([0, Math.ceil(maxCount / 2), maxCount])]
      .map((value) => ({ value, y: top + (maxCount - value) * plotHeight / maxCount }));
    const recorded = points.filter((point) => Number.isInteger(point.count));
    const peak = recorded.length ? recorded.reduce((best, point) => point.count > best.count ? point : best) : null;
    return { width, height, left, right, points, segments, ticks, peak, plotBottom: top + plotHeight };
  }, [endKey, values]);

  const dateLabel = (date) => new Date(`${date}T12:00:00`).toLocaleDateString(undefined, { weekday: "short", month: "short", day: "numeric" });

  return (
    <svg
      className="date-line-plot"
      viewBox={`0 0 ${plot.width} ${plot.height}`}
      role="img"
      aria-label={`${label}: ${plot.points.map(({ date, count }) => `${dateLabel(date)} ${Number.isInteger(count) ? count : "no entry"}`).join(", ")}`}
    >
      {plot.ticks.map(({ value, y }) => (
        <g key={value}>
          <line x1={plot.left} x2={plot.width - plot.right} y1={y} y2={y} className="plot-gridline" />
          <text x={plot.left - 7} y={y + 3} textAnchor="end" className="plot-y-label">{value}</text>
        </g>
      ))}
      <defs>
        <linearGradient id="distraction-area-fill" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0%" stopColor="#e5a43f" stopOpacity=".30" />
          <stop offset="100%" stopColor="#e5a43f" stopOpacity=".015" />
        </linearGradient>
      </defs>
      {label === "Distraction count" && plot.segments.map((segment, index) => segment.length > 1 && (
        <polygon key={`area-${index}`} points={`${segment[0].x},${plot.plotBottom} ${segment.map(({ x, y }) => `${x},${y}`).join(" ")} ${segment[segment.length - 1].x},${plot.plotBottom}`} fill="url(#distraction-area-fill)" />
      ))}
      {label === "Distraction count" && plot.peak && (
        <g className="plot-peak-guide">
          <line x1={plot.peak.x} x2={plot.peak.x} y1={plot.peak.y} y2={plot.plotBottom} />
        </g>
      )}
      {plot.segments.map((segment, index) => (
        <polyline key={index} points={segment.map(({ x, y }) => `${x},${y}`).join(" ")} className="plot-line" vectorEffect="non-scaling-stroke" />
      ))}
      {plot.points.map(({ date, count, x, y }) => Number.isInteger(count) && (
        <g key={date}>
          <circle cx={x} cy={y} r={date === todayKey ? 3.5 : 2.8} className={date === todayKey ? "plot-point today" : "plot-point"}>
            <title>{`${dateLabel(date)}: ${count}`}</title>
          </circle>
        </g>
      ))}
      {plot.points.map(({ date, x }) => (
        <text key={date} x={x} y={plot.height - 5} textAnchor="middle" className={date === todayKey ? "plot-x-label today" : "plot-x-label"}>
          {new Date(date + "T12:00:00").toLocaleDateString(undefined, { weekday: "short" }).slice(0, 2)}
        </text>
      ))}
    </svg>
  );
};

export default WeeklyLinePlot;
