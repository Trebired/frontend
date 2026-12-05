import { classNames } from "#ndsvdqv80epr";
import { frontendClassName, frontendDataAttrs, frontendElementClass } from "#5vbaqj4pirp3";

type SparklineProps = {
  className?: string;
  label?: string;
  values: number[];
};

const HEIGHT = 100;
const PADDING = 6;

function sparklinePoints(values: number[]): Array<[number, number]> {
  const max = Math.max(0, ...values);
  return values.map((value, index) => {
      const ratio = max > 0 ? Math.max(0, value) / max : 0;
      return [index, HEIGHT - PADDING - ratio * (HEIGHT - PADDING * 2)];
  });
}

function sparklinePath(points: Array<[number, number]>): string {
  return points.map(([x, y], index) => `${index ? "L" : "M"}${x} ${y.toFixed(2)}`).join(" ");
}

function sparkline(props: SparklineProps) {
  const values = (Array.isArray(props.values) ? props.values : []).map((value) => Number(value) || 0);
  const series = values.length > 1 ? values : [values[0] ?? 0, values[0] ?? 0];
  const points = sparklinePoints(series);
  const line = sparklinePath(points);
  const width = series.length - 1;
  const area = `${line} L${width} ${HEIGHT} L0 ${HEIGHT} Z`;
  const label = String(props.label || "");
  return (
    <span
    aria-label={label || undefined}
    className={classNames(frontendClassName("sparkline"), props.className)}
    role="img"
    {...frontendDataAttrs({ tooltip: label || undefined })}
    >
    <svg aria-hidden="true" focusable="false" preserveAspectRatio="none" viewBox={`0 0 ${width} ${HEIGHT}`}>
    <path className={frontendElementClass("sparkline", "area")} d={area} />
    <path className={frontendElementClass("sparkline", "line")} d={line} vectorEffect="non-scaling-stroke" />
    </svg>
    </span>
  );
}

export default sparkline;
export type { SparklineProps };
