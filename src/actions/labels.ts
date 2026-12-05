import { normalizeLocale as actionLang } from "#2d8f076g07hg";

type ActionLabelKey =
|"cancel"
|"copy"
|"forceStop"
|"ok"
|"remove"
|"removeItem"
|"restart"
|"start"
|"stop";

const ACTION_LABELS: Record<string, Record<ActionLabelKey, string>> = {
  cs: {
    cancel: "Zrušit",
    copy: "Kopírovat",
    forceStop: "Vynutit zastavení",
    ok: "OK",
    remove: "Odebrat",
    removeItem: "Odebrat položku?",
    restart: "Restartovat",
    start: "Spustit",
    stop: "Zastavit",
  },
  en: {
    cancel: "Cancel",
    copy: "Copy",
    forceStop: "Force stop",
    ok: "OK",
    remove: "Remove",
    removeItem: "Remove item?",
    restart: "Restart",
    start: "Start",
    stop: "Stop",
  },
};

function actionLabel(key: ActionLabelKey, lang?: unknown, fallback?: unknown) {
  const text = String(fallback || "").trim();
  if (text) return text;
  return ACTION_LABELS[actionLang(lang)]?.[key] || ACTION_LABELS.en[key];
}

export { ACTION_LABELS, actionLabel, actionLang };
export type { ActionLabelKey };
