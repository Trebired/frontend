import type { ReactNode } from "react";
import type { PrimitiveButtonVariant } from "./../primitives/components/classes.js";

type LocaleOption = {
  code: string;
  flagCountry?: false | string | null;
  flagLabel?: string;
  icon?: ReactNode;
  label?: string;
  shortLabel?: string;
};

type LocaleSwitcherTrigger = "icon" | "locale";

type LocaleSwitcherProps = {
  className?: string;
  endpoint?: string;
  id?: string;
  lang?: string;
  locales?: LocaleOption[];
  trigger?: LocaleSwitcherTrigger;
  variant?: PrimitiveButtonVariant;
};

type SourceLanguageBucket = "everything" | "repository" | "supporting";

type SourceLanguageCardProps = {
  container?: string;
  details?: any;
  item?: any;
  itemContainer?: string;
  lang?: string;
  language?: any;
  locale?: string;
  modalId?: string;
  repository?: any;
};

type SourceLanguageModalProps = {
  container?: string;
  details?: any;
  lang?: string;
  language?: any;
  locale?: string;
  modalId?: string;
  repository?: any;
};

type SourceLanguageTabsContentProps = {
  container?: string;
  itemContainer?: string;
  lang?: string;
  locale?: string;
  repository?: any;
  visualLanguages?: any[];
};

type SourceLanguageVisualizerProps = {
  container?: string;
  itemContainer?: string;
  lang?: string;
  locale?: string;
  repository?: any;
};

export type {
  LocaleOption,
  LocaleSwitcherProps,
  LocaleSwitcherTrigger,
  SourceLanguageBucket,
  SourceLanguageCardProps,
  SourceLanguageModalProps,
  SourceLanguageTabsContentProps,
  SourceLanguageVisualizerProps,
};
