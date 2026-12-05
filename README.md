# @trebired/frontend

Generic frontend framework for Trebired applications: React shell, design tokens, UI components, browser runtime, and frontend server helpers.

This package owns reusable layout, theme, sidebar, header, overlay, upload, flash, tab, link, icon, and boot-script behavior. Callers own product routes, copy, persistence endpoints, domain rendering, and application design values supplied through config.

## Install

Runtime support: Bun 1+.

```sh
bun i @trebired/frontend
```

## Quick Start

Configure the package through `.trebired/frontend/config.ts`:

```ts
import { defineConfig } from "@trebired/frontend/config";

export default defineConfig({
  forVersion: "8.0.0",
  assets: {
    icons: {
      endpoint: "/__icons/svg",
      packs: ["remixicon"],
    },
  },
  components: {},
  design: {},
  runtime: {},
  systems: {
    flash: true,
    layout: true,
    popover: true,
    theme: true,
  },
});
```

Bind the browser runtime after the document shell exists:

```ts
import { bindFrontendRuntime } from "@trebired/frontend";

bindFrontendRuntime(document);
```

For a static app without an icon endpoint, generate an icon cache module during the frontend build:

```ts
import { writeStaticIconCacheModule } from "@trebired/frontend/server";

await writeStaticIconCacheModule({
  outFile: "src/frontend/generated/static-icons.ts",
  rootDir: process.cwd(),
  specs: [
    "remixicon:home-line",
    "remixicon:settings-3-line",
  ],
});
```

Register that cache before binding the browser runtime:

```ts
import { bindFrontendRuntime } from "@trebired/frontend";
import { registerFrontendStaticIcons } from "../generated/static-icons";

registerFrontendStaticIcons();
bindFrontendRuntime(document, { icons: { mode: "static" } });
```

## Concepts

### Package Namespace

Frontend source-visible class names, data attributes, CSS variables, tokens, and events are created through `@trebired/bundler` namespace helpers. The package's own `.trebired/bundler/config.ts` declares the `tbf` prefix. Applications do not set a frontend prefix to consume this package.

### Backend-free and Server-backed Surfaces

Backend-free applications can use the config API, generated CSS, namespace helpers, theme and layout runtime, browser binders, static React components, design-token driven primitives, and static icon caches.

Server-backed applications use `@trebired/frontend/server` for package static assets, icon SVG endpoints, React document rendering, server locals, navigation, SEO, theme and language cookies, live socket helpers, and framework middleware.

Runtime components that submit HTTP actions, expect data-attribute request/response endpoints, subscribe to live socket islands, load code-editor assets through server routes, or render server-provided entity graph data require an application backend.

### React Shell

The React entrypoint renders package-owned document, layout, header, sidebar, portal, upload, tabs, tooltip, popover, modal, fullscreen, flash, text-link, language, and theme controls. The markup is generic and configured through `.trebired/frontend/config.ts`.

`ProductShellLayout` builds the navigation itself from `nav`:

```tsx
<ProductShellLayout
  nav={{
    items: [
      { href: "/", iconSpec: "remixicon dashboard-line", kind: "link", label: "Overview" },
      { kind: "divider" },
      { href: "/settings", iconSpec: "remixicon settings-3-line", kind: "link", label: "Settings" },
    ],
    label: "Primary navigation",
  }}
  shell={shell}
/>
```

The items are one list in the left sidebar and in the mobile menu, and a `divider` item draws the sidebar's separator between sections. A link is active on its own path and every path below it, `/` only on itself, and follows with a soft redirect. The sidebar carries the default controls, minimize included, already pointed at its own shell, and takes the language, theme and product name from `shell`. The layout is the only way to render the shell sidebars; there is no render override.

A link can carry counts and live state, and `nav` may be a function of the sidebar context, for navigation that changes per page:

```tsx
<ProductShellLayout
  aside={(context) => ({ content: <Members sidebar={context.sidebar} />, label: "Members" })}
  labels={{ minimize: "Minimalizovat", toggleTheme: "Přepnout vzhled" }}
  nav={(context) => ({
    items: itemsFor(context.sidebar.type, context.currentPath),
    label: "Navigation",
    mobile: { account: <Account />, header: <SupportLinks /> },
    statuses: { failed: { color: "#c0392b", icon: "remixicon close-circle-line", title: "Failed" } },
  })}
  shell={shell}
/>
```

`items` are dynamic sidebar items: links with `countPath`, `loaderPath`, `statusPath` and `statusIdleCountPath` read from the sidebar's `entity_counts`, and dividers. A link with a running count shows a loader; otherwise the text at `statusPath` picks an icon, colour and title from `statuses`; otherwise the count at `statusIdleCountPath` shows while the link is active. The server render and the live refresh draw the same thing. A link with a `statePath` shows a dot coloured by the text there: `running` and `online` are green; `queued`, `starting`, `stopping` and `interrupted` are yellow; `stopped`, `clean` and `replaced` are gray; `failed`, `offline` and anything else are red. `mobile` adds the header links and account section of the mobile menu, `aside` renders the right sidebar, and `labels` replaces the chrome strings of the sidebar controls and the mobile menu.

On the server one source feeds the counts:

```ts
createSidebarSource({
  counts: ({ req, res, type }) => countsFor(req, res, type),
  rooms: (type, params) => roomsFor(type, params),
  scope: ({ params, req, res }) => scopeViewer(req, res, params),
});
```

The source is the app's sidebar source: render mode and `createLiveSocketServer` use it with no further wiring. Render mode hydrates every shown sidebar with its live descriptor and counts, so a page load asks for nothing. When a room the sidebar follows broadcasts a `sidebar` event, the browser asks for fresh counts over the live socket (`sidebar:sync`) and gets them in the reply; no HTTP request is made, and no other event in the room triggers a refresh. The request carries only the sidebar type, path and params; the source recomputes the rooms, rebuilds the request for that path and runs `scope` before `counts`. A live server given its own `sidebarSync` uses that instead, and `sidebarSync: false` turns the socket refresh off. The browser subscribes through the runtime's `subscribe` adapter and needs no sidebar options of its own.

A minimized sidebar stays minimized across reloads with no app code. Minimize writes the `sidebar_<side>_minimized` cookie, the `sidebar` service of `attachFrontendFramework` reads it on every request into `res.locals.sidebar`, and the server render draws the sidebar and the body already minimized, so nothing collapses after load. `ProductShellSidebar` takes the state from the layout when `minimized` is not passed.

### Headings

Heading levels come from where a heading sits, not from the call site. Render titles with `Title`, never a hand-written `<h3>`. A heading outside any card is `h3`, a card's own title is `h3`, and every card nested inside another adds one level: a card inside a card is `h4`, one more is `h5`. A modal starts over: its title is `h3` and a card inside it is `h4`. `copy_card`, `copy_code_card`, graph cards and `TitleDescription` follow the same rule, and a `TitleDescription`'s children sit one level below its title.

Pass `level` to `Title` (or `titleAs` to a copy card) only for a page hero title, which is `h2`. `HeadingScope` sets the depth explicitly, for markup rendered on its own, such as a fragment swapped into a card later.

### Title Fit

With `design.titles.fit` set, every `Title` on a narrow screen is set as big as its width allows on as few lines as it can. The package tries the title on one line, then two, three and more, each time splitting the words into lines of even length, and takes the fewest lines that keep the title at least its own size; that split's longest line then fills the width, and the lines are balanced. No word is ever wider than the title's box and the title is never bigger than its size on a wide screen. Above the breakpoint nothing changes.

```ts
design: {
  titles: { fit: { below: "md" } },
},
```

`below` names a design breakpoint (`md` by default). The title font is the configured font family named first in `design.semantics.heading.fontFamily`, at `design.semantics.heading.fontWeight`; `font` (a key of `assets.fonts.families`) and `weight` choose another. The package reads that font's latin WOFF file from its Fontsource package when it generates the CSS and declares each character's width as a `--tbf-glyph-<code>` variable, with the heading's `textTransform` and `letterSpacing` applied.

`Title` writes each word and each candidate split as sums of those variables, so the server markup is already fitted on the first paint and hydration sees the same markup. A letter with a diacritic is measured as its base letter, and a character outside printable ASCII as the average letter. Pass `text` when the children are not plain text (a title built from styled spans), and `fit={false}` for a title that must keep its size, such as a modal's or a panel's; the package's own interface titles already do. `level` takes `1` for a page title. A title's ceiling is its `tbf-text-*` step from `design.scales.textSize`, or for a bare heading the largest size in its `design.semantics.h<level>.fontSize`.

