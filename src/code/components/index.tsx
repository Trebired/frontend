import { createElement, type ReactNode } from "react";
import { appendClassName, joinClassNames } from "#6mupcizo1mwq";
import { objectRecord as objectProps } from "#ndsvdqv80epr";
import {
  frontendClassName,
  frontendClassNames,
  frontendContainerClassName,
  frontendDataAttr,
  frontendDataAttrs,
} from "#5vbaqj4pirp3";
import { tokenizeCode } from "#5b816y0kpw9v";

type CodeBlockProps = {
  children?: ReactNode;
  className?: string;
  codeClassName?: string;
  container?: string;
  codeProps?: Record<string, unknown>;
  id?: string;
  language?: string;
  preProps?: Record<string, unknown>;
  scroll?: boolean;
  value?: ReactNode;
  wrap?: boolean;
};

type CodeTextProps = {
  children?: ReactNode;
  className?: string;
  tag?: "pre" | "span";
  [key: string]: unknown;
};

function highlightedContent(content: ReactNode, language: unknown) {
  if (typeof content !== "string" || !content) return null;
  const tokens = tokenizeCode(content, language);
  if (!tokens) return null;
  return tokens.map((token, index) => (token.type
      ? <span key={index} {...frontendDataAttrs({ "code-token": token.type })}>{token.text}</span>
      : token.text));
}

function code_block(props: CodeBlockProps) {
  const scroll = props.scroll !== false;
  const wrap = props.wrap === true;
  const raw = props.value != null ? props.value : props.children;
  const highlighted = highlightedContent(raw, props.language);
  const content = highlighted || raw;
  const preProps = objectProps(props.preProps);
  const codeProps = objectProps(props.codeProps);
  return createElement(
    "code-block",
    {
      [frontendDataAttr("code-block")]: "",
      [frontendDataAttr("code-lang")]: props.language || undefined,
      [frontendDataAttr("code-rendered")]: highlighted ? "1" : undefined,
      style: { display: "contents" },
    },
    <pre
    className={joinClassNames(
        frontendContainerClassName(props.container),
        frontendClassNames("code-block", "padding-xs", "bg-canvas"),
        scroll ? frontendClassNames("scroll", "scroll-min") : "",
        props.className,
    )}
    {...frontendDataAttrs({ "code": "" })}
    {...preProps}
    >
    <code
    {...(props.id ? { id: String(props.id) } : {})}
    className={joinClassNames(wrap ? frontendClassNames("pre-wrap", "text-break") : "", props.codeClassName)}
    {...frontendDataAttrs({ "code-content": "" })}
    {...codeProps}
    >
    {content}
    </code>
    </pre>,
  );
}

function CodeBlock(props: CodeBlockProps) {
  return code_block(props);
}

function code_text(props: CodeTextProps) {
  const { children, className, tag = "pre", ...rest } = props;
  return createElement(
    tag,
    { className: appendClassName(frontendClassName("code"), className), ...rest },
    children,
  );
}

function CodeText(props: CodeTextProps) {
  return code_text(props);
}

export { CodeBlock, CodeText, code_block, code_text };
export type { CodeBlockProps, CodeTextProps };
