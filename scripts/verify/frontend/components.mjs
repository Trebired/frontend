import assert from "node:assert/strict";
import fs from "node:fs/promises";
import path from "node:path";
import { createElement as h } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { assertNoCustomElementTags } from "./html-assertions.mjs";
import { verifyBottomBar } from "./bottom-bar.mjs";
import { verifyPrimitiveContracts } from "./primitives.mjs";
import { verifyHeaderActiveLinks } from "./header-active.mjs";
import { verifyLogsViewScrollContract } from "./logs-scroll.mjs";
import { verifyProgressBars } from "./progress-bars.mjs";
import { verifyQuote } from "./quote.mjs";
import { verifyScrollbarFollowsTheDevice } from "./scrollbar.mjs";
import { verifySectionSurfaces } from "./sections.mjs";
import { verifyRenderedUpload, verifyUploadStyles } from "./upload-components.mjs";

async function verifyFrontendComponents(context) {
  await verifyLayoutStyles(context.rootDir);
  await verifyAvatarsStayRound(context.rootDir);
  await verifyModalStyles(context.rootDir);
  await verifyTooltipStyles(context.rootDir);
  await verifyThemeStyles(context.rootDir);
  await verifyTabsStyles(context.rootDir);
  await verifyUploadStyles(context.rootDir);
  await verifyReactEntrypoint(context.importDist);
  await verifyModalOverlayClose(context.importDist);
  await verifyAdvancedTabsSsr(context.importDist);
  await verifyRenderedUpload(context.importDist);
  await verifyRenderedSystems(context.importDist);
  await verifyPrimitiveContracts(context.importDist);
  await verifyBottomBar(context.importDist, context.rootDir);
  await verifyLogsViewScrollContract(context.importDist, context.rootDir);
  await verifyRootImportIsolation(context.rootDir);
  await verifyProgressBars(context.rootDir, context.importDist);
  await verifyQuote(context.importDist, context.rootDir);
  await verifySectionSurfaces(context);
  await verifyHeaderActiveLinks(context.importDist, context.rootDir);
  await verifyScrollbarFollowsTheDevice(context.rootDir, context.importDist);
}

async function verifyAvatarsStayRound(rootDir) {
  const card = await fs.readFile(path.join(rootDir, "dist", "primitives", "styles", "_card.scss"), "utf8");
  assert.ok(card.includes('#{ns.class("card-icon")} img:not(#{ns.class("avatar")}) {'), "the card icon radius must not square off avatars");
  assert.ok(!/class\("card-icon"\)\} img \{/u.test(card), "no card icon rule may reach avatars");
  const controls = await fs.readFile(path.join(rootDir, "dist", "primitives", "styles", "_controls.scss"), "utf8");
  assert.match(controls, /class\("avatar"\)\} \{\n {2}border-radius: 50%;/u, "avatars are circles");
}

async function verifyLayoutStyles(rootDir) {
  const source = await fs.readFile(path.join(rootDir, "dist", "layout", "styles", "index.scss"), "utf8");
  assert.ok(source.includes('#{ns.css-var("layout-bottom-bar-safe-offset")}: 0px;'));
  assert.ok(source.includes('#{ns.css-var("layout-mobile-bottom-bar-safe-offset")}: calc('));
  assert.ok(
    source.includes(
      '#{ns.css-var("layout-bottom-bar-safe-offset")}: var(#{ns.css-var("layout-mobile-bottom-bar-safe-offset")});',
    ),
  );
}

async function verifyTabsStyles(rootDir) {
  const source = await fs.readFile(path.join(rootDir, "dist", "inputs", "advanced", "tabs", "styles.scss"), "utf8");
  assert.ok(source.includes('&[aria-selected="true"]'));
  assert.ok(source.includes('&#{ns.data("active", "true")}'));
  assert.ok(source.includes('var(#{ns.css-var("ui-tabs-state-active-bg")},'));
}

