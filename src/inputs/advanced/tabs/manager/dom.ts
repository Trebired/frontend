import { toString } from "#dqy2d22qyujv";

import { bindTooltip, setTooltipText } from "#yf1o70q7eshd";
import {
  initializeOwnedNodes,
  ownedNodes,
} from "./ownership.js";
import { frontendDataSelector } from "#5vbaqj4pirp3";
import { animateTabPane, cancelPaneAnimation } from "./../motion.js";

const overflowFrames = new WeakMap<HTMLElement, number>();

function simplifyRouteToken(value) {
  return toString(value)
  .replace(/[_\s]+/g, "-")
  .replace(/-?(panel|tab)$/g, "")
  .replace(/^-+|-+$/g, "")
  .toLowerCase();
}

function panelIdForTab(tab) {
  return toString(
    tab && tab.getAttribute ? tab.getAttribute("aria-controls") : "",
  );
}

function paneForTab(tab) {
  const id = panelIdForTab(tab);
  return id ? document.getElementById(id) : null;
}

function familyContainer(root) {
  return ownedNodes(root, frontendDataSelector("tabs-family"))[0] || null;
}

function uiContainer(root) {
  return (
    familyContainer(root) ||
      ownedNodes(root, frontendDataSelector("tabs-stack"))[0] ||
      ownedNodes(root, frontendDataSelector("tabs-list"))[0] ||
      null
  );
}

function hidePane(pane) {
  if (!(pane instanceof HTMLElement)) return;
  cancelPaneAnimation(pane);
  pane.style.willChange = "";
  pane.style.opacity = "";
  pane.style.transform = "";
  pane.hidden = true;
}

function showPane(pane, animate) {
  if (!(pane instanceof HTMLElement)) return;
  pane.hidden = false;

  cancelPaneAnimation(pane);

  pane.style.willChange = "";
  pane.style.opacity = "";
  pane.style.transform = "";

  if (animate) animateTabPane(pane);
}

function tabLabel(tab) {
  return toString(tab.textContent);
}

function syncOverflowTooltip(tab) {
  const label = tabLabel(tab);
  const overflowing = Boolean(
    typeof tab.scrollWidth === "number" &&
      typeof tab.clientWidth === "number" &&
      tab.scrollWidth > tab.clientWidth + 1,
  );

  if (overflowing && label) {
    setTooltipText(tab, label);
    return;
  }

  setTooltipText(tab, "");
  tab.removeAttribute("aria-description");
  tab.removeAttribute("title");
}

function scheduleOverflowSync(root) {
  const frame = overflowFrames.get(root);
  if (frame) cancelAnimationFrame(frame);
  overflowFrames.set(
    root,
    requestAnimationFrame(() => {
        overflowFrames.delete(root);
        ownedNodes(root, frontendDataSelector("tab-button")).forEach((tab) => {
            if (tab instanceof HTMLElement) syncOverflowTooltip(tab);
        });
    }),
  );
}

function bindTabTooltip(tab) {
  bindTooltip(tab);
}

export {
  bindTabTooltip,
  familyContainer,
  hidePane,
  initializeOwnedNodes,
  ownedNodes,
  paneForTab,
  panelIdForTab,
  scheduleOverflowSync,
  showPane,
  simplifyRouteToken,
  uiContainer,
};
