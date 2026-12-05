import { frontendClassName } from "#5vbaqj4pirp3";
import type { ReactNode } from "react";
import type {
  CardItemProps,
  CardSegment,
  CardSegmentRow,
  CardSegmentsProps,
  attr_map,
} from "#xb7hv37sq5h5";
import { container } from "#6hfutrhvm6x6";
import { card_body } from "./body.js";
import { primitiveTextClassName } from "#0rl8rpgzssot";
import { InlineRow, Stack, TitleDescription } from "#tlkyab3pczjn";
import { joinClassNames, toText } from "#6mupcizo1mwq";

const CARD_SEGMENTS_CLASS = "card-segments";

function segmentSpan(entry: CardSegment | undefined, rowIndex: number, segmentIndex: number) {
  const className = joinClassNames(toText(entry?.className, primitiveTextClassName({ muted: true })), frontendClassName("text-break"));
  const text = entry?.value != null ? String(entry.value) : "";
  if (entry?.kind === "html") {
    return (
      <span
      className={className}
      dangerouslySetInnerHTML={{ __html: segmentIndex > 0 ? `• ${text}` : text }}
      key={`segment_${rowIndex}_${segmentIndex}`}
      />
    );
  }
  return (
    <span className={className} key={`segment_${rowIndex}_${segmentIndex}`}>
    {segmentIndex > 0 ? "• " : ""}
    {entry?.value != null ? entry.value : ""}
    </span>
  );
}

function segmentRow(row: CardSegmentRow | undefined, rowIndex: number) {
  const segments = Array.isArray(row?.segments) ? row.segments.filter(Boolean) : [];
  return (
    <InlineRow
    className={primitiveTextClassName({ className: row?.className, muted: true })}
    gap="xs2"
    key={`segments_${rowIndex}`}
    wrap
    {...((row?.dataAttrs || {}) as attr_map)}
    >
    {segments.map((entry, segmentIndex) => segmentSpan(entry, rowIndex, segmentIndex))}
    </InlineRow>
  );
}

function card_segments(props: CardSegmentsProps) {
  const rows = Array.isArray(props.rows) ? props.rows : [];
  if (!rows.length) return null;
  return (
    <Stack className={primitiveTextClassName({ className: CARD_SEGMENTS_CLASS, muted: true, size: "sm" })} gap="xs2">
    {rows.map(segmentRow)}
    </Stack>
  );
}

function card_item(props: CardItemProps) {
  const metaParts = [props.statusHtml, props.titleMetaHtml].filter(
    (part) => typeof part === "string" && part.trim(),
  );
  const meta = metaParts.length ? (
    <span dangerouslySetInnerHTML={{ __html: metaParts.join("") }} />
  ) : null;
  return card_body({
      actionTrigger: props.actionTrigger,
      className: props.className,
      container: props.container,
      dataAttrs: props.dataAttrs,
      extra: props.extraHtml ? <div dangerouslySetInnerHTML={{ __html: props.extraHtml }} /> : null,
      meta,
      search: props.search,
      segments:
      Array.isArray(props.segmentRows) && props.segmentRows.length
      ? card_segments({ rows: props.segmentRows })
      : null,
      title: props.title || "",
  });
}

function titleDescriptionCard(props: { container?: string; description: ReactNode; title: ReactNode }) {
  return container({
      children: <TitleDescription className={frontendClassName("title-desc")} description={props.description} title={props.title} />,
      gap: "sm",
      name: props.container,
  });
}

export { card_item, card_segments, titleDescriptionCard };
