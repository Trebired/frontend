import type { ReactNode } from "react";
import { FRONTEND_PREFIX, frontendClassName, frontendClassNames, frontendDataAttrs, frontendElementClass } from "#5vbaqj4pirp3";
import { sourceLanguageMessage } from "#2d8f076g07hg";
import { primitiveButtonClassName } from "#hzrmwbvgt2ax";
import { Icon } from "#lbkpzw8nphru";
import { primitiveInputClassName, type PrimitiveInputSize } from "#0rl8rpgzssot";
import { labelledControl } from "./../field/labelled.js";
import { formatDayKey, isDayKey } from "./../date_picker/model.js";

type DateFieldProps = {
  "aria-label"?: string;
  "className"?: string;
  "disabled"?: boolean;
  "id"?: string;
  "label"?: ReactNode;
  "lang"?: string;
  "max"?: string;
  "min"?: string;
  "name": string;
  "placeholder"?: string;
  "size"?: PrimitiveInputSize;
  "value"?: string;
};

type Copy = (key: string) => string;

const block = "date-field";

function ShiftButton({ copy, months }: { copy: Copy; months: number }) {
  return (
    <button
    aria-label={copy(months < 0 ? "dateFieldPreviousMonth" : "dateFieldNextMonth")}
    className={primitiveButtonClassName({ icon: true, size: "sm", variant: "secondary" })}
    type="button"
    {...frontendDataAttrs({ "date-field-shift": String(months) })}
    >
    <Icon spec={months < 0 ? "remixicon arrow-left-s-line" : "remixicon arrow-right-s-line"} />
    </button>
  );
}

function DateFieldPanel({ copy, id }: { copy: Copy; id: string }) {
  const action = primitiveButtonClassName({ size: "sm", variant: "secondary" });
  return (
    <div
    aria-hidden="true"
    aria-labelledby={id}
    className={frontendClassNames("popover", "popover-portaled", "date-field-panel")}
    id={`${id}_panel`}
    inert={true}
    role="dialog"
    {...frontendDataAttrs({ "popover": "" })}
    >
    <div className={frontendElementClass("date-picker", "header")}>
    <ShiftButton copy={copy} months={-1} />
    <span aria-live="polite" className={frontendElementClass("date-picker", "title")} {...frontendDataAttrs({ "date-field-title": "" })} />
    <ShiftButton copy={copy} months={1} />
    </div>
    <table className={frontendElementClass("date-picker", "grid")} role="grid" {...frontendDataAttrs({ "date-field-grid": "" })} />
    <div className={frontendElementClass(block, "footer")}>
    <button className={action} type="button" {...frontendDataAttrs({ "date-field-clear": "", "popover-close": "" })}>
    {copy("dateFieldClear")}
    </button>
    <button className={action} type="button" {...frontendDataAttrs({ "date-field-today": "", "popover-close": "" })}>
    {copy("dateFieldToday")}
    </button>
    </div>
    </div>
  );
}

function date_field(props: DateFieldProps) {
  const copy = (key: string) => sourceLanguageMessage(key, props.lang);
  const value = isDayKey(props.value) ? props.value : "";
  const placeholder = props.placeholder || copy("dateFieldChoose");
  const id = props.id || `${FRONTEND_PREFIX}_date_${props.name.replace(/[^a-z0-9_-]/giu, "_")}`;
  return labelledControl(props.label, (
      <span
      className={frontendClassName(block)}
      {...frontendDataAttrs({
            "date-field": "",
            "date-field-lang": props.lang || undefined,
            "date-field-max": isDayKey(props.max) ? props.max : undefined,
            "date-field-min": isDayKey(props.min) ? props.min : undefined,
            "date-field-placeholder": placeholder,
      })}
      >
      <input disabled={props.disabled} name={props.name} type="hidden" value={value} />
      <button
      aria-controls={`${id}_panel`}
      aria-expanded="false"
      aria-haspopup="dialog"
      className={primitiveInputClassName({
            className: [frontendClassName("date-field-trigger"), props.className].filter(Boolean).join(" "),
            size: props.size,
      })}
      disabled={props.disabled}
      id={id}
      type="button"
      {...frontendDataAttrs({ "date-field-empty": value ? undefined : "true", "popover-indicator": "false", "popover-trigger": "" })}
      >
      <Icon spec="remixicon calendar-line" />
      {props["aria-label"] ? <span className={frontendClassName("sr-only")}>{props["aria-label"]}</span> : null}
      <span className={frontendElementClass(block, "value")}>{value ? formatDayKey(value, props.lang) : placeholder}</span>
      </button>
      <DateFieldPanel copy={copy} id={id} />
      </span>
  ));
}

const DateField = date_field;

export { DateField, date_field };
export type { DateFieldProps };
