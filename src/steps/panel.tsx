import { frontendClassName, frontendDataAttrs } from "#5vbaqj4pirp3";
import type { ReactNode } from "react";
import { default as disclosure } from "#7xsqb2bbtamg";
import { bar as loader_bar } from "#6hfutrhvm6x6";
import { joinClassNames } from "#6mupcizo1mwq";
import {
  primitiveStackClassName,
  primitiveTextClassName,
} from "#hzrmwbvgt2ax";
import { Title } from "#7ly3b59upz0n";
import { createTranslatorFactory } from "#ndsvdqv80epr";
import cs from "./i18n/cs.js";
import en from "./i18n/en.js";
import { SharedStepCards } from "./cards.js";
import { stepsEnded } from "./model.js";
import { normalizeStepsRecord, stepsRecordAttrs } from "./record.js";
import type { StepsRecord } from "./record.js";

type SharedStepsPanelProps = {
  beforeList?: ReactNode;
  className?: string;
  container?: string;
  dataAttrs?: Record<string, string>;
  emptyCopy?: string;
  groupHeaders?: Record<string, ReactNode> | null;
  hidden?: boolean;
  itemContainer?: string;
  lang?: string;
  listClassName?: string;
  progressBarAttr?: string;
  record?: StepsRecord | null;
  title?: string;
  type?: "steps" | "disclosure";
};

const createLocalTranslator = createTranslatorFactory((key, lang) => {
    const table: Record<string, string> = String(lang || "").toLowerCase().startsWith("cs") ? cs : en;
    return table[key] || key;
});

function stepsPanelModel(props: SharedStepsPanelProps) {
  const isDisclosure = props.type === "disclosure";
  const localT = createLocalTranslator(import.meta.url, props.lang);
  const title = localT("steps");
  const record = normalizeStepsRecord(props.record);
  const saved = record && record.steps.length ? record : null;
  const defaultTitle = isDisclosure ? title : String(props.title || "").trim() || title;
  return {
    attrs: {
      ...(props.dataAttrs && typeof props.dataAttrs === "object" ? props.dataAttrs : {}),
      ...stepsRecordAttrs(saved),
    },
    beforeList: isDisclosure
    ? loader_bar({
        meta: saved ? String(saved.meta || "") : "",
        percent: saved && saved.percent != null ? saved.percent : 0,
        showLabel: false,
        wrapperAttributes: String(props.progressBarAttr || "").trim(),
    })
    : props.beforeList,
    copy: saved && saved.copy ? saved.copy : "",
    emptyCopy:
    String(props.emptyCopy || "").trim() || noStepsLabel(props.lang),
    isDisclosure,
    record: saved,
    title: saved && stepsEnded(saved.steps) ? localT("lastSteps") : defaultTitle,
    defaultTitle,
    lastTitle: localT("lastSteps"),
  };
}

function stepsPanelId(model: ReturnType<typeof stepsPanelModel>) {
  const key = String((model.attrs as Record<string, unknown>)["data-steps-key"] || "");
  const base = key || model.defaultTitle;
  return `${base.toLowerCase().replace(/[^a-z0-9]+/g, "-") || "steps"}_panel`;
}

function shared_steps_panel(props: SharedStepsPanelProps) {
  const model = stepsPanelModel(props);
  return disclosure({
      content: (
        <section
        className={primitiveStackClassName({
              className: props.className,
              gap: "sm",
        })}
        {...frontendDataAttrs({ "item-container": props.itemContainer || undefined, "steps-panel": "" })}
        {...frontendDataAttrs({ "steps-type": model.isDisclosure ? "disclosure" : "steps" })}
        {...frontendDataAttrs({ "steps-default-copy": model.emptyCopy })}
        {...frontendDataAttrs({ "steps-default-title": model.defaultTitle })}
        {...frontendDataAttrs({ "steps-last-title": model.lastTitle })}
        {...model.attrs}
        >
        <p className={primitiveTextClassName({ muted: true, size: "sm" })} {...frontendDataAttrs({ "steps-copy": "" })}>
        {model.copy || model.emptyCopy}
        </p>
        {model.beforeList}
        <div
        className={primitiveStackClassName({
              className: joinClassNames(
                frontendClassName("max-height-xl"),
                frontendClassName("scroll"),
                frontendClassName("scroll-min"),
                props.listClassName,
              ),
              gap: "xs",
        })}
        {...frontendDataAttrs({ "steps-list": "" })}
        >
        {model.record
          ? <SharedStepCards groupHeaders={props.groupHeaders} itemContainer={props.itemContainer} steps={model.record.steps} />
          : null}
        </div>
        {Object.entries(props.groupHeaders || {}).map(([key, header]) => (
              <template key={key} {...frontendDataAttrs({ "steps-group-header": key })}>{header}</template>
        ))}
        </section>
      ),
      container: props.container,
      hidden: props.hidden === true,
      open: false,
      label: <Title fit={false} level={4} {...frontendDataAttrs({ "steps-title": "" })}>{model.title}</Title>,
      panelId: stepsPanelId(model),
      triggerClassName: "text-left",
  });
}

export type { SharedStepsPanelProps };
export default shared_steps_panel;

function noStepsLabel(_lang: string | undefined) {
  return "No steps yet.";
}
