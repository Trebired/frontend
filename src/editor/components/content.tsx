import { createElement, type ReactNode } from "react";
import { container } from "#6hfutrhvm6x6";
import { Text, primitiveStackClassName } from "#hzrmwbvgt2ax";
import type { EditorContentProps, EditorSidebarProps } from "./types.js";
import { frontendClassName, frontendClassNames, frontendDataAttr, frontendDataAttrs } from "#5vbaqj4pirp3";

function editor_content(props: EditorContentProps) {
  const className = String(props.className || primitiveStackClassName({ gap: "sm", grow: true })).trim();
  const minHeight = resolvedMinHeight(props.minHeight);
  const surfaceClassName = String(
    props.surfaceClassName || frontendClassNames("border", "radius-md", "overflow-hidden", "bg-canvas", "grow"),
  ).trim();
  return (
    <div className={className}>
    {editorCardHeader(props.title, props.description, props.container)}
    <div className={surfaceClassName} style={surfaceStyle(props, minHeight)}>
    {editor_content_body(props, minHeight)}
    </div>
    </div>
  );
}

function editor_content_body(props: EditorContentProps, minHeight: number) {
  if (props.body !== undefined) return props.body;
  const value = props.value == null ? props.defaultValue || "" : props.value;
  return createElement(
    "editor-content-field",
    { [frontendDataAttr("editor-content-field")]: "" },
    <>
    <script {...frontendDataAttrs({ "editor-content-config": "" })} hidden type="application/json">
    {JSON.stringify({
          language: props.language || "json",
          path: props.path || `${props.name || "value"}.json`,
          placeholder: props.placeholder || "",
          readOnly: props.readonly || props.disabled ? true : false,
    })}
    </script>
    <textarea
    defaultValue={value}
    disabled={props.disabled}
    hidden
    name={props.name || undefined}
    />
    <div className={frontendClassName("width-max")} style={{ minHeight }} />
    </>,
  );
}

function editor_sidebar(props: EditorSidebarProps) {
  return container({
      className: props.className,
      gap: "xs",
      name: props.container,
      noShrink: true,
      style: props.style,
      children: (
        <>
        <strong>{props.title}</strong>
        {props.description ? (
            <Text breakWord muted size="sm">{props.description}</Text>
          ) : null}
        {props.children}
        </>
      ),
  });
}

function editorCardHeader(title: ReactNode, description?: ReactNode, name?: string) {
  return container({
      gap: "xs",
      name,
      children: (
        <>
        <strong>{title}</strong>
        {description ? (
            <Text breakWord muted size="sm">{description}</Text>
          ) : null}
        </>
      ),
  });
}

function surfaceStyle(props: EditorContentProps, minHeight: number) {
  return props.body === undefined
  ? { minHeight, ...(props.surfaceStyle || {}) }
  : props.surfaceStyle;
}

function resolvedMinHeight(value: unknown) {
  return Number.isFinite(value) ? Number(value) : 260;
}

export {
  editorCardHeader as cardHeader,
  editor_content,
  editor_content_body,
  editor_sidebar,
};
