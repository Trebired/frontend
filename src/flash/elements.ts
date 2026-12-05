import { flashId } from "./duration.js";
import { primitiveStackClassName, primitiveTextClassName } from "#hzrmwbvgt2ax";
import type { FlashOptions, FlashType } from "./types.js";
import { frontendClassName, frontendCssVar, frontendDataAttr, frontendElementClass, frontendModifierClass } from "#5vbaqj4pirp3";

function makeButton(label: string, className: string) {
  const button = document.createElement("button");
  button.type = "button";
  button.className = className;
  button.textContent = label;
  return button;
}

function createFlashElement(
  type: FlashType,
  message: unknown,
  description: unknown,
  id: string,
  options: FlashOptions,
) {
  const element = document.createElement("section");
  element.className = frontendClassName("flash");
  element.setAttribute(frontendDataAttr("flash"), "");
  element.setAttribute(frontendDataAttr("flash-type"), type);
  element.setAttribute(frontendDataAttr("flash-id"), id);
  setOptionalAttr(element, frontendDataAttr("flash-stack-priority"), normalizeAttrValue(options.stackPriority));
  setOptionalAttr(element, frontendDataAttr("progress-tone"), normalizeAttrValue(options.progressTone || options.progressType || type));
  element.setAttribute("role", type === "error" ? "alert" : "status");
  const body = flashBody(message, description, options);
  element.append(flashIcon(), body, flashProgress());
  return {
    body,
    element,
    progress: element.querySelector<HTMLElement>(`.${frontendElementClass("flash", "progress")}`)!,
  };
}

function flashIcon() {
  const icon = document.createElement("span");
  icon.className = frontendElementClass("flash", "icon");
  icon.setAttribute("aria-hidden", "true");
  return icon;
}

function flashBody(message: unknown, description: unknown, options: FlashOptions) {
  const body = document.createElement("div");
  body.className = primitiveStackClassName({ gap: "xs" });
  const title = document.createElement("span");
  title.textContent = String(message || "");
  body.appendChild(title);
  const detail = String(description || options.description || "").trim();
  if (detail) body.appendChild(flashDescription(detail));
  return body;
}

function flashDescription(text: string) {
  const desc = document.createElement("span");
  desc.className = primitiveTextClassName({ muted: true, size: "sm" });
  desc.textContent = text;
  return desc;
}

function flashProgress() {
  const progress = document.createElement("span");
  progress.className = frontendElementClass("flash", "progress");
  progress.setAttribute("aria-hidden", "true");
  return progress;
}

function createDialogFlash(
  type: FlashType,
  titleText: unknown,
  descriptionText: unknown,
  options: FlashOptions = {},
) {
  const controls = createFlashElement(type, titleText, descriptionText, flashId("dialog"), {
      ...options,
      sticky: true,
  });
  controls.element.classList.add(frontendModifierClass("flash", "dialog"));
  return controls;
}

function flashTextHeight(element: HTMLElement) {
  const texts = element.querySelectorAll(":scope > div > span");
  const first = texts[0];
  const last = texts[texts.length - 1];
  if (!first || !last) return 0;
  return Math.max(0, Math.round(last.getBoundingClientRect().bottom - first.getBoundingClientRect().top));
}

function sizeFlashIcon(element: HTMLElement) {
  for (let pass = 0; pass < 2; pass += 1) {
    element.style.setProperty(frontendCssVar("flash-text-height"), `${flashTextHeight(element)}px`);
  }
}

function normalizeAttrValue(value: unknown) {
  const text = String(value || "").trim().toLowerCase();
  return text ? text.replace(/[^a-z0-9_-]/gu, "") : "";
}

function setOptionalAttr(element: Element, name: string, value: string) {
  if (value) element.setAttribute(name, value);
  else element.removeAttribute(name);
}

export { createDialogFlash, createFlashElement, makeButton, sizeFlashIcon };
