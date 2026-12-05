import { joinClassNames } from "./shared.js";
import { frontendClassName } from "#5vbaqj4pirp3";

type BadgeProps = {
  className?: string;
  id?: string;
  max?: number;
  value: unknown;
};

const DEFAULT_BADGE_MAX = 99;

function badgeText(value: unknown, max = DEFAULT_BADGE_MAX) {
  const count = Math.floor(Number(value));
  if (!Number.isFinite(count) || count <= 0) return "";
  return count > max ? `${max}+` : String(count);
}

function badge(props: BadgeProps) {
  const text = badgeText(props.value, props.max);
  if (!text) return null;
  return (
    <span {...(props.id ? { id: props.id } : {})} className={joinClassNames(frontendClassName("badge"), props.className)}>
    {text}
    </span>
  );
}

export { badge, badgeText };
export type { BadgeProps };