async function verifyModalOverlayClose(importDist) {
  const { ModalContent, ModalRoot } = await importDist("react");
  const modal = (props) => renderToStaticMarkup(h(ModalRoot, { id: "m", ...props }, h(ModalContent, null, "Body")));
  const closeBeforeContent = /data-tbf-modal=""[^>]*>\s*<button[^>]*data-tbf-modal-close=""[\s\S]*data-tbf-modal-content/u;
  assert.match(modal({}), closeBeforeContent, "a modal's close button is a child of the overlay, not of its content");
  assert.match(modal({ lang: "cs" }), /aria-label="(Zavřít|Close)"/u, "the close button is labelled");
  assert.doesNotMatch(modal({ closeButton: false }), /data-tbf-modal-close/u, "closeButton false leaves it out");
  assert.doesNotMatch(modal({ "data-tbf-modal-backdrop-close": "false" }), /data-tbf-modal-close/u, "a modal that refuses click close has none");
}

async function verifyModalStyles(rootDir) {
  const source = await fs.readFile(path.join(rootDir, "dist", "modal", "styles", "index.scss"), "utf8");
  assert.ok(source.includes('ns.css-var("overlay-modal-backdrop-bg")'));
  assert.ok(source.includes('ns.css-var("overlay-modal-content-bg")'));
  assert.ok(source.includes('ns.css-var("overlay-modal-motion-initial-scale")'));
}

async function verifyTooltipStyles(rootDir) {
  const source = await fs.readFile(path.join(rootDir, "dist", "tooltip", "styles", "index.scss"), "utf8");
  assert.ok(source.includes('ns.css-var("overlay-tooltip-panel-shadow")'));
}

async function verifyThemeStyles(rootDir) {
  const source = await fs.readFile(path.join(rootDir, "dist", "theme", "styles", "index.scss"), "utf8");
  assert.ok(source.includes('ns.data("theme-active", "true")'));
  assert.ok(source.includes('ns.css-var("shell-theme-option-state-current-bg")'));
}

async function verifyReactEntrypoint(importDist) {
  const react = await importDist("react");
  const symbols = [
    "ActionForm",
    "BootScript",
    "FlashShell",
    "FrontendBootScript",
    "FrontendDocument",
    "ProgressRoot",
    "LayerRoot",
    "Layout",
    "AppHeader",
    "Breadcrumb",
    "LayoutContent",
    "LayoutDocument",
    "LayoutPortalRoot",
    "RenderCurrentUrlProvider",
    "StatusIcon",
    "PopoverPanel",
    "ModalRoot",
    "FullscreenTarget",
    "FullscreenButton",
    "SidebarShell",
    "Sidebar",
    "SidebarLinkList",
    "SidebarLiveSlot",
    "SidebarList",
    "UploadField",
    "Disclosure",
    "Dropdown",
    "Tabs",
    "TextLink",
    "Search",
    "StatusField",
    "ThemeToggle",
    "LiveRegion",
    "ProductShellDocument",
    "SeoHeadTags",
  ];
  for (const symbol of symbols) {
    assert.equal(typeof react[symbol], "function", `react entry missing ${symbol}`);
  }
  assert.equal(react.GraphPanel, undefined, "the react entry leaves graphs to @trebired/frontend/graph");
  assert.equal(typeof(await importDist("graph")).GraphPanel, "function", "graph entry missing GraphPanel");
}

async function verifyAdvancedTabsSsr(importDist) {
  const react = await importDist("react");
  const html = renderToStaticMarkup(
    h(react.LayoutDocument, {
        currentUrl: "https://example.test/login?tab-auth=backup",
      },
      h(react.tabs, {
          familyKey: "auth",
          initialValue: "password",
          items: [
            { defaultActive: true, id: "password", label: "Password", route: "password" },
            { id: "backup", label: "Backup", route: "backup" },
          ],
      }),
      h(react.tab_panel, {
          defaultActive: true,
          familyKey: "auth",
          id: "password",
          route: "password",
        }, "Password panel"),
      h(react.tab_panel, {
          familyKey: "auth",
          id: "backup",
          route: "backup",
        }, "Backup panel")),
  );

  assert.ok(html.includes('aria-controls="backup"'));
  assert.ok(html.includes('aria-selected="true"'));
  assert.ok(html.includes('id="password" hidden=""'));
  for (const needle of ['id="backup"', 'data-tbf-tabs-pane=""', "tbf-tabs-nested-indicator-row"]) assert.ok(html.includes(needle), needle);
}

