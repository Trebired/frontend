import { frontendDataAttr, frontendDataSelector } from "#5vbaqj4pirp3";
import { toString } from "#dqy2d22qyujv";
import { ownedNodes, panelIdForTab, simplifyRouteToken } from "./dom.js";
import { registeredTabRoots } from "./registry.js";
import { routeParamNameForFamily } from "#axubisqt0yil";
import { pendingPage } from "#e0jb65059m6h";

function familyKeyForRoot(root) {
  return root instanceof HTMLElement
  ? toString(root.getAttribute(frontendDataAttr("tabs-family-key")))
  : "";
}

function routeParamNameForRoot(root) {
  return routeParamNameForFamily(familyKeyForRoot(root));
}

function activeTabForRoot(root) {
  return (
    ownedNodes(root, frontendDataSelector("tab-button")).find((tab) => {
        return (
          tab instanceof HTMLElement &&
            tab.getAttribute("aria-selected") === "true"
        );
    }) || null
  );
}

function tabToken(tab) {
  if (!(tab instanceof HTMLElement)) return "";
  const route = toString(
    tab && tab.getAttribute ? tab.getAttribute(frontendDataAttr("tab-route")) : "",
  );
  if (route) return route;
  if (tab instanceof HTMLAnchorElement) {
    const href = toString(tab.getAttribute("href"));
    if (href.startsWith("#")) return toString(href.slice(1));
  }
  return (
    toString(tab.getAttribute("value")) ||
      simplifyRouteToken(panelIdForTab(tab))
  );
}

function isRootVisible(root) {
  return (
    root instanceof HTMLElement &&
      !(typeof root.closest === "function" && root.closest("[hidden]"))
  );
}

function routeTokenForRoot(root) {
  const key = routeParamNameForRoot(root);
  if (!key) return "";
  return toString(new URL(pendingPage() || location.href, location.href).searchParams.get(key) || "");
}

function writeRoute() {
  const params = new URLSearchParams(location.search);
  const visibleRoots = registeredTabRoots().filter(isRootVisible);

  visibleRoots
  .map((node) => routeParamNameForRoot(node))
  .filter(Boolean)
  .forEach((key) => params.delete(key));

  for (const node of visibleRoots) {
    const key = routeParamNameForRoot(node);
    const token = tabToken(activeTabForRoot(node));
    if (key && token) params.set(key, token);
  }

  const search = params.toString();
  history.replaceState(
    history.state,
    "",
    `${location.pathname}${search ? `?${search}` : ""}${location.hash}`,
  );
}

export {
  familyKeyForRoot,
  isRootVisible,
  routeTokenForRoot,
  tabToken,
  routeParamNameForFamily,
  writeRoute,
};