### Boot

One call builds every script a shell needs before the page runs:

```ts
import { frontendBoot } from "@trebired/frontend";

meta: {
  ...frontendBoot({ locale: { routing, strategy, a11y, language, money } }),
  lang: "en",
}
```

It returns `{ bootScripts, bodyScripts }`: the head scripts that restore the scroll state and the reader's locale, and the body script that gives the header its tone before the first paint. On a reload or a back/forward navigation the scroll script also restores the reader's position itself: the browser would restore it against the first layout of a page that is still parsing and correct it when loading ends, a visible jump on a long page, so the script switches that navigation to manual restoration, keeps the page invisible until the document is parsed, then scrolls to the saved position and shows it in the same frame. `scroll`, `header` and `frames` are on unless passed `false`, and `locale` is given by a site that has one. Nothing else has to be arranged by hand.

### Unverified frames

A page shows only the frames it declares. Every `iframe`, `frame`, `object` and `embed` must carry `data-tbf-frame`; one without it is unverified. `frontendBoot()` adds a head script that hides every unverified frame with a stylesheet before the first paint, so none is ever seen, and watches the document for the rest of the page's life. An unverified frame that anything other than React inserts after the page has parsed, or places straight into `body`, such as a frame a script appends to the page, is removed. One inside the server markup or rendered by React stays in place, hidden, because React owns it and would fail to hydrate or update a node taken from under it. Either way a warning is logged under `trebired.frontend.frames`, such as `Removed tbf-unverified iframe#chat "Support" https://chat.example/widget` or `Hid tbf-unverified iframe`, through the page's logger when one is installed on the global the bundler's attribution uses, and to the console otherwise, so an app frame that lacks the attribute is found there.

`EmbedFrame`, `MapEmbed` and the editor surface carry the attribute already. A frame an app renders itself spreads `frontendFrameAttrs()` onto the element, and `FRAME_ATTRIBUTE` names the attribute for code that builds frames by hand:

```tsx
import { frontendFrameAttrs } from "@trebired/frontend";

<iframe {...frontendFrameAttrs()} src={src} title={title} />
```

The script is on unless `frontendBoot({ frames: false })` turns it off.

There is no boot step for scroll reveals: the server renders every target visible, and `bindFrontendRuntime` with `reveal.selector` shows whatever is already on screen or above it without a transition when it binds after hydration, and hides only what is still below the fold, so nothing a reader can see changes and no hydrated element is touched before React owns it. On a device that cannot hover nothing is revealed at all: a block sliding up while a finger scrolls the page reads as the layout shifting.

### Site Header

`SiteHeader` is the whole header of a content site: the sticky bar, the brand, the desktop navigation, the actions beside it, and the mobile menu behind the toggle. The menu is a full-width panel under the bar; it lists the same links, repeats the actions in a footer row, and closes on a link, on Escape, on a press outside the header and when the viewport grows past 768px. The desktop navigation appears when it fits and not at a width: the header measures the bar against its links and falls back to the menu whenever they would collide with the actions, so a site with four links keeps its bar on a tablet and a site with eight does not have to cram them at 820px. The header is server markup: `bindFrontendRuntime` binds the toggle, the sheet, the fit check, the section highlight and the search, so it needs no hydration. The links come from the application's links config (see Site Links); the header takes no links of its own:

```tsx
<SiteHeader
  actions={<LanguageMenu />}
  brand="Restaurace Střílky"
  brandHref="#top"
  labels={{ closeMenu: t("menuClose"), navigation: t("navLabel"), openMenu: t("menuOpen") }}
/>
```

A header group is a button in the bar that opens the header's sheet: a band directly under the bar, as wide as the header, painted with the bar's own surface and tone, with its content on the same gutter as the bar. The sheet opens when the pointer rests on the group and on a press; it closes when the pointer leaves the header, on a second press, on Escape, on a press or focus outside the header, and when a link in it is chosen. Pressing a group from the keyboard moves focus to its first link, and Escape returns it to the group. Every group's links are in the server markup, hidden until their group opens.

A group of plain links lays out as a list. The sitemap group lays out as columns, one per category, each under an `h5` that takes the page's own heading styles, and prints each link's description as one line under its label. In the mobile menu the same group is a disclosure with the same headings and without the descriptions, so it stays a short list. A group with `search: true` puts the site search at the top of its section and of its mobile disclosure (see Site Search); `lang` on `SiteHeader` names the language the header is rendered in, and the current locale is used without it. The sheet has no tokens: its spacing, columns and motion are the same in every application, and its colours are the header's.

A header with no links and no `menuActions` has no toggle and keeps its actions visible on a phone. `menuActions` replaces `actions` inside the menu when the two should differ, `menuIcon` and `closeIcon` replace the built-in burger, and `softRedirect` marks the links for soft navigation.

The header takes the tone of whatever is behind it, and it knows which that is before the first paint. `frontendBoot()` adds the script that does it: it runs with the document parsed, finds the band under the bar among `main`'s own children and the site footer, and marks the header `data-tbf-dark` when that band declares itself dark, which is the same marker a dark band, an inverse footer or a dark card carries. After that it follows scrolling, resizing, `pageshow` and soft navigation. There is nothing to configure and nothing per page: a page that wants a dark bar under it says so on the band, once, the way it already says it for everything else inside it. The header has no colours of its own for this: it paints with the tone's `ground`, the background every tone region carries (the page in a light region, the ink in a dark one), and its sheet, its mobile menu and every popover it opens paint with the same `ground`, so they all change together.

The header is the hydration root, so it renders itself as the `<header>` element. Server markup wraps it with `siteHeaderRootHtml(html)`, which the client hydrates through `SITE_HEADER_ROOT_SELECTOR`; the wrapper is `display: contents`, so the header still sticks to the viewport.

Colors, fonts, borders and spacing are tokens under `components.shell.header`: `root` (position, background, border, backdropFilter), `maxWidth`, `brand`, `link`, `menu` and the motion pair `motionDuration` and `motionEasing`. Sizes are not: the bar is 5rem tall, its inline padding 1.5rem and 1rem once there is room for the full bar, a brand logo 3.5rem, navigation links 0.875rem, menu links 1rem, and the toggle a 3rem button with a 2rem icon, the same in every site.

`tone` is the crossfade: `duration` and `easing`, 320ms by default, for the moment the bar changes tone as a band scrolls under it. The first paint never uses it, because the tone is decided before it. A soft navigation does not cross-fade either: `<html>` carries `data-tbf-page-swap` for the frame the page is replaced in, which holds every transition and animation at 1ms, so chrome arrives in the new page's colours instead of sliding into them while the reader is already looking at a different page.

### Site Search

Site search finds any page of a static site by its words, with no server. The package owns the whole job: reading the rendered pages into an index at build time, loading the index in the browser, matching, ranking and showing the results. The application owns which pages exist and their titles, and it writes the files the package returns.

At build time, `createSiteSearchIndex()` from `@trebired/frontend/server` takes the same per-language bodies and metadata an application already renders for its shells and returns one file per language, `tbf-search/<locale>.json`:

```ts
import { createSiteSearchIndex } from "@trebired/frontend/server";

for (const file of createSiteSearchIndex({
  locales: ["en", "cs"],
  meta: (path, locale) => ({ description: descriptionOf(path, locale), title: titleOf(path, locale) }),
  paths: allRoutePaths,
  render: (path, locale) => bodies[path][locale],
})) await Bun.write(`${outDir}/${file.path}`, file.contents);
```

Only the page's own content is read: the inside of `<main>` when the page has one, without scripts, SVG, buttons, form controls, and anything `hidden`, `inert` or `aria-hidden`, so decorative duplicates and the header and footer every page shares never match. Headings up to `h4` are kept as sections, with their `id` when they have one.

In the browser the search lives in the site header: a group with `search: true` shows the field. The index for the reader's current language is fetched the first time the field is focused, once, and only that language is searched. Every word of the query has to match; accents and case are ignored, so "prirucka" finds "Příručka". Titles outrank section headings, which outrank descriptions and body text. A result whose best match is a heading with an `id` opens that section. Each result shows a snippet with the matched words marked. Enter opens the first result, the arrow keys move between results, and Escape clears the query before it closes the header's sheet. The field's label, placeholder and messages come from the package in the header's `lang`.

### Hollow Text