async function verifyRenderedSystems(importDist) {
  await verifyRenderedActions(importDist);
  await verifyRenderedLayeredSystems(importDist);
  await verifyRenderedSeoDocument(importDist);
  await verifyRenderedGenericPrimitives(importDist);
  await verifyRenderedThemeLive(importDist);
  await verifyButtonVariantVocabulary(importDist);
}

async function verifyButtonVariantVocabulary(importDist) {
  const react = await importDist("react");
  const html = [
    renderToStaticMarkup(h(react.Button, { variant: "primary" }, "Go")),
    renderToStaticMarkup(h(react.Button, { variant: "danger" }, "Drop")),
    renderToStaticMarkup(h(react.Button, null, "Plain")),
    renderToStaticMarkup(h(react.LocaleSwitcher, {
          lang: "en",
          locales: [{ code: "en", label: "English" }, { code: "cs", label: "Cestina" }],
          trigger: "locale",
    })),
  ].join("");
  assert.ok(html.includes("tbf-button tbf-button--primary"));
  assert.ok(html.includes("tbf-button tbf-button--danger"));
  assert.ok(html.includes("tbf-button tbf-button--secondary"), "a button with no variant is secondary");
  for (const gone of ["tbf-button--inverse", "tbf-button--transparent", "tbf-inverse", "tbf-transparent"]) {
    assert.equal(html.includes(gone), false, `${gone} is not part of the button vocabulary`);
  }
  assert.ok(html.includes("tbf-locale-trigger"), "the locale switcher is its own control");
  const iconButton = renderToStaticMarkup(react.button({ children: "x", icon: true }));
  const iconButtonClass = /class="([^"]*)"/u.exec(iconButton)[1];
  const trigger = renderToStaticMarkup(h(react.LocaleSwitcher, { lang: "en", locales: [{ code: "en", label: "English" }] }));
  assert.ok(
    trigger.includes(`class="${iconButtonClass} `) && !trigger.includes("tbf-chrome"),
    "the locale trigger is the default button variant, like the theme button beside it",
  );
  assertNoCustomElementTags(html, "rendered button variants");
}

async function verifyRenderedActions(importDist) {
  const { ActionButton, ActionForm, ActionTrigger } = await importDist("react");
  const html = [
    renderToStaticMarkup(h(ActionForm, { action: "/save", successConfetti: true }, "Body")),
    renderToStaticMarkup(h(ActionButton, { actionUrl: "/ok", successConfetti: true }, "Save")),
    renderToStaticMarkup(h(ActionTrigger, { action: "refresh now" }, "Run")),
  ].join("");
  assert.ok(html.includes("data-tbf-action"));
  assert.ok(html.includes("data-tbf-confetti"));
  assertNoCustomElementTags(html, "rendered action components");
}

