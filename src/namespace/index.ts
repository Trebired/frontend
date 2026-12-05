import {
  NAMESPACE_PREFIX,
  className,
  cssVar,
  cssVarRef,
  dataAttr,
  dataAttrs,
  dataSelector,
  elementClass,
  eventName,
  modifierClass,
  token,
} from "./generated.js";
import { frontendCssTokenName } from "./css-var.js";

type FrontendNamespaceValue = string | number | boolean;
type FrontendCssVarName = `--${string}`;
type FrontendDataAttrName = `data-${string}`;
type FrontendDataAttrs = Record<FrontendDataAttrName, FrontendNamespaceValue|null|undefined>;

const FRONTEND_PREFIX = NAMESPACE_PREFIX;

const FRONTEND_CONTAINER_PREFIX = `${NAMESPACE_PREFIX}m`;

function frontendClassName(name: string): string {
  return className(name);
}

function frontendContainerClassName(name?: string | null, variant?: string | null): string {
  const container = String(name || "").trim();
  if (!container) return "";
  const block = `${FRONTEND_CONTAINER_PREFIX}-${container}`;
  const modifier = String(variant || "").trim();
  return modifier ? `${block} ${block}--${modifier}` : block;
}

function frontendContainerPartClassName(name?: string | null, part?: string | null): string {
  const container = String(name || "").trim();
  const element = String(part || "").trim();
  return container && element ? `${FRONTEND_CONTAINER_PREFIX}-${container}__${element}` : "";
}

function frontendElementClass(block: string, element: string): string {
  return elementClass(block, element);
}

function frontendClassNames(...names: string[]): string {
  return names.filter(Boolean).map((name) => className(name)).join(" ");
}

function frontendModifierClass(block: string, modifier: string): string {
  return modifierClass(block, modifier);
}

function frontendDataAttr(name: string): FrontendDataAttrName {
  return dataAttr(name) as FrontendDataAttrName;
}

function frontendDataAttrs(input: Record<string, FrontendNamespaceValue|null|undefined>): FrontendDataAttrs {
  return dataAttrs(input) as FrontendDataAttrs;
}

function frontendDataSelector(name: string, value?: string | number | boolean): string {
  return dataSelector(name, value);
}

function frontendCssVar(name: string): FrontendCssVarName {
  return cssVar(frontendCssTokenName(name)) as FrontendCssVarName;
}

function frontendCssVarRef(name: string, fallback?: string): string {
  return cssVarRef(frontendCssTokenName(name), fallback);
}

function frontendEventName(name: string): string {
  return eventName(name);
}

function frontendMarkerName(name: string): string {
  const marker = String(name || "").trim();
  if (!marker) throw new Error("marker name must be a non-empty string");
  return `${FRONTEND_PREFIX}:${marker}`;
}

function frontendToken(name: string): string {
  return token(name);
}

export {
  FRONTEND_CONTAINER_PREFIX,
  FRONTEND_PREFIX,
  frontendClassName,
  frontendClassNames,
  frontendContainerClassName,
  frontendContainerPartClassName,
  frontendCssVar,
  frontendCssVarRef,
  frontendDataAttr,
  frontendDataAttrs,
  frontendDataSelector,
  frontendElementClass,
  frontendEventName,
  frontendMarkerName,
  frontendModifierClass,
  frontendToken,
};