`@trebired/frontend/hollow` prints outlined text with riso shapes inside its letters: `<HollowText>` takes the text as children, an optional `inks` pair, `as` for the tag and `dark` to force dark-band inks (an ancestor with `data-tbf-dark` does the same). Without `inks`, the colours come from the nearest `<HollowPalette tones={...}>`, used as given whatever their hue, so a page's hollow text matches the palette it declares; only a page without a palette falls back to the package's cool defaults. The print is sized in `em` from the text, so server markup already carries it on the first paint; after hydration each layer is swapped for a cached bitmap at the element's size.

The print is generated by `@trebired/overprint`, an optional peer dependency: install it only in an application that imports `@trebired/frontend/hollow`. Nothing else in the package imports it.

The shape generator behind the print is exported for other prints that should match it: `seeded(seed)` returns a deterministic random source, and `scatter(next, { box, font })` returns random geometric `path` art (irregular polygons, slivers and sectors) spread across a `box` of `[width, height]`, each shape sized from `font`. The same seed always returns the same shapes.

### Prose Text

`ProseText` renders a plain string in which a marked span becomes a `TextLink`, so copy kept as strings can point at another page without becoming markup. It takes `text` and an optional `softRedirect`.

A span is marked in one of two spellings, which mean the same thing. In a markdown file, a comment pair, because a markdown renderer shows nothing of it and the document stays plain wherever else it is read:

```md
Read <!--tbf:link /philosophy-->the philosophy page<!--/tbf:link--> for why.
Get it from <!--tbf:link https://github.com/Trebired tab-->GitHub<!--/tbf:link-->.
Start at <!--tbf:link /downloads reload-->the downloads page<!--/tbf:link-->.
```

In source that nothing else renders, the short form: `[the philosophy page](/philosophy)`, equal to the comment pair with no flags. A short form whose href starts with `http://` or `https://`, such as `[GitHub](https://github.com/Trebired)`, is external and behaves as the comment pair with `tab`.

The first token after the marker is the href and is required. `tab` opens a new tab and sets its `rel`; `reload` navigates fully instead of soft redirecting. Anything malformed, a missing href, an unknown flag, an unclosed pair, drops the annotation and renders the text plainly: a marker is never shown to a reader, and prose is never lost to a typo.

It is not a markdown renderer and will not become one. Bold, lists and headings stay out, because the moment copy carries markup the component that renders it owns a format, and a format has to be documented, versioned and escaped. A second annotation gets added when something needs one, not in advance.


### Quote

`Quote` sets a quotation apart from the text around it: a quote mark at the top, the words in a real `blockquote` behind a rule down the start edge, and the source, when `cite` is given, at the end under them.

```tsx
<Quote cite="- Edward Snowden, 2015">Arguing that you don't care about the right to privacy because you have nothing to hide is no different than saying you don't care about free speech because you have nothing to say.</Quote>
```

It renders as a `figure` with the source in its `figcaption`, so the words and their source stay together for screen readers. `components.primitives.quote` sets the rule (`root.borderWidth`, `root.borderColor`), the inset (`root.px`), the spacing (`root.gap`), the mark (`mark.size`, `mark.color`), the words (`text.fontSize`, `text.lineHeight`) and the source (`cite.color`, `cite.fontSize`, `cite.fontWeight`).

### Text Document Body

`TextDocumentBody` takes a document from `parseTextDocument` and renders the whole page body: `PageOutlineLayout` with one outline entry per section, a `<section>` per chapter with its heading and id, and the parts as prose articles or as disclosure cards when the document declares `parts: disclosure`. Paragraphs render through `ProseText`, so the inline link annotations work without the application touching them; pass `paragraph` to wrap each one in your own element. `minOutlineSections` decides how long a document has to be before it gets a rail, three by default, and a document that writes `outline: false` in its front matter gets none at all.

### Build Data Sources

`textDocumentsSource` and `moneyRatesSource` are build time data sources for `@trebired/bundler`. An application declares them in `.trebired/bundler/config.ts` under `data.sources` and writes no fetching code of its own:

```ts
data: {
  define: "BUILD_SITE_DATA",
  dir: "dist/data",
  sources: {
    documents: textDocumentsSource({ org: "Example", repo: "meta", slugs: ["privacy"], langs: ["en", "cs"] }),
    rates: moneyRatesSource({ base: "CZK", currencies: ["EUR"] }),
  },
},
```

Each source reads what the last build wrote through the `cached` it is handed, so a missing document keeps the words that were there before rather than dropping the page, and returns a `detail` line the bundler logs.

### Text Documents

`parseTextDocument` reads a document from a text repository: front matter, a lead, sections, and the parts inside them. A document says how it is presented rather than leaving a consumer to recognise it by slug:

```md
---
title: FAQ
updated: 2026-10-14
parts: disclosure
---
```

`parts` is `prose`, the default, or `disclosure`, which asks for an accordion. Every section and part carries an `id` slugged from its heading, diacritics folded, which is what an outline links to. Paragraphs before the first `##` are the document's lead.

### Page Outline

`PageOutline` takes `items` of `{ id, label }`, lists the sections of a page and marks the one being read. `PageOutlineLayout` takes the same `items` and the page content, and lays them out side by side: the list in a column on the left, the content beside it, the column sticking to the top of the viewport while the reader scrolls. A click scrolls smoothly to the section, instantly under reduced motion, moves focus to it so the keyboard carries on from there, and replaces the fragment in the address bar rather than stacking a history entry per jump. The column appears from 1024px, where there is room beside the content; below that the layout is a single column and the list renders nothing, because the page is still read by scrolling. Called with no items the layout renders the content alone.



Below 1024px the rail is hidden and the outline becomes a dock: a small button in the bottom corner shows the current section and opens the same outline in a popover above it, and slides away when the document leaves the screen. Choosing a section, tapping outside or pressing Escape closes it. When the current section changes, its name slides in from the direction the reader is moving. It needs at least two sections. `PageOutlineDock` renders it on its own.
### Site Links

Every link in the site chrome is declared once, under `links` in the frontend config, and the header, its sitemap sheet and the footer all read that one declaration. A link is a key, an `href`, and whether it is `external`; a label never lives in a component. An external link opens in a new tab with `rel="noopener noreferrer"`, never soft-navigates, and carries the external-link icon after its label in the bar, the sheet, the menu and the footer alike.

```ts
// .trebired/frontend/links.ts
import type { FrontendLinksConfig } from "@trebired/frontend/config";
import cs from "./../../src/frontend/components/chrome/site/i18n/cs";
import en from "./../../src/frontend/components/chrome/site/i18n/en";

export const links: FrontendLinksConfig = {
  links: {
    about: { href: "/about" },
    discussions: { external: true, href: "https://github.com/orgs/Example/discussions" },
    downloads: { href: "/downloads", site: "app" },
    home: { href: "/" },
    privacy: { href: "/privacy" },
  },
  categories: { community: ["discussions"], organization: ["about"], legal: ["privacy"] },
  messages: { cs: cs.links, en: en.links },
  sets: {
    main: {
      header: ["home", "about", { group: "everything", search: true, sitemap: true }],
      footer: { columns: [["organization", "community"], ["legal"]], note: ["privacy"] },
    },
    app: { header: ["downloads"], footer: { columns: [["organization"]], site: ["downloads"] } },
  },
};
```

