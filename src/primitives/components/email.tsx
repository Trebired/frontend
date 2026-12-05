import { Fragment, type HTMLAttributes } from "react";
import { joinClassNames } from "./shared.js";
import { frontendClassName } from "#5vbaqj4pirp3";

type EmailTextProps = Omit<HTMLAttributes<HTMLSpanElement>, "children"> & {
  text: unknown;
};

const BREAK_POINTS = /(?<=@)|(?=\.)/u;

function emailParts(text: unknown): string[] {
  return String(text ?? "").split(BREAK_POINTS).filter(Boolean);
}

function EmailText(props: EmailTextProps) {
  const { className, text, ...rest } = props;
  return (
    <span {...rest} className={joinClassNames(frontendClassName("email-text"), className)}>
    {emailParts(text).map((part, index) => (
          <Fragment key={index}>
          {index ? <wbr /> : null}
          {part}
          </Fragment>
    ))}
    </span>
  );
}

function email_text(props: EmailTextProps) {
  return <EmailText {...props} />;
}

export { EmailText, email_text };
export type { EmailTextProps };