function renderLayeredSystemsMarkup(react) {
  return [
    renderToStaticMarkup(h(react.BootScript, {
          layout: { hasHeader: true, hasLeftSidebar: true },
          nonce: "n",
          sidebar: false,
          theme: "dark",
    })),
    renderToStaticMarkup(h(react.BootScript, {
          layout: false,
          nonce: "n",
          sidebar: { sides: ["right"] },
          theme: false,
    })),
    renderToStaticMarkup(h(react.FlashShell, { title: "Saved", type: "success" })),
    renderToStaticMarkup(h(react.ProgressRoot, { active: true, value: 0.5 })),
    renderToStaticMarkup(h(react.LayerRoot, null)),
    renderToStaticMarkup(h(react.Layout, {
          header: h(react.LayoutHeader, null, "Header"),
          leftSidebar: h(react.SidebarShell, { id: "side" }, h(react.Sidebar, null, h(react.SidebarList, null))),
        }, h(react.LayoutContent, null, "Body"))),
    renderToStaticMarkup(h(react.ProductShellThemeToggle, { id: "theme_control", icon: h("i", { "aria-hidden": "true" }) })),
    renderToStaticMarkup(h(react.ProductShellThemeToggle, { id: "theme_control_text" }, h("span", null, "Theme"))),
    renderToStaticMarkup(h(react.StatusIcon, { label: "Ready" })),
    renderToStaticMarkup(h(react.PopoverPanel, { id: "p1" }, "Body")),
    renderToStaticMarkup(h(react.ModalRoot, { id: "m1" }, h(react.ModalContent, null, "Body"))),
    renderToStaticMarkup(h(react.ModalOpenButton, { controls: "m1" }, "Open modal")),
    renderToStaticMarkup(h(react.Button, {
          "aria-controls": "m1",
          "data-tbf-modal-open": "",
        }, "Open modal")),
    renderToStaticMarkup(h(react.FullscreenTarget, { fullscreenId: "panel" }, "Panel")),
    renderToStaticMarkup(h(react.FullscreenButton, { fullscreenId: "panel" }, "Fullscreen")),
    renderToStaticMarkup(h(react.SidebarShell, { id: "side" }, h(react.Sidebar, null, h(react.SidebarList, null)))),
  ].join("");
}

function assertLayeredSystemsMarkup(html) {
  assert.ok(html.includes("data-tbf-status-icon"));
  assert.ok(html.includes("data-tbf-layout-boot"));
  assert.ok(html.includes("data-tbf-sidebar-boot"));
  assert.ok(html.includes("data-tbf-sidebar-right"));
  assert.ok(html.includes("data-tbf-theme"));
  assert.ok(html.includes("data-tbf-layout-root"));
  assert.ok(html.includes("data-tbf-layout-content"));
  assert.equal(html.includes("data-tbf-theme-button"), false);
  assert.ok(html.includes("tbf-button tbf-button--secondary tbf-btn tbf-icon tbf-primary tbf-has-tooltip tbf-product-shell-theme-control"));
  assert.ok(html.includes("tbf-button tbf-button--secondary tbf-btn tbf-primary tbf-product-shell-theme-control"));
  assert.equal(html.includes("tbf-button tbf-button--secondary tbf-btn tbf-primary tbf-has-tooltip tbf-product-shell-theme-control"), false);
  assert.ok(html.includes("data-tbf-popover-trigger"));
  assert.equal(html.includes("data-tbf-popover-open"), false);
  assert.ok(html.includes("data-tbf-theme-select"));
  assert.ok(html.includes("data-tbf-modal"));
  assert.ok(html.includes("data-tbf-modal-open"));
  assert.ok(html.includes('aria-haspopup="dialog"'));
  assert.ok(html.includes("data-tbf-fullscreen-target"));
  assert.ok(html.includes("data-tbf-sidebar-shell"));
  assertNoCustomElementTags(html, "rendered layered components");
}

async function verifyRenderedLayeredSystems(importDist) {
  const react = await importDist("react");
  assertLayeredSystemsMarkup(renderLayeredSystemsMarkup(react));
}

async function verifyRenderedSeoDocument(importDist) {
  const react = await importDist("react");
  const html = renderToStaticMarkup(h(react.ProductShellDocument, {
        seo: {
          canonicalUrl: "https://example.test/",
          htmlLang: "cs",
          metaDescription: "Landing page",
          robotsContent: "index, follow",
          structuredData: { "@context": "https://schema.org", "@type": "WebSite" },
          title: "Home",
          titleSuffix: " | App",
        },
      }, "Body"));
  assert.ok(html.includes('<html lang="cs"'));
  assert.ok(html.includes("<title>Home | App</title>"));
  assert.ok(html.includes('name="description" content="Landing page"'));
  assert.ok(html.includes('name="robots" content="index, follow"'));
  assert.ok(html.includes('rel="canonical" href="https://example.test/"'));
  assert.ok(html.includes('type="application/ld+json"'));
  assertNoCustomElementTags(html, "rendered SEO document");
}

