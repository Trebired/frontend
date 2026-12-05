import type { AnchorHTMLAttributes, HTMLAttributes, ReactNode } from "react";
import { classNames } from "#ndsvdqv80epr";
import { frontendClassName, frontendDataAttrs, frontendElementClass } from "#5vbaqj4pirp3";
import { badge } from "./../../primitives/components/badge.js";

type MobileBottomBarProps = HTMLAttributes<HTMLElement>;

type MobileBottomBarItemProps = AnchorHTMLAttributes<HTMLAnchorElement> & {
  active?: boolean;
  badge?: number | string | null;
  icon?: ReactNode;
};

function MobileBottomBar(props: MobileBottomBarProps) {
  const { children, className, ...rest } = props;
  return (
    <nav
    {...rest}
    className={classNames(frontendClassName("mobile-bottom-bar"), className)}
    {...frontendDataAttrs({ "layout-bottom-bar": "" })}
    {...frontendDataAttrs({ "mobile-bottom-bar": "" })}
    >
    <div className={frontendElementClass("mobile-bottom-bar", "items")}>{children}</div>
    </nav>
  );
}

function bottomBarBadge(value: unknown) {
  return badge({ className: frontendElementClass("mobile-bottom-bar", "badge"), value });
}

function MobileBottomBarItem(props: MobileBottomBarItemProps) {
  const { active, badge, children, className, icon, ...rest } = props;
  return (
    <a
    {...rest}
    aria-current={active ? "page" : props["aria-current"]}
    className={classNames(frontendElementClass("mobile-bottom-bar", "item"), className)}
    {...frontendDataAttrs({ "active": active ? "true" : undefined })}
    >
    {icon ? <span className={frontendElementClass("mobile-bottom-bar", "icon")}>{icon}</span> : null}
    <span className={frontendElementClass("mobile-bottom-bar", "label")}>{children}</span>
    {bottomBarBadge(badge)}
    </a>
  );
}

export { MobileBottomBar, MobileBottomBarItem, bottomBarBadge };
export type { MobileBottomBarItemProps, MobileBottomBarProps };
