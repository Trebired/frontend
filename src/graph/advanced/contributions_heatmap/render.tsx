import { createLocalTranslator } from "#4fte8m1x62rd";
import { Container } from "#4fte8m1x62rd";
import { Text, primitivePaddingClass } from "#hzrmwbvgt2ax";
import type { HeatmapCell, HeatmapLabel, HeatmapModel, HeatmapSlot } from "./model.js";
import type { contributions_graph_props } from "./types.js";
import { frontendClassName, frontendDataAttrs, frontendElementClass } from "#5vbaqj4pirp3";

function monthLabel(label: HeatmapLabel) {
  return (
    <span
    key={`month-${label.column}`}
    className={frontendElementClass("contrib-heatmap", "month")}
    style={{ gridColumn: `${label.column + 1} / span ${Math.max(1, label.span)}` }}
    >
    {label.label}
    </span>
  );
}

function weekdayLabel(label: HeatmapLabel) {
  return (
    <span key={`weekday-${label.row}`} className={frontendElementClass("contrib-heatmap", "weekday")}>
    {label.label}
    </span>
  );
}

function dayCell(cell: HeatmapCell) {
  return (
    <span
    key={cell.date}
    aria-label={cell.label}
    className={frontendElementClass("contrib-heatmap", "day")}
    role="img"
    style={{ gridColumn: cell.column + 1, gridRow: cell.row + 1 }}
    {...frontendDataAttrs({
          date: cell.date,
          level: cell.level,
          "month-left": cell.monthLeft ? "" : undefined,
          "month-top": cell.monthTop ? "" : undefined,
          tooltip: cell.label,
    })}
    />
  );
}

function placeholderCell(slot: HeatmapSlot) {
  return (
    <span
    key={`slot-${slot.column}-${slot.row}`}
    aria-hidden="true"
    className={frontendElementClass("contrib-heatmap", "day")}
    style={{ gridColumn: slot.column + 1, gridRow: slot.row + 1 }}
    {...frontendDataAttrs({ outside: "" })}
    />
  );
}

function heatmapCard(model: HeatmapModel, container?: string) {
  const columns = { gridTemplateColumns: `repeat(${model.columnCount}, minmax(0, 1fr))` };
  return (
    <Container className={frontendElementClass("contrib-heatmap", "card")} name={container}>
    <div className={frontendClassName("contrib-heatmap")}>
    <div className={frontendElementClass("contrib-heatmap", "months")} style={columns}>{model.months.map(monthLabel)}</div>
    <div className={frontendElementClass("contrib-heatmap", "weekdays")}>{model.weekdays.map(weekdayLabel)}</div>
    <div className={frontendElementClass("contrib-heatmap", "days")} style={columns}>
    {model.placeholders.map(placeholderCell)}
    {model.cells.map(dayCell)}
    </div>
    </div>
    </Container>
  );
}

function emptyCard(props: contributions_graph_props, model: HeatmapModel) {
  const localT = createLocalTranslator(import.meta.url, props.lang);
  return (
    <Container className={primitivePaddingClass("sm")} name={props.container}>
    <Text as="p" muted size="sm">
    {model.hasInvalidContributionPayload
      ? localT("contributionPayloadInvalid")
      : props.emptyDescription || localT("noSyncedContributions")}
    </Text>
    </Container>
  );
}

export { emptyCard, heatmapCard };