- `links` maps each key to its `href`, its `site` when the path belongs to one of several sites built from the same code, and `external`.
- `categories` groups link keys under a heading. A footer column is a list of categories; the sitemap is a list of categories too, all of them unless a set names its own under `sitemap`.
- `sets` name what each site shows: its `header` (link keys, and groups with `links` or `sitemap: true`, optionally `search: true`), its `footer` (`columns`, the `note` links and the `site` band) and the `site` it renders on, which is the set's own name unless given.
- `messages` holds, per locale, `links` (every link's label), `descriptions` (the line under a label in the sitemap), `categories` (every category's heading) and `groups` (every header group's label). Point them at the application's own i18n files rather than writing copy into the config.
- `icon` replaces the external-link icon, `remixicon:external-link-line` by default.

The config is checked when it is read: a key a set or category names that no link defines, a link, category or group without a label in some locale, or a header group with neither links nor the sitemap is refused with the path that is wrong. At runtime the application hands the same object to `configureSiteLinks(links, { set, origins })` once, in its server entry and its client entry, the way it hands over its language and money config. `set` names the set this site renders. A link whose `site` is not the set's own is written with that site's origin from `origins`, and with the reader's locale handed over, so a product site's footer can link to the organization site that builds it.

### Link Categories

A footer group and a section in the header's mobile menu are the same link category: a heading and the links under it. Both render `SiteLinkCategory`, so the space between the heading and its links and the space between the links are the same in both places. `components.shell.category.gap` sets the first and `components.shell.category.linksGap` the second; without them the category reads `components.shell.footer.column.gap` and `components.shell.footer.links.gap`, and then `gap-sm`. Categories that follow each other in the menu are spaced like the groups in a footer column: `components.shell.category.spacing`, else `components.shell.footer.column.groups.gap`, else `gap-lg`.

### Site Footer

`SiteFooter` takes a `brand`, a `tagline`, `social` links and a `note`; its columns of links, the links of a site band and the links beside the note come from the links config (see Site Links). On a site that stands for itself they fill the whole footer: the brand on the left, the columns on the right. A site that belongs to someone else passes `site` as well, carrying that site's own `brand`, `tagline` and `social`, and its set lists the site's own links under `footer.site`. That becomes a band above the first, with a rule between them: this site on top, and under it the owner's mark, one line saying who builds the site, and the columns that belong to the organization rather than to the product. One footer, one ground, two parts.

That is the whole mechanism for telling the two apart, and it is deliberate: a column heading cannot say whose links these are, because every column looks equally weighted, while a mark is read before it is read. The two parts share one ground, because a second background reads as a second footer rather than as the rest of this one. Give the bands the same heading names on every site so a reader learns one map, and let the same label appear in both bands when both genuinely have one, such as a brand page per site.

`credit` credits whoever made the site at the end of the note row: "Made by Trebired", in the reader's language ("Vytvořil Trebired" in Czech), with "Trebired" linking to trebired.com in a new tab like any other outside link. A site Trebired built for a client turns it on with `credit`; a site made by someone else passes `credit={{ href, name }}`. It is off unless a site asks for it.


### Bottom Bar

`BottomBar` renders the mobile bar at the bottom of the viewport from an `items` array. An item with `href` is a link, one with `controls` toggles a mobile nav, one with `onClick` alone is a button, and one with `node` renders whatever it carries. `ProductShellBottomBar` is that component with a product shell's own items. `components.shell.bottomBar` tokens cover its height, background, border, radius, shadow and item colors.

### Tabs

`Tabs` with `TabList`, `TabButton` and `TabPanel` is the plain tab set; `tabs()` with `tab_panel()` adds routed families and nested tabs: put a `tabs()` directly inside a `tab_panel()`, or first inside one wrapper there, and the outer bar shows an arrow under its selected tab while that panel is open. It is plain server markup and CSS (`:has()` and anchor positioning), so it is right on the first paint, with no option to set and no script. Both render the same tab list and buttons, so one `components.primitives.tabs` block styles both: `list.gap`, `root` (`height`, `paddingInline`, `border`, `radius`, `color`, `background`, `fontFamily`, `fontSize`, `fontWeight`), `states.hover` and `states.active` (`background`, `border`, `color`), and `responsive.mobile` (`height`, `fontSize`). Switching tabs animates the incoming pane in both: `motion.duration`, `motion.easing` and `motion.offset` set it, and readers who reduce motion see no animation.


`picker()` with `picker_panel()` is a choice between options shown as cards (icon, title and description, the same cards as `select`), where each card shows its own panel underneath: `picker({ familyKey, items: [{ route, panelId, title, description, iconSpec, disabled }] })` and one `picker_panel({ familyKey, route, id: panelId, defaultActive, children })` per card. It runs on the tabs engine, so the choice lives in the URL as `?tab-<familyKey>=<route>` like any tab family: a link or a reload opens the same card, and the server renders it already chosen. Click, Enter or Space chooses a card and the arrow keys move between cards; a disabled card cannot be chosen. `pickerValue(element)` reads the chosen route on the client, and a picker sends the same `tabs:change` event as tabs.
### Motion

Every animation the package runs reads its timing from the component config, so a config owns all motion: `primitives.tabs.motion`, `primitives.dropdown.motion`, `primitives.toggle.motion`, `primitives.loader.motion`, `primitives.progress.motion`, `primitives.steps.motion`, `primitives.wizard.motion`, `surfaces.hairline.motion`, `surfaces.visibility`, `shell.header.burger`, `shell.header.tone`, `media.carousel.motion`, `media.embedFrame.motion`, `media.expandableImage.motion`, `media.lightbox.motion`, and the existing `overlays.modal.motion`, `overlays.tooltip.motion`, `primitives.textLink.motion` and `shell.outline` marker and dock timings. Animations that run from script read the same tokens from the computed style, so a stylesheet and a script cannot disagree.

### Popover Trigger

A popover trigger draws no arrow by default. `components.overlays.popover.trigger.indicator` sets `display` (`block` shows the arrow on every trigger) and `size`; `PopoverTrigger` takes `indicator` to show or hide it on one trigger.

### Disclosure

`disclosure()` and `DisclosureButton` read `components.primitives.disclosure`: `root.padding` (a disclosure given a `container`), `trigger` (`color`, `fontSize`, `fontWeight`), `indicator` (`size`, `color`, `offset`) and `panel.gap`, the space between the trigger and the opened content. Without it they keep their current look.

### Dividers

`tbf-divided` draws a hairline between the children of a layout, next to the layout and gap classes: `<div class="tbf-column tbf-gap-xs tbf-divided">`. The line belongs to the layout, not to the items, so a card or a row inside keeps its own box. It sits in the middle of the gap, at the edge between items when there is none, and runs vertically in a `tbf-inline-row`. It skips hidden children, scripts and templates, and it looks through a `search-item` wrapper, so a list a search filters stays divided without a line above the first visible item. The log viewer's lines are divided this way.

### Text Marks

`textarea({ highlight: /\[[^\]]*\]/ })` marks every match in red while the person types, with the same value and events as a plain `textarea`. A textarea cannot colour part of its text, so it draws the marks in a layer over the text and keeps both scrolled together. `useTextHighlight(ref, pattern, { exclude })` from `@trebired/frontend/react` does the same for a `contentEditable` element through the CSS Custom Highlight API, so the DOM and the saved HTML stay untouched; it returns a function to call after changing the content from script, and `exclude` is a selector for text to leave unmarked.

### Tab Routes

Tabs keep their selection in the query string, one `tab-<familyKey>` parameter per family, so nested tabs are addressed by one parameter per level. `tabRouteUrl(url, steps)` builds that URL from `{ familyKey, route }` steps. On the server, `tabSectionRedirect({ sections, target })` turns a path segment into a redirect to the tabbed page, so a path such as `/@someone/repositories` can land on the matching nested tab:

```ts
app.get("/@:username/:section", tabSectionRedirect({
  sections: {
    repositories: [
      { familyKey: "profile", route: "platform" },
      { familyKey: "profile-sections", route: "repositories" },
    ],
  },
  target: (req) => `/@${req.params?.username}`,
}));
```

Unknown sections fall through to the next handler. The request's own query is kept, and `redirectToTabs(req, res, { target, steps })` does the same for a handler that has already resolved its steps.

A tab's `number` is rendered on the server. When the list behind it changes in the browser, `setTabNumber(familyKey, route, value)` from `@trebired/frontend` updates the count on that tab, and `null` removes it.

### URL State

What a page has selected belongs in its URL, so a reload lands in the same place. `useCurrentUrl()` from `@trebired/frontend/react` returns the URL as a `URL` on the server and in the browser and re-renders when it changes. `updateUrl(url)` from `@trebired/frontend` changes it without a navigation, so the page keeps its content and back and forward stay in the page. `updateUrl({ query: { q: "text", page: null } })` patches the query and leaves the rest, a value of `null` removes the key, and `{ replace: true }` adds no history entry, for typing and filters.

```tsx
const url = useCurrentUrl();
const folder = url.pathname.split("/")[2] ?? "inbox";
button({ onClick: () => updateUrl("/mail/sent") });
```

The server route has to accept the same paths, because a reload asks it for them.

### Live Regions

A region of the page keeps itself current from a socket channel, without touching anything around it. Give `LiveRegion` the channel and room it belongs to and the events that change it:

```tsx
<LiveRegion region="repository-transfer" channel="/repositories" room={`repository:${id}`} event="settings">
  {transferCard}
</LiveRegion>
```

When one of those events arrives, the page is fetched once in the background and only that region's content is replaced. Modals, scroll position, tabs and the rest of the page stay as they are, form input inside the region is kept, and events that arrive together cause one fetch. A live list refreshes only its own list the same way. `refreshElements([element])` refreshes regions on demand.

### Live Channels

This package listens; it hosts no socket. Channels belong to the application's systems and are served by `@trebired/sockets`. Every live component names a channel and a room, and subscribes through `connectChannel` from `@trebired/sockets/client`:

- `LiveRegion` takes `channel` and `room`.
- `entity_list({ live: { channel, room, event } })` refreshes a live list.
- `card_body({ live: { channel, kind, id } })` swaps a live card.
- `useLive(channel, room, options)` and `connectLiveFields({ channel, room, fields })` from `@trebired/frontend/live` follow a room's data.
- The log viewer takes `channel` and `room` in its config. It receives `log` events from the room and asks the room's `bootstrap` request for the first page with the viewer's own filters (`includePlatform`, `limit`, `with_style`).
- Each log line with an entry `id` carries the element id `logLineElementId(id)`, so a link points at one log line through the element highlight: `softRedirect(logsPageUrl, { highlight: logLineElementId(id) })`.
- `renderSharedSteps` takes an `href` on a step, and optionally a `highlight` element id. That step's row becomes a link (`role="link"`, Enter or click) that opens the address with a soft redirect and highlights that element there.
- A steps panel's progress bar shows how far the action got and its stage, without a percentage: `bar({ showLabel: false })` leaves the percentage out, and the steps panels always draw their bar that way.
- A steps panel only displays steps; the application owns them. Pass the latest run as `record` and the panel renders those steps on the server, collapsed, with the same markup the controller draws. `renderStepsPanel(panel, steps)` redraws the list, the title and the copy line, which shows the last step's message, and `progress(panel, percent)` sets the bar. `readStepsPanelRecord(panel)` returns the record the panel was rendered with, so a client can continue from it.
- A step with `final: true` ends its run. The panel is titled "Last steps" while its last step is final and "Steps" otherwise, so send `final: true` on the step that closes a run.
- A group of steps can be the application's own card: `groupHeaders: { [groupKey]: node }` on either panel renders that card for its group, both on the server and when the controller redraws, and the group's steps go wherever that markup places `steps_group_slot()`, with `steps_group_count()` showing how many there are. A process page passes a card holding its publication card and a `Steps` disclosure, the disclosure labelled with the count and holding the slot. Markup without a slot gets its steps right after it. A disclosure inside the group keeps its open state when the controller redraws the steps.
- The dynamic sidebar subscribes to the rooms its source names. A plain room is resolved to the channel that owns its kind through `channelOf` from `@trebired/sockets/server`; `sidebarRoom(channel, room)` names the channel explicitly. It refreshes its counts through the `sidebar:sync` event on the channel passed to `createSidebarSource({ channel })`. Register `createSidebarSyncHandler()` from `@trebired/frontend/server` as that event on the channel.

Every listener ignores the `snapshot` event a room sends on subscribe, because the page already rendered that state. A listener passed as `subscribe` (`(channel, room, onChange) => cleanup`) replaces the default subscription.

### Runtime Buttons

`start_button`, `restart_button`, `stop_button` and `force_stop_button` take a `runtime` state and decide on their own whether they can be pressed:

```tsx
start_button({ runtime: { status: process.status }, type: "submit" });
stop_button({ runtime: { status: processes.map((item) => item.status), locked: archived } });
```

`status` is one runtime status (`queued`, `starting`, `running`, `stopping`, `stopped`, `failed`) or a list of them; with a list, the button is on when its action fits at least one. Start fits a stopped or failed runtime, Restart and Stop a running one, Stop also a queued or starting one, and Force stop also a stopping one. `locked` turns the button off for good, for blockers such as an archived record, and `waiting` turns it off until the next update, for a page that is reconnecting. `pendingAction` is the action already in flight: while one runs, only Stop stays on, and while a stop runs, only Force stop.

The same rule is `runtimeActionAllowed({ kind, status, stopMode, pendingAction })` from the root entry. In the browser, `applyRuntimeActionStates(buttons, { status, pendingAction, waiting, busy })` applies a new status to buttons rendered with `runtime`; it skips locked buttons and keeps `busy`, the button whose action is running, off. `runtimeButtonsIn(root)` lists those buttons inside an element.

### Element Highlight

A link can point the reader at one element on the page it opens. Name the element by its id: the page is opened by soft navigation, the element is scrolled into view if it is off screen, and a ring is drawn around it for about a second and a half. Only ids are used, never classes or selectors, and the ring is drawn in its own layer, so the element itself is not changed and its parents cannot clip it.

```tsx
card_body({ actionTrigger: { href: "/repositories/42", highlight: "repository_transfer_7" }, title: "Transfer" });
<a href="/settings" {...highlightAttrs("billing_card")}>Billing</a>;
highlightElement("billing_card");
softRedirect("/settings", { highlight: "billing_card" });
```

When a navigation falls back to a full page load, the highlight is applied after the load. An element that the page adds later, such as a log line that arrives over a socket, is highlighted when it appears, for up to ten seconds or until the next navigation. Nothing happens when no element has that id by then. The ring takes `--tbf-highlight-color`, `--tbf-highlight-width`, `--tbf-highlight-glow` and `--tbf-highlight-duration`, and holds still under reduced motion.

### Graph Timeline

A graph that holds more history than fits on one chart takes `timeline`. Pass the whole history in `datasets`, or in `points` for a single series: the chart draws one window of it, five minutes by default, and a strip under the chart draws all of it with the window marked on it and the highest peaks of each dataset as markers.

```tsx
cpu_graph({ datasets, live: isRunning, timeline: { windowMs: 5 * 60 * 1000, peaks: 3 } });
```

Clicking the strip moves the window there and dragging it pans; a peak marker moves the window to that peak and names its value and time in a tooltip. The strip is a slider for the keyboard: the arrows pan by a quarter of the window, Page Up and Page Down by a whole window, Home and End jump to the start and the end. While the window sits at the end of a `live` graph it follows new samples, and the strip offers "Latest" once it is moved away. A history no longer than the window gets no strip. `timeline: true` takes the defaults. A point that stands for several samples, such as a minute of an archived history, can carry `peak`, its highest value: the strip draws and marks that peak while the chart draws `value`. `numericHistoryToPoints` takes a third reader for it.

When the history is longer than the window, a toolbar above the strip offers longer windows (one hour, six hours, one day and seven days, each only when the history is longer) and, once the history covers more than one day, a `DatePicker` that moves the window onto the chosen day. Days without data are disabled. A window that holds more than 240 points is drawn as 240 evenly spaced buckets, each the weighted average of its points, so the time axis stays true to time; a bucket with no data is left empty.

`live: false` marks a graph whose data has ended, such as a stopped process. Its time axis shows clock times instead of counting back to "now", and so does a timeline window that does not sit at the end. A history longer than three days shows dates only.

### Date Picker

`DatePicker` from `@trebired/frontend/react` picks one day without the browser's native calendar. `value`, `min` and `max` are local `YYYY-MM-DD` keys, and `onChange` receives the chosen key; `isDateDisabled` turns off single days. The calendar opens in a panel on the layer root, starts the week on the locale's first day and names months and weekdays through `Intl`. The arrows move by a day or a week, Page Up and Page Down by a month (with Shift by a year), Home and End to the start and end of the week, Enter picks and Escape closes and returns focus to the button.

```tsx
<DatePicker label="Day" lang={lang} max={lastDay} min={firstDay} onChange={setDay} value={day} />
```

`date_field` from `@trebired/frontend/react` is the form version: it needs no React state and works on a server-rendered page. It renders a hidden input named `name` with a local `YYYY-MM-DD` value (empty when no day is set), a trigger that shows the day or the `placeholder`, and a calendar panel that `bindFrontendRuntime` fills in. `min` and `max` disable days outside the range, and the panel has Clear and Today buttons. Each pick fires `change` on the hidden input. Without a visible `label`, `aria-label` names the field for screen readers next to the shown day; `disabled` turns off the trigger and keeps the value out of the form.

```tsx
{date_field({ label: "From", lang, name: "date_from", value: filters.dateFrom })}
```

`color_picker` (also `ColorPicker`) picks a colour without the browser's native colour input. It is server markup that `bindFrontendRuntime` binds, so it works in a plain form: the value travels in a hidden input named `name`, as a lowercase `#rrggbb` or empty. The trigger shows the swatch and its value; its panel lists `swatches` (24 calm colours from `COLOR_SWATCHES` by default) and takes a typed hex colour. Unless `automatic={false}`, the first option is "Automatic", which leaves the value empty so the application picks one. Every change fires `change` on the hidden input, so a submit-on-change form reacts.

`distinctColor(used)` picks that colour: the swatch furthest, in OKLab, from every colour already in use. `normalizeHexColor` and `colorDistance` come with it from the root entry, so a server can pick the colour itself.

```tsx
color_picker({ label: "Color", lang, name: "color", size: "sm" })
```

### Content Management

`@trebired/frontend/cms` lets an editor application change the content of a site without touching its code. The developer decides what is editable and within which limits; the editor changes values only inside those limits.

Turn it on in `.trebired/frontend/config.ts`. It is off by default, and with it off the components render their content and nothing else:

```ts
cms: {
  enabled: true,
  editorOrigins: ["https://editor.example"],
},
```

Declare the content model once with `defineContent`. Ids are lowercase and dotted. A collection is a list of items with its own fields, bounded by `min` and `max`; `slugFrom` gives every item a slug, so a list of posts, team members or questions can each have a page of its own:

```ts
const content = defineContent({
  fields: {
    "home.title": cmsField.text({ label: { cs: "Nadpis", en: "Title" }, maxLength: 80, required: true }),
    "home.body": cmsField.richText({ label: "Body", marks: ["bold", "italic", "link"] }),
    "home.photo": cmsField.image({ label: "Photo", aspect: 16 / 9 }),
  },
  collections: {
    posts: cmsCollection({
      label: "Posts",
      slugFrom: "title",
      fields: { title: cmsField.text({ label: "Title", required: true }), body: cmsField.richText({ label: "Body" }) },
    }),
  },
});
```

Field kinds are `text`, `richText`, `image`, `link`, `date`, `number` and `toggle`. Rich text is stored as paragraphs and lists of runs, never as HTML, and only the marks the field allows pass validation.

Wrap the page in `CmsProvider` with the schema, the content document and the locale, and render values with `CmsText`, `CmsRichText`, `CmsImage`, `CmsLink` and `CmsCollection`. `useCmsValue`, `useCmsCollection` and `useCmsItem` read the same values for anything the components do not cover. Pass `enabled` from the app's config on the server and in the browser alike, so both render the same markup.

```tsx
<CmsProvider document={document} enabled={cms.enabled} locale={lang} schema={content}>
  <CmsText as="h1" field="home.title" />
  <CmsCollection id="posts" render={(post) => <CmsText field={post.field("title")} />} />
</CmsProvider>
```

Published content lives in the app's database, not in its repository. Three tables, named with the package prefix (`<prefix>_cms_content`, `<prefix>_cms_versions` and `<prefix>_cms_media`), hold the current document per site, every published version and the images. Content is never stored in the repository. `site` is the key the site and the editor share, `cms.site` in the config, which defaults to `content` (`CMS_DEFAULT_SITE`); one database can hold several sites under different keys. The editor writes them with `publishCmsContent(query, { site, document, media, message, publishedBy })`, where `query(text, params)` runs one statement and returns rows, and reads them back with `readCmsContent`, `listCmsVersions` and `readCmsVersion`. A site's build calls `readCmsDocument()` and `copyCmsMedia({}, outDir, publicDir)` from `@trebired/frontend/server`, passing `{ site }` only when it set its own `cms.site`; both connect to `DATABASE_URL` through Bun's SQL client and return empty content when it is not set. `writeCmsManifest` writes the content model to `.well-known/<prefix>-cms/schema.json` in the build output, where an editor reads it.

Edit mode loads only inside a frame whose parent is one of `editorOrigins` and that opened the page with the edit parameter and a nonce. It outlines editable fields and collections, edits plain text in place within its limits, reports every other selection to the parent, and shows the draft content the parent sends without a rebuild. The site never writes content itself; the editor publishes into the database and rebuilds the site.

## Configuration

### Design

`design` config owns palette, semantic tokens, scales, active feedback, shadows, and component styling values. The package stays style-generic and does not hardcode application colors.

### Runtime

`runtime` config owns browser systems such as theme state, navigation hooks, boot scripts, and runtime adapters.

### Icons

`assets.icons.mode` is `"server"` by default. In server mode, browser icon binders fetch SVG from `assets.icons.endpoint`, usually `/__icons/svg`, and an app must attach the icon server helper.

Static apps set `assets.icons.mode: "static"` and `assets.icons.endpoint: false`, then register a build-generated icon cache before calling `bindFrontendRuntime(document, { icons: { mode: "static" } })`.

### Presets

A preset is a frontend config another package ships. An application names it under `presets.use`, the same way it names a Code Discipline preset:

```ts
import { defineConfig } from "@trebired/frontend/config";

import { containers } from "./containers";

export default defineConfig({
  forVersion: "29.11.0",
  presets: {
    use: ["@trebired/configs/frontend/preset_01"],
  },
  containers,
});
```

A name is `<package>/frontend/<preset>` and reads `.<organization>/frontend/<preset>/config.ts` from that package, so one package carries many named presets for many tools, and a preset written for another tool is refused. Resolution, the `forVersion` check against the installed `@trebired/frontend`, and the rule that a preset declares no presets come from `applyPresets` in `@trebired/utils`, the same system every Trebired tool uses. Presets merge in the order listed and the application's own config merges over them: objects merge key by key, any other value replaces. The preset's files count as config dependencies, so editing one rebuilds the stylesheet.

### Touch Targets

Buttons, choice rows, text inputs and dropdowns are at least `--tbf-target-min` tall, 2.75rem by default. A config sets it once with `design.semantics.targetMin`; a dense product sets `1.5rem`, still the AA floor. A region carrying `data-tbf-dense` drops to the dense floor locally. A text input and a dropdown share one box height, `max(--height-input, --tbf-target-min)`, so they line up in a row.

### Field Labels

`input` and `textarea` take `label` and render it as `tbf-label` above the control with an `xs` gap, the same as a dropdown's label, so a form needs no label markup of its own.

### Extra CSS

`css` in the config is a string added to the end of the generated stylesheet, for CSS another package builds, such as the print grain:

```ts
import { printGrainCss } from "@trebired/overprint/grain";

export default defineConfig({ css: printGrainCss() });
```

### Fonts

`assets.fonts.families` declares each typeface from its Fontsource package: `package`, `family`, `subsets`, `weights` and `styles`. The package writes an `@font-face` for every combination, and the bundler emits the files.

`preload` names the weights the first screen of every page uses, so the browser fetches them with the stylesheet instead of after it. `preload: [400, 700]` preloads those weights in each of the family's subsets and styles, `true` preloads every weight the family loads, and a family without `preload` is not preloaded: its files load when text first uses them. A preloaded file the page does not use is a wasted download and a browser warning, so list only the body text and title weights every page opens with. Each weight in `preload` must also be in `weights`.

```ts
fonts: {
  families: {
    body: { package: "manrope", subsets: ["latin", "latin-ext"], weights: [400, 500, 600, 700], preload: [400, 700] },
    title: { package: "urbanist", subsets: ["latin", "latin-ext"], weights: [800], preload: true },
  },
}
```

`loadConfig()` returns the file names to preload as `fontPreloads`, and `generateFontPreloads(config)` gives the same list for a config object.

### Accessibility

`a11y` config owns the three settings a visitor sets for themselves: animation, text size and contrast.

```ts
a11y: {
  cookie: false,
  defaults: { contrast: "system", motion: "system", textSize: 100 },
  textSizes: [100, 125, 150, 200],
}
```

`motion` is `"system"`, `"reduce"` or `"full"`. `contrast` is `"system"`, `"normal"` or `"high"`. `textSize` is one of `textSizes`. `cookie` adds a `ui_a11y` cookie beside the `localStorage` entry, for a server that renders the setting itself; it is off by default, because a static site has no server to read it.

A site passes the configured block to its one boot script so the settings apply before first paint:

```ts
const a11y = configureFrontendA11y(frontendConfig.a11y);
createLocaleBootScript(routing, { a11y, language, money, strategy });
```

Without that, the attributes are written by the runtime after hydration instead, and the page paints once with the wrong setting. The boot script writes four attributes on `<html>`: `data-tbf-motion-pref` is the choice, `data-tbf-reduce-motion` is the resolved `on`/`off` that CSS and motifs read, `data-tbf-text-size` is the percentage, and `data-tbf-high-contrast` is the resolved `on`/`off`.

`<AccessibilityMenu id lang />` renders the control as a popover, the same shape as `LocaleSwitcher`. `motionReduced()` is the predicate every animation checks; it reads the resolved attribute first and the media query only when no attribute is set, so an explicit "animation is fine" beats an operating system that asks for less. `announce(message)` speaks into the one polite live region the package renders. `contrastRatio(foreground, background)` returns a real WCAG ratio, with sRGB linearisation and alpha composited over the backdrop, and returns `null` rather than a guess for a colour it cannot parse, including `oklch()`; `meetsContrast(ratio, kind)` checks it against 4.5:1 for text, 3:1 for large text and 3:1 for non-text.

#### Touch targets

`--tbf-target-min` is the pointer target floor and defaults to `2.75rem`, which is 44px. That is WCAG 2.5.5 at level AAA. A dense surface opts down to `--tbf-target-min-dense`, `1.5rem`, by carrying `data-tbf-dense`; 24px is what WCAG 2.5.8 at level AA asks for. The opt-down is an explicit attribute on the surface. It is not a silent exception, and a surface that carries it is still accountable for the AA floor.

### Containers

`containers` config declares the boxes an application lays its pages out with, and the package emits a class for each one. A container is the application's own: it names it, it owns the name, and nothing is imported to use it. `<div class="card">` is the whole API.

```ts
containers: {
  card: {
    style: { display: "flex", flexDirection: "column", gap: "var(--tbf-gap-md)", padding: "var(--tbf-gap-md)" },
    on: { hover: { borderColor: "var(--tbf-focus)" } },
    at: { md: { padding: "var(--tbf-gap-sm)" } },
    parts: { header: { style: { display: "flex", justifyContent: "space-between" } } },
    variants: { muted: { style: { background: "var(--tbf-surface-muted)" } } },
  },
}
```

That emits `.tbfm-card`, `.tbfm-card:hover`, `.tbfm-card__header`, `.tbfm-card--muted`, and the `md` block inside the matching `@media (max-width: …)` query. The config names the container `card`; the package writes the prefix.

Two prefixes, because there are two kinds of ownership. `tbf-` is what the package owns outright, and an application may never write into it. `tbfm-` is tbf-managed: the application names the container, owns it and changes it, and the package only turns it into CSS. A container name may not start with either prefix. `style` is the base, `on` keys a selector suffix (`hover`, `focus-visible`, or anything starting with `:`, `[` or `&`), `at` keys a breakpoint the design declares, `parts` are `__element` children and `variants` are `--modifier` siblings.

`tone: "light"` or `tone: "dark"` on a container, a part or a variant gives it the package's own palette for that tone, the same mixin the package uses internally. A light surface inside a dark band says `tone: "light"` and stays readable; nothing is copied.

`frost: true` on a container, a part or a variant frosts the body text inside it: every paragraph, plain list item (one without a class, so a list of cards is not frosted), quote, caption and definition gets a blur of whatever lies behind it, so a print or a photo under the words turns into soft tone there while the text keeps its own colour. The blur adds no colour and has no box: after hydration the runtime reads the lines of each frosted block and shapes the blur around the words themselves, a soft band along every line that a little turbulence makes uneven, so it reaches about half an em past the text and fades out irregularly, the way frost would, instead of filling the block's whole width with a straight edge. It shapes the blur again when the block resizes, its text changes or the fonts load. Until then, and without the runtime, the blur fills the block and fades out over `1.5rem` at its edges. It is written at no specificity, as an `::after` on each text block that sits in the lowest layer of the surrounding stacking context, under every piece of text there, so it blurs only the background and the art beneath and never another block's words; art that should be frosted sits below the text, at a negative `z-index` or in a layer under a text wrapper that is its own stacking context, and a block inside a list item, a quote, a caption or a definition is not frosted twice. Titles are never frosted. `--tbf-ui-frost-blur` sets the blur (6px) and `--tbf-ui-frost-feather` the fade (1.5rem). A block with an opacity below 1, a filter, a mask or a blend mode sees nothing behind itself, so frosted text is dimmed with its colour, for example `color-mix(in srgb, currentcolor 78%, transparent)`, never with `opacity`. A device whose main input cannot hover, `(hover: none)`, paints no blur: a live blur behind every paragraph is what makes a phone stutter while it scrolls, so there the block gets a 72% tint of the ground it sits on, faded at its edges, and the runtime measures nothing. The glass filter switches off on the same condition.

Every value comes from the config token helpers, and a package token written as a string is refused when the config is read:

```ts
import { defineContainers } from "@trebired/frontend/config";

const card = {
  style: { background: token.frontend("page"), border: token.border(semantic.borderSurface1), padding: token.gap("md") },
  tone: "light",
};
export const containers = defineContainers({ card });
```

`token.css` composes one value out of several, for example `token.css\`min(${token.variable("band-max")}, 100%)\``.

A container name is kebab-case and may not start with `tbf-` or `tbfm-`, both of which the package writes itself. An unknown field, an undeclared breakpoint and a non-scalar value are all refused when the config is read, with the path that is wrong.

Use it for every box an application would otherwise wrap in a component of its own: a card, a band, a panel, a cell, a row. The package ships no such components, so there is nothing to import and nothing to keep in step.

#### Containers on package components

The package draws no box of its own and gives no box a look. `container({ name, variant, … })` is the one box element: it renders the class of the container the application named, `tbfm-<name>`, and `tbfm-<name>--<variant>` with a `variant`. It takes the same layout options as a stack (`gap`, `padding`, `center`, `grow`, `scroll`, …), plus `as`, `href` and `softRedirect`.

```tsx
container({ name: "card-01", gap: "sm", children: <Title>Details</Title> });
```

Every package component that renders a box takes its container from the caller, by name. There is no default and no mapping: a component given no container renders its boxes unstyled.

| Prop | What it names | Components |
| --- | --- | --- |
| `container` | the component's own boxes | `copy_card`, `copy_code_card` (the card and its code block), `key_value` (its rows box), `bar`, `disclosure`, `search`, `entity_list`, `summary_card`, `title_description_card`, `titleDescriptionCard`, `card_body`, `card_item`, `code_block`, `canvas_panel` and `CanvasPanel` (the header), `wizard` (each step), `graph` (panel, toolbar and detail groups), `contributions_graph`, the file tree (`FileTreeView`, `renderFileTreeExplorer`), the editor (`editor_surface`, `editor_body`, `editor_sidebar`, `editor_content`, the viewer apps), `shared_steps_panel`, `runtime_action_progress` and `runtime_controls_card` (the card and its steps disclosure), `logs_view` (header, platform toggle, stats and detail modal), `source_language_visualizer` and its modal, and `ProductShellNav` (the sidebar controls) |
| `itemContainer` | each entry of a list the component renders | `select` (each choice), `summary_card` (each stat), `shared_steps_panel`, `runtime_action_progress` and `runtime_controls_card` (each step), `logs_view` (each line), `RecentPages` (each page), `source_language_visualizer` (each language) |

```tsx
copy_card({ container: "card-01", rows, title: "Details" });
logs_view({ container: "card-01", itemContainer: "card-03", config });
runtime_controls_card({ actions, container: "card-01", itemContainer: "card-02", steps, title: "Controls" });
```

`key_value` boxes its rows only when it is given a `container`; a `disclosure` with a container pads its content by its `rootPadding` token. Steps and log lines that arrive after the page loads take the same item container: the panel and the log view carry it to the client in their own markup.

States are generic attributes for the container to style with `on`: a chosen entry carries `data-tbf-selected="true"` and an entry left out carries `data-tbf-excluded="true"`.

```ts
containers: {
  "card-02": {
    style: { border: hairline, borderRadius: ui.radiusLg, padding: "9px 12px" },
    on: { "[data-tbf-selected=\"true\"]": { background: semantic.backgroundSurface1 } },
  },
}
```

Container rules are ordinary class rules, written before the package's utilities and component styles: a utility class on the same element, such as the `padding` a call passes, wins over the container.

### Button variants

`design.components.primitives.button.variants` configures `chrome`, `danger`, `ghost`, `primary` and `secondary`. `chrome` is the header's own look: a compact quiet outline over whatever it sits on, and what the language switcher, the accessibility trigger and the choice rows in radio and checkbox groups all render as, so the three cannot drift apart. It is shorter than a content button and opts into the dense pointer tier, which is why it stays at 2rem beside a 2.75rem button. A variant may set `bg`, `border`, `color`, `radius`, `height`, `padding`, `fontSize` and a `states.hover` block.

A button centres its content. `align: "start"` lines the icon and label up on the start edge instead, for a column of buttons that reads as a list, such as an in-page navigation. A `disclosure` given `button: { size, variant }` renders its trigger as that button, start-aligned and full width, so a group heading sits in the same list as the buttons inside it. Its panel opens with the list's own row gap and indents what it holds by `gap-sm`.

Write only static values there. A variant value is emitted as a custom property on `:root`, so a `var()` written into config resolves once at the root and inherits already resolved. Leave the token unset and the rule's own fallback resolves it per element.

### Glass

`design.glass` is for a surface that lies over the page and lets it through. The glass has two fills. `--tbf-glass-bg` is clear and is what any surface that asks for glass gets; `--tbf-glass-tint-bg` carries the tint. `tint` is `light`, `dark` or `none` and sets the tinted fill: `light` is `--tbf-page`, `dark` is `--tbf-ink`, so a tinted pane matches the page exactly where nothing is behind it and reads as a material only where something is. `clear` sets the untinted fill, and `color` with `opacity` overrides the tint. Both shades are always emitted as `--tbf-glass-tint-light-bg` and `--tbf-glass-tint-dark-bg`.

The site header bar and the header's mobile menu do not take it. They are opaque: the bar fills with the page colour, or with the ink on a page whose first band is dark, and the menu fills to match. Chrome that carries the navigation is read at every scroll position, so it supplies its own ground rather than borrowing whatever happens to pass under it.

The chrome takes its tone from the markup, not from a measurement. A region that is dark says so with `data-tbf-dark`, or `data-tbf-tone="dark"`, which applies the dark tone to everything inside it. A page whose first band under the header is dark gives the header the dark tone through one rule, `body:has(main > [data-tbf-dark]:first-child)`, so the bar and its mobile menu are the page's own ink and ground from the first paint, with no script. The bar holds that tone for the whole page: it does not change as the page scrolls.

Nothing measures what is painted behind an element. A colour is either the palette's or declared by the markup.

A popover, a dropdown panel, a tooltip and a modal do not take it. They stand on the page rather than lying over it, they carry controls and text, and they appear over content they know nothing about, so each fills with `--tbf-surface` through its own token. For the same reason they are contrast surfaces rather than contrast items: their tone comes from the fill they supply, not from a reading of whatever is behind them.

### Systems

`systems` config gates which package-owned stylesheets are emitted, in the `SYSTEM_ORDER` cascade order. It does not gate boot scripts or binders.

## Runtime

Feature binders are idempotent and accept a `Document`, `HTMLElement`, or `DocumentFragment`. Runtime binding syncs newly added DOM without resetting document-level state such as the active theme.

Frontend server helpers own package static assets, icon SVG endpoints, React document rendering support, and frontend middleware that is generic across Trebired applications.

Static icon mode uses `registerStaticIcons()` in the browser. Missing cached icons do not trigger HTTP when the runtime mode is `"static"`.

### Systems on Demand

`bindFrontendRuntime` binds graphs, logs, code blocks, editors, fullscreen targets, source-language breakdowns and live cards and lists only when a bound root carries their markup, and imports each system the first time it does. Each system is its own chunk: a page without a graph never downloads Chart.js, and a page without logs never downloads the log viewer or the socket client. Binding these systems is asynchronous; everything else binds synchronously as before.

### Indented Flow

`typography.indent.flow` indents paragraphs and quotes that follow a heading among the same siblings, by the given step; it is zero by default. Set it once in the components config and every heading in the application carries its text one step in, without a class on any component. Structure decides what moves: text that is a sibling after a heading moves, everything else stays on the heading's edge.

The step is not a fixed distance. `flow` and `size` name the indent for body text under an `h2`, and the package scales it to what it moves: by the size of the indented text against the root size, and by the square root of the size of the largest heading in the same block against an `h2`. A list of small links under an `h5` steps in a little; a lead under a page title steps in more. The heading sizes are the `typography` heading tokens, so a heading restyled by a class still counts as its level. Browsers that cannot divide lengths in `calc()` use the configured step as it is.

### Rendering

Every page renders on the server. The browser receives HTML and the runtime binds behaviour to it; it never renders an application's React tree and never hydrates.

- State lives in the URL. Paths and query parameters name the view, the selection, the tab and the filters, and the server renders that view.
- Navigation is a `softRedirect` link or a GET form with `data-tbf-soft-redirect`. The runtime fetches the server HTML of the target and swaps the content.
- Mutations are `action_form` posts. The endpoint answers with the result shape, and `success: "soft-reload"` or the result's `redirect` brings the new server HTML.
- Live updates are `LiveRegion`s. An event on the region's channel and room makes the runtime fetch the page again and swap that region.
- Scripts handle input that a link or a form cannot express, such as a rich text editor, keyboard shortcuts or messages to a preview frame. They never decide what a page shows.

The package's own browser widgets (graphs, the log viewer, editors and the file explorer) render themselves inside their server-rendered host. They are package internals; an application mounts them through their bind functions, such as `mountEditorViewer` and `mountReadonlyEditorDiff`, and renders nothing in the browser itself.

## Public API

Entrypoints:

- `@trebired/frontend`
- `@trebired/frontend/config`
- `@trebired/frontend/react`
- `@trebired/frontend/server`
- `@trebired/frontend/cms`, `/code`, `/editor`, `/explorer`, `/fullscreen`, `/graph`, `/live`, `/logs`

The root entrypoint exports browser runtime binders, namespace helpers, and static icon cache registration. The config entrypoint exports config loading, normalization, generated CSS, and dependency collection. The React entrypoint exports generic UI components. The server entrypoint exports frontend-related backend helpers plus build-time static icon cache helpers.

Each system subpath exports that system whole, its runtime and its React components together: `@trebired/frontend/graph` carries `GraphPanel`, the chart presets, `buildChartConfig` and `mountGraphCards`. The root and `/react` entrypoints do not re-export them, because a bundler keeps a re-exported system in every page the moment anything else is imported from the same entrypoint.

## Migration Notes

Applications import public APIs only from the package root, `/config`, `/react`, `/server`, and the system subpaths. There is no public Sass, style, or internal component subpath API.

**32.0.0 removed hydration.** `mountLiveIsland`, `mountReactRoot`, `renderReactRoot`, `LiveIslandMount`, `live_island_mount`, `LiveIslandState`, `createSitePages`, `usePageRoute` and `harvestInlineIcons` are gone, and `rehydrate` is now `rebind`, dispatching `tbf:rebind`. A site that used `createSitePages` renders each route on the server and links between them with `softRedirect`, which swaps the server HTML of the target; the language switch stays in place through `applyLocaleView`. An app that hydrated an island renders it on the server, keeps its view in the URL and posts its changes through `action_form`.

**31.0.0 moved sockets to `@trebired/sockets`.** `createLiveSocketServer`, the `/live` namespace, `@trebired/frontend/realtime` and `@trebired/frontend/socket` are gone. Each system serves its own channel with `createChannel` from `@trebired/sockets/server`, and pages connect with `connectChannel` from `@trebired/sockets/client`. Every live component, the log viewer and the sidebar now name a `channel` as well as a room; sidebar rooms are `sidebarRoom(channel, room)`, and `createSidebarSource` requires `channel`. `useLive` and `connectLiveFields` moved to `@trebired/frontend/live` and take the channel first. The `subscribe` adapter receives `(channel, room, onChange)`.

**28.0.0 moved the heavy systems to their own subpaths.** Graphs, logs, editors, the file explorer, code text, fullscreen, live cards and lists are no longer exported from `@trebired/frontend` or `@trebired/frontend/react`. Import them from `@trebired/frontend/graph`, `/logs`, `/editor`, `/explorer`, `/code`, `/fullscreen`, and `/live`. The names are unchanged; only the import path moves. `LiveRegion` and the fullscreen buttons stay on `/react`.

**27.0.0 removed every container component.** `PageBand`, `Card`, `CardHeader`, `CardBody`, `CardFooter`, `HairlinePanel`, `HairlineCell`, `ActionRow`, `TrackList`, `TrackItem`, `PinnedSplit`, `IconTile`, `Tag`, `AccentRule`, `Frame`, `FrameCover`, `FrameScrim`, `FrameCaption`, `FrameAction` and `CanvasPanel` are gone, and so are the `tbf-band`, `tbf-tile`, `tbf-tag`, `tbf-rule`, `tbf-action-row`, `tbf-track` and `tbf-frame` classes. Declare what the application needs under `containers` and write the class. `HeadingScope` is now exported, because a container no longer opens a heading level: wrap a section in it where a nested title should step down.

## What It Does Not Do

This package does not:

- Own product routes, copy, data, or persistence policy.
- Own application colors outside the supplied frontend config.
- Provide compatibility bridges for removed application-local UI attributes.
- Expose package Sass or internal component subpaths as public API.
- Provide CORS, CSP, security-header, nonce, or HTTP request-log middleware. Use `@trebired/security` for these.
