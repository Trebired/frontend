type FrontendActionTone = "green" | "highlight" | "red" | "yellow";

type FrontendActionConfig = {
  icon: string;
  labels: Record<string, string>;
  tone?: FrontendActionTone;
  type?: "button" | "submit";
};

type FrontendActionsConfig = Record<string, FrontendActionConfig>;

type NormalizedFrontendActionConfig = {
  icon: string;
  labels: Record<string, string>;
  tone: FrontendActionTone | "";
  type: "button" | "submit";
};

type NormalizedFrontendActionsConfig = Record<string, NormalizedFrontendActionConfig>;

export type {
  FrontendActionConfig,
  FrontendActionsConfig,
  FrontendActionTone,
  NormalizedFrontendActionConfig,
  NormalizedFrontendActionsConfig,
};