async function verifyRenderedGenericPrimitives(importDist) {
  const react = await importDist("react");
  const graph = await importDist("graph");
  const html = [
    renderToStaticMarkup(h(react.AppHeader, { brand: "App", nav: "Nav" })),
    renderToStaticMarkup(h(react.Breadcrumb, null, h(react.BreadcrumbItem, { current: true }, "Current"))),
    renderToStaticMarkup(h(react.Disclosure, {
          panel: "Panel",
          trigger: h(react.DisclosureButton, null, "Open"),
    })),
    renderToStaticMarkup(h(react.Tabs, null,
        h(react.TabList, null, h(react.TabButton, { controls: "p1", value: "one" }, "One")),
        h(react.TabPanel, { id: "p1", value: "one" }, "Panel"),
    )),
    renderToStaticMarkup(h(react.Dropdown, { name: "mode", value: "one" },
        h(react.DropdownTrigger, null, h(react.DropdownValue, null, "One")),
        h(react.DropdownMenu, null, h(react.DropdownOption, { value: "one" }, "One")),
    )),
    renderToStaticMarkup(h(react.Search, null, h(react.SearchInput, null), h(react.SearchItem, { text: "alpha" }, "Alpha"))),
    renderToStaticMarkup(h(react.StatusField, { url: "/validate" }, h(react.StatusMessage, null))),
    renderToStaticMarkup(h(graph.GraphPanel, { config: { series: [{ key: "a", points: [{ x: 1, y: 2 }] }] } })),
    renderToStaticMarkup(h(react.TextLink, { href: "/docs" }, "Docs")),
    renderToStaticMarkup(h(react.SidebarLinkList, { items: [{ href: "/", label: "Home" }] })),
  ].join("");
  [
    "data-tbf-header",
    "data-tbf-breadcrumb",
    "data-tbf-disclosure",
    "data-tbf-tabs",
    "data-tbf-dropdown",
    "data-tbf-search",
    "data-tbf-status-field",
    "data-tbf-graph",
    "data-tbf-text-link",
    "data-tbf-sidebar-link",
  ].forEach((marker) => assert.ok(html.includes(marker), `missing ${marker}`));
  assertNoCustomElementTags(html, "rendered generic primitive components");
}

async function verifyRenderedThemeLive(importDist) {
  const react = await importDist("react");
  const html = [
    renderToStaticMarkup(h(react.ThemeToggle, null)),
    renderToStaticMarkup(h(react.LiveRegion, { region: "main" }, "Body")),
    renderToStaticMarkup(h(react.LiveRefreshButton, { url: "/current" }, "Refresh")),
  ].join("");
  assert.ok(html.includes("data-tbf-theme-button"));
  assert.ok(html.includes("data-tbf-live-region"));
  assertNoCustomElementTags(html, "rendered theme/live components");
}

async function verifyRootImportIsolation(rootDir) {
  const rootOutput = await fs.readFile(path.join(rootDir, "dist", "index.js"), "utf8");
  const inputsOutput = await fs.readFile(path.join(rootDir, "dist", "inputs", "index.js"), "utf8");
  for (const source of [rootOutput, inputsOutput]) {
    assert.equal(source.includes("cropperjs"), false, "root runtime pulled cropper.");
    assert.equal(source.includes("jsx-runtime"), false, "root runtime pulled component JSX.");
    assert.equal(source.includes("/components/"), false, "root runtime pulled component subpaths.");
  }
}

export { verifyFrontendComponents };
