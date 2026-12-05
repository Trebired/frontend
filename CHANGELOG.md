# Changelog

All notable changes to `@trebired/frontend` will be documented here.

This project follows semantic versioning once published.

## 33.0.0

- The runtime button rule knows the status `unknown`: start, stop and restart are all disabled under it. An application sets it when it cannot reach the thing the buttons act on. An unrecognised status still counts as stopped.
- `status_dot` passes other attributes through to its element, like `pill`.
- Added `markDynamicSidebarStatesUnknown(root)`, which shows every sidebar state slot as `unknown`, for an application that loses its live connection, and exported `refreshDynamicSidebarLive()` to load the real states again. A sidebar state of `unknown` is gray; it was red, the fallback for unlisted states.
- Removed container roles. The package no longer tags its boxes with `data-tbf-container="card"`, `"card-row"` or `"log-line"`, and a container in the config no longer takes `roles`: a config that still declares `roles` is refused with `containers.<name>.roles is not a container field`. Removed the `FrontendContainerRole` type and the `primitiveCardAttrs`, `primitiveCardRowAttrs` and `primitiveCardRowClassName` helpers.
- Removed `card()` and the surface `Card`. Added `container({ name, variant, … })`, the one box element: it renders `tbfm-<name>` and, with a `variant`, `tbfm-<name>--<variant>`, and takes the same layout options `card` took, plus `as`, `href` and `softRedirect`. `primitiveCardClassName` is now `primitiveContainerClassName` and takes `name` and `variant`; the surface `Container` takes `name` and `variant` instead of `tone`. Added `frontendContainerClassName(name, variant)`.
- Changed every package component that renders a box to take its container from the caller: `container` names the component's own boxes and `itemContainer` names each entry of a list it renders. There is no default; without one a box renders unstyled. See the README section "Containers on package components" for the full list.
- Removed the boolean `card` option of `key_value`, `bar` and `disclosure`; pass `container` instead. `key_value` boxes its rows only when given a container, and a `disclosure` with a container pads its content by its `rootPadding` token, under the new `tbf-disclosure--boxed` modifier.
- Changed the selected and excluded states to `data-tbf-selected="true"` and `data-tbf-excluded="true"`. They were `data-tbf-card-selected` and `data-tbf-card-excluded`. The package no longer dims an excluded select choice; the container styles the state.
- Changed the marker on a `card_body` element from `data-tbf-card-row` to `data-tbf-card-item`, and removed `data-tbf-card` from `copy_card` and the surface container.
- Changed the order of the generated stylesheet: container rules come before the package utilities and component styles, as ordinary class rules. A utility class on the same element, such as a call's `padding`, wins over the container.
- Changed steps and log lines rendered in the browser to take the item container from their panel: `shared_steps_panel` writes it as `data-tbf-item-container`, `renderSharedSteps` and `createSharedStepCard` take it as a parameter, and the log view writes it as `data-tbf-item-container` on its root, which a hand-built log view root carries too. `editor_surface` adds its `container` to the viewer state, and `renderFileTreeExplorer` takes `container`.
- Changed the canvas panel header and the product shell sidebar controls to keep their own padding on their own class instead of on the card role.
- Clickable cards and rows (an action trigger, `href`, `externalHref` or a modal opener) and the choosable cards of `select` and `picker` no longer select their text when clicked: they set `user-select: none`. Inputs inside them stay editable and selectable. A card that only opens a modal now shows the pointer cursor too.
- The log view opens at its newest line and keeps following new lines until the user scrolls away: wheel or drag up, the arrow, Page Up or Home keys, the scrollbar, or a text selection that scrolls the box. Before, any scroll that left the bottom stopped following, including the browser's own scroll while rows were still being laid out on page load, so the view often settled a few lines above the end. Following now also holds the bottom when the box or its rows change size, such as when a hidden tab with the log view opens. Scrolling back to the bottom resumes following. A highlighted line inside the box still keeps the view on itself. New `activeHighlightTarget()` returns the element the highlight ring is following.
- New `runtime_controls_card`: the card for start, stop and restart controls. It takes `title`, `description`, the `actions` (buttons), a `message` under them, the `steps` (the props of `runtime_action_progress`) and `children` for content between the header and the buttons. `live` wraps the buttons and the message in a `LiveRegion`, and `attrs` go on the card element. The buttons sit in one wrapping row on the left.
- A `masonry` with one column keeps it in the left half, the width of the first column of a two-column masonry, instead of stretching it across the whole row. It stacks to full width on narrow screens as before.
- `start_button`, `restart_button`, `stop_button` and `force_stop_button` take `actionButton`, like `action_button`, so they can post to a URL and confirm first without page code.
- A confirm or prompt dialog with no button labels of its own labels its buttons in the page language, so a Czech page shows `Zrušit` instead of `Cancel`. They were always English.
- In a log row laid out as a wrapping flex row, which the line's item container can make it, the message takes the space left after the time, level and group and wraps its text there. It used to be sized to its whole text, so a message only slightly too long for the rest of the row dropped to a line of its own under the row. A stack trace still takes a full line.
- A log line's level column fits `SUCCESS` and its time column fits a full English time such as `11/30/2026, 11:38:58 PM`. Both were too narrow, so the level showed as `SUC…` and the time lost its seconds and AM/PM.
- A live refresh keeps a disclosure open when it is known by the panel it controls, not only by its own id.
- A link to `#id` on the current page opens that modal when the id names one, on load, on `hashchange` and after soft navigation. Closing it clears the hash.
- A step link to the current page opens its target in place and highlights the log line, without refetching the page.
- The highlight ring sits above the modal that holds its target.
- A steps panel with a steps key takes its disclosure id from the key, so several panels on one page keep their own open state across live refreshes.
- Ending a busy state re-enables only the action controls the busy state disabled. A control the server rendered disabled stays disabled.
- The steps panel title is always an `h4`, and the line under it (the last step, or the empty text) is small text.
- A choosable card shows the pointer cursor over its whole area, in `select` and in `picker`. A disabled one shows `not-allowed`.
- New `picker` and `picker_panel`: a set of option cards (icon, title, description, like `select`) where each card shows its own panel, built on the tabs engine. The chosen card is kept in the URL as `?tab-<familyKey>=<route>` exactly like tabs, so a link or a reload opens the same choice, and the server renders it already selected. `picker({ familyKey, items: [{ route, panelId, title, description, iconSpec, disabled }] })` draws the cards; `picker_panel({ familyKey, route, id, defaultActive, children })` is the panel a card controls (`id` matches the card's `panelId`). Cards are chosen by click, Enter or Space, and the arrow keys move the choice. A disabled card cannot be chosen, which also applies to tabs now: a tab with `aria-disabled="true"` ignores clicks. `pickerValue(element)` returns the chosen route of the picker in or at `element`. A picker never counts as nested tabs, so it does not show the nested-tabs arrow.
- A highlight keeps its ring when the page re-renders the highlighted element. The ring followed the element node it started on and disappeared as soon as that node was replaced, so a deep link into a log view that re-renders its lines after loading, such as a step linking to its log line, flashed for one frame. It now follows the element id, moves to the element that carries it, and scrolls it into view if it moved. A target hidden inside a scrolling list, such as an older line in a log view scrolled to its newest lines, is scrolled into view too; before, only targets outside the window were, so the ring was drawn over whatever covered the clipped line. While the ring shows, the target is kept in view: a list that scrolls itself back to its end after re-rendering no longer carries the highlighted line away. Highlight scrolling is now instant instead of smooth, so it cannot race the page's own scrolling.
- Steps panels no longer save or build steps. The `save` option of `shared_steps_panel` and `runtime_action_progress`, the `steps:save` event, `src/steps/save.ts`, `markStepsChanged`, `STEPS_SAVE_EVENT` and the `StepsSave` type are removed, and so are `stepsController.push`, `begin` and `setCopyMessage`, which let a page make up steps of its own. An action request's `ui.steps` option is removed too: a request no longer resets a panel or writes its response message into it. The application renders its steps with `renderStepsPanel(panel, steps)`, which now also sets the copy line to the last step's message, or the panel's empty text when there are none. New `readStepsPanelRecord(panel)` (also `stepsController.readRecord`) returns the record the panel was rendered with, and `runtime_action_progress` takes `dataAttrs` for the panel like `shared_steps_panel` does.
- The log view's filters have labels above them: Group, Level, Instance, and Search in fullscreen. The toolbar row now lines its controls up at the bottom so the labelled filters and the buttons sit on one line.
- Logs from several instances of one process can be told apart. When the loaded entries carry two or more different `origin.instance` values, every line shows its instance as `#0`, `#1`, … after the group, and an **Instance** filter appears next to the level filter. Entries without an instance, such as platform lines about the whole process, stay visible under any instance. With a single instance nothing changes: no column and no filter.
- `cms.contentDir` is renamed to `cms.site`. It was never a folder: content lives in the database, and the value is only the key of this site's content there, which the site and its editor share. It defaults to `content`, exported as `CMS_DEFAULT_SITE` from `@trebired/frontend/cms`, and takes lowercase letters, digits, `-` and `_`. A config that still sets `contentDir` fails with a message naming `cms.site`. `readCmsDocument` and `copyCmsMedia` take `site` as optional and default to the same key, so a site that keeps the default passes nothing. `mediaBase` still defaults to `/<site>/`.
- The arrow between a tab bar and the nested tabs under it takes less room: its row is 8px instead of 16px, so the nested tabs sit closer to the bar they belong to. The arrow is the same size and stays centred under the selected tab.
- A soft navigation to a link that changes only a tab, such as `?tab-settings=lifecycle`, opens that tab on the first click. Tabs read their route while the new page's content was being swapped in, before the new URL was pushed, so a tab already named in the old URL won over the one the server rendered, and the link only worked on the second click. Tabs now read the URL of the navigation in progress.
- New `badge({ value })`: a small count bubble, such as unread notifications. It shows nothing for zero or less and caps at `max` (default 99) as `99+`. `button` takes `badge` and puts the bubble on the button's top-right corner, so an icon button shows the count without app CSS. A `BottomBar` item's and a `MobileBottomBarItem`'s `badge` is now this count as well, a number instead of any node, so the bottom bar shows the same bubble. The look comes from the `primitives.badge` tokens: `background`, `color`, `ring`, `size`, `px`, `radius`, `fontSize`, `fontWeight` and `offset`.
- A flash's body is a plain `column` with `gap-xs` instead of its own `tbf-flash__body` class, which is removed. `createFlashElement` and `createDialogFlash` return the body as `body`, so a dialog adds its input and buttons there without looking it up.
- A flash's title and description no longer have classes of their own. The title is plain text and the description takes the standard `text-muted` and `text-sm` classes, so it is muted and smaller like other small muted text instead of a separate grey and size. The `tbf-flash__title` and `tbf-flash__description` classes and the `feedback.flash.slots.title` and `slots.description` tokens are removed.
- A flash's icon grows with the text beside it. One line keeps `feedback.flash.slots.icon.size`; a title with a description, or text that wraps, makes the icon `growth` times the text's height, up to `maxSize`. The new tokens default to `0.4` and `1.75rem`. Buttons and inputs in a confirm or prompt flash do not count, only the title and description.
- A steps panel starts collapsed, also when it renders saved steps. It used to open on load whenever a `record` was passed, so every page with saved steps showed them expanded. It still opens when an action starts or answers.
- A step takes `final: true` to say its run has ended. A steps panel whose last step is final is titled "Last steps", and "Steps" otherwise, so the title follows the steps the application sends instead of the page: it switches to "Last steps" when the final step arrives, back to "Steps" when a new run begins, and saved steps keep the flag. Both titles follow `lang`, in English and Czech. The `title` field of a saved steps record is removed, since the title now comes from the steps.
- New `actions` section in the frontend config for an app's action buttons. Each entry names an icon, labels per language, and optionally a `tone` and a button `type`; `defineActions` types it. The app applies it with `configureFrontendActions(actions)` and renders a button with `action_button("create", { lang })`. `label` overrides the configured text, `display: "icon"` shows only the icon with the label as its tooltip, and `href` and `actionButton` work as on `button`. An unknown action name throws, and an entry without labels fails config loading.
- `add_button`, `cancel_button`, `create_button`, `delete_button`, `drop_button`, `insert_button`, `install_button`, `remove_button`, `show_button` and `save_icon` are removed. They were only an icon and a label on `button`, so an app builds them itself from `button` and `Icon` with its own wording and icons. The runtime buttons (`start_button`, `stop_button`, `restart_button`, `force_stop_button`), `copy_button` and `removeConfirmationAttrs` stay, since they carry behaviour.
- `code_block` colours JSON on the server, so it is coloured on first paint instead of a moment later once Monaco loads. A block with `language: "json"` (also `"jsonc"`) and a string value renders its keys, strings, numbers, `true`, `false`, `null` and punctuation as `data-tbf-code-token` spans. The client colours JSON filled in later the same way and only loads Monaco for other languages. The colours follow the theme mode's scheme through `--tbf-code-token-key`, `-string`, `-number`, `-literal` and `-punctuation`, which every theme mode block now sets, so switching themes needs no re-render. `tokenizeCode(source, language)` and `CODE_TOKEN_PALETTE` are exported from `@trebired/frontend/code`, and Monaco's themes take the same colours.
- `copy_code_card` takes `language`, which its code block uses for highlighting, as in `language: "json"`.
- A `LocaleSwitcher` with `trigger="locale"`, as on the error page, shows the down arrow after the flag and code again. It now marks itself as having a popover indicator, so it no longer depends on the popover trigger indicator token, which is hidden by default. The compact translate-icon trigger still has no arrow.
- Popovers, tooltips, dropdown lists and the date picker are placed on whole device pixels. A popover is centred on its trigger, so a trigger with a fractional width put it at a fractional `left`. The text was then drawn snapped at rest but at its true position when hovering repainted an item, so the text moved about half a pixel away from its icon. The new `snapToDevicePixel(value)` rounds a position to the device pixel grid.
- A live region refresh keeps only the fields someone edited. It used to put every field's old value back, so a value another session saved never showed in an untouched field, and saving the form then sent the stale value and undid the other change. A text field, text area, select, checkbox or file input is kept when it differs from what the server rendered; hidden inputs are always kept, since scripts set them for pickers the user has used.
- `card_body` takes `aside`, content at the right edge of the whole row, centred on its full height instead of sitting in the title line like `actions`. When the row is narrower than 36rem, as on a phone, the aside moves below the content and spans the full width, and a sparkline in it stretches to fill it. A repository card puts its commit sparkline there.
- New `sparkline` (also `Sparkline`) in `@trebired/frontend/graph`, a small line and area chart for a short series such as weekly commits. It renders on the server as an SVG with no script, scales the line to the largest value, and takes `label` as its accessible name and tooltip. `--tbf-sparkline-width` and `--tbf-sparkline-height` set its size, and the `data.graph.sparkline` tokens `stroke` and `fill` its colours.
- A contribution heatmap day lights up under the pointer, so the day a tooltip belongs to is clear. `data-graph-heatmap-hover` sets the colour. The hatched days outside the range do not react.
- The server icon helpers no longer map languages to icons; `@trebired/code-insights` owns that with `languageIcon(name)` and `languageForPath(path)`. `resolveMaterialLanguageIconId`, `resolveMaterialLanguageIconSpec` and `materialLanguageKeys` are removed, and so are the `canonicalExtensionForLanguage` and `normalizeLanguageId` options. `resolveMaterialFileIconId` and `resolveMaterialFileIconSpec` take `(file, options)` and match the file name and extension only, so drop the language argument; when they return the generic file icon, ask code-insights for the language's icon.
- Children of a scrolling column (`scroll` with `column`) keep their content height, including the children of a live region inside it. A card has `overflow: hidden`, so it used to shrink to a sliver in a full modal and hide its content instead of the column scrolling.
- `copy_value` takes `spread: true` to fill its container and put the copy button at the far end, for a value shown on its own in a card. Without it the button sits right after the value, as before.
- New `EmailText` (also `email_text`) shows an email address, or text that contains addresses such as `Name <a@b.cz>, c@d.cz`, so a narrow column wraps it after the `@` or before a dot instead of in the middle of a word. Pass the text as `text`. It splits only inside a part that still does not fit.
- `contributions_graph` draws its heatmap as a server-rendered CSS grid with no hooks and no script. Month and weekday names come from `Intl.DateTimeFormat` in the page's `lang`, so the month labels no longer show raw keys such as `monthNovemberShort`, and the month and weekday entries are gone from its messages. Days are square boxes in a hairline grid that fills the card's width, one row per weekday from Monday with every weekday named, and a stronger stepped line runs along each month's edge, starting at that month's label. Days before the first and after the last day of the range are hatched. A day with contributions shows a filled square in one of four levels taken from the busiest day. Each day carries its count and date as an `aria-label` and a tooltip. On a narrow screen the grid scrolls inside its card and opens on the newest weeks. The `data-graph-heatmap-empty` and `data-graph-heatmap-level1` to `level4` variables still set the colours.
- The image cropper can be resized again. Its handle, edge and guide styles targeted tbf-prefixed class names that cropperjs never sets, so all eight handles sat stacked in one corner, the edges could not be dragged and the guides did not show. The number fields under the cropper are removed; drag, the arrow keys and plus and minus remain. Its header and hint use the stack and text utilities instead of their own classes, so the `upload-crop` header, title, description and hint classes and the cropper `header` and `description` tokens are gone. The crop stage shows the same dotted canvas background as the graph, and the cropper `stage.background` token is removed.
- A step whose `href` points to another site opens it in a new tab. Step links used to go through `softRedirect`, which only fits pages of the same application, so a step could not hand someone an outside link such as a sign-in page.
- A single-select `dropdown` with one option and no value stays empty. It used to pick that option in the browser on load, fire `change` and submit it, so a field nobody had filled in looked chosen. It now shows its placeholder until someone picks.
- `start_button`, `restart_button`, `stop_button` and `force_stop_button` take `runtime: { status, locked, waiting, pendingAction }` and disable themselves when their action does not fit the status. `status` can be a list, and the button is on when the action fits any of them, which covers a page that starts or stops many runtimes at once. `runtimeActionAllowed` is the same rule for other code, and `applyRuntimeActionStates(buttons, state)` reapplies it in the browser when the status changes, so an application no longer keeps its own copy of the rule.
- CMS content lives in the app's database instead of `content.json` in the repository. `publishCmsContent`, `readCmsContent`, `listCmsVersions` and `readCmsVersion` give an editor the tables, and a site build reads them with `readCmsDocument({ site })` and `copyCmsMedia({ site }, outDir, publicDir)` over `DATABASE_URL`. The file-based `readCmsDocument(contentDir)`, `copyCmsMedia(contentDir, …)` and `CMS_CONTENT_FILE` are removed.
- New `date_field` (also `DateField`), a form field for one day without the browser's native date input. It renders on the server with a hidden input carrying a local `YYYY-MM-DD` value and a trigger showing the day, and `bindFrontendRuntime` binds its calendar: month arrows, the same keys as `DatePicker`, `min` and `max`, and Clear and Today buttons. Picking a day fires `change` on the hidden input, so a form with `data-tbf-submit-on-change` submits.
- A GET form with `data-tbf-soft-redirect` stays a plain form. The link binder used to give it `role="link"`, a tab stop and click handlers, so the whole form, and the card around it, looked and pressed like one big link.
- Nested tabs need no options and no script. Put a `tabs()` directly inside a `tab_panel()`: it stays in that panel, and the outer bar shows the arrow under its selected tab from the server-rendered page, through CSS alone. The script that moved nested tab rows into the parent bar after load is gone, and so are `hoistFamilyToParent` on `tabs()` and `hasNestedTabs` on a tab item; delete them where they are passed.
- A disclosure's label can shrink. A long label in a narrow disclosure used to push the chevron out of the trigger; now it truncates and the chevron stays visible.

## 32.2.1

- A failed action no longer shows "[object Object]" under its message. The flash only shows a response's `details` when it is text, so structured details stay out of it.

## 32.2.0

- New `color_picker` (also `ColorPicker`), a colour field without the browser's native colour input. It renders on the server with a hidden input for the form, a trigger that shows the swatch and its value, and a panel of swatches with a field for a typed hex colour. `bindFrontendRuntime` binds it. The first option, "Automatic", leaves the value empty so the application picks the colour.
- New `distinctColor(used, candidates?)`, which returns the swatch furthest in OKLab from every colour already in use, with `COLOR_SWATCHES` (24 calm colours), `normalizeHexColor` and `colorDistance`, all from the root entry.

## 32.1.1

- `SiteHeader` works on a server-rendered page again. Its mobile menu, the desktop sheet of a link group, the fit check that falls back to the menu, the section highlight of fragment links and the site search ran on React state, which nothing hydrates since 32.0.0, so the toggle and the group triggers did nothing. The header now renders its closed state on the server and `bindFrontendRuntime` binds it, with the same behaviour as before: Escape, a press outside and a link close the menu and the sheet, a hover opens the sheet, and the search loads the index on focus and lists hits as you type.
- `Carousel` works on a server-rendered page: `bindFrontendRuntime` binds its previous and next buttons, its dots and the autoplay, which pauses on hover and focus and stays off when motion is reduced. Its slides and dots no longer carry a doubled `tbf-tbf-` class, so the active slide and dot styles apply.
- `EmbedFrame` and `MapEmbed` load on a server-rendered page. Their source used to be set from React, so a static page showed the loading state forever. The frame now starts loading when it comes within 300px of the viewport, and the timeout runs from then, so a frame far down the page no longer times out before anyone scrolls to it. Consent, the failure reasons and the fullscreen button work as before. The unused `onState` prop is removed.
- `ExpandableImage` opens its lightbox on a server-rendered page. The lightbox markup ships in a `template` beside the image and `bindFrontendRuntime` opens it, with the arrow keys, Escape, the focus trap and the scroll lock as before.
- The lightbox sits on the modal layer, above a sticky site header, which covered its top and its close button.
- A popover with `tbf-popover-portaled`, such as the locale switcher's, moves to the layer root when it is bound instead of when it first opens, so its hidden panel no longer adds scroll overflow to the container it was rendered in, such as the site header's mobile menu.
- Switching the language on a static site applies the new locale before the soft reload, so the page and the header render in the chosen language.

## 32.1.0

- Log lines with an entry `id` carry the element id from the new `logLineElementId(id)`, so the element highlight can point at one log line.
- `renderSharedSteps` takes an optional `href` and `highlight` on a step. The step's row then opens that address with a soft redirect on click or Enter and highlights that element there.
- `highlightWhenPresent`, which every highlighted navigation uses, waits up to ten seconds for its element with a `MutationObserver` instead of polling for a second and a half, so content that arrives after the page, such as log lines over a socket, is still highlighted. The next navigation cancels the wait.
- `bar` takes `showLabel: false`, which leaves out the percentage. Steps panels draw their progress bar that way, since a percentage says nothing about steps.
- Steps panels keep their latest steps. `shared_steps_panel` and `runtime_action_progress` take `save: { channel, key }` and `record`. With `save`, the steps controller sends the panel's steps, copy, title and progress as `steps:save` on that channel whenever they change, coalesced so only the newest record is in flight. With `record`, the panel renders those steps on the server and opens, and the controller continues from them. Added `markStepsChanged`, `normalizeStepsRecord`, `STEPS_SAVE_EVENT`, `SharedStepCards` and the `StepsRecord` and `StepsSave` types.
- Steps panels take `groupHeaders`, server-rendered cards keyed by group key. Each group of steps becomes that markup, with its steps at `steps_group_slot()` and their number at `steps_group_count()`, both on the server and when the controller redraws. The controller rebinds the inserted markup so its links and disclosures work, and keeps an open disclosure open across redraws.
- A nested `role="link"` element counts as interactive, so clicking it inside a card with an action trigger no longer also fires the card's trigger.
- Step links use one delegated handler, so a server-rendered step row with `href` opens its address too.
- Moved to `@trebired/sockets` 0.3.0 for its reliable `send`.
- Graphs take `timeline`, which draws one window of a long history and a strip of all of it with its peaks marked, to click, drag or step through with the keyboard. See the README "Graph Timeline" section.
- The editor viewer's sidebar is one card: its title, description and file tree share the card instead of a header card above a second tree card. `FileTreeView` takes `bare`, which drops the tree's own card, and the sidebar's loading and error states are plain text inside it.
- The file tree shell uses `padding-sm` instead of the card container's padding, and its empty message no longer adds `padding-sm` of its own.
- `copy_card`'s `emptyText` uses the normal text size instead of the small one.
- `logs_view` has a real default size: its panel class was the bare `height-xl`, which matched nothing, so a short log list collapsed. The panel now uses `tbf-height-xl` with `tbf-min-height-xl` and never drops below it.
- New `DatePicker`: a one-day calendar picker with its own panel, keyboard navigation and Czech and English labels, instead of the native date input.
- A graph timeline with more history than its window gets a toolbar with longer windows (1 h, 6 h, 1 d, 7 d) and a `DatePicker` that jumps to a day. Long windows are resampled into 240 evenly spaced buckets, empty values stay gaps instead of zero, and relative axis labels count hours and days.
- A graph's timeline is its own box at the bottom of the graph card, below the details, and lists the average and peak of each series inside the window. The chart keeps a fixed geometry: both axes have fixed sizes, edge labels stay inside, and every window is drawn as 120 equal time slots labelled with the window's own start, middle and end, so moving the window or landing on an empty stretch never moves or resizes the plot. "Latest" and "End" are a primary `sm` button in a row of that height, so it never shifts the layout. The timeline's buttons and the `DatePicker` use the `sm` size, since buttons have no `xs` size. The warning and empty state icon is centred over its message.
- A graph timeline works for a single series in `points` as well as for `datasets`, and a history longer than three days labels its times with dates only.
- Graphs take `live: false`, which labels the time axis with clock times instead of counting back to "now".
- Graph text is available in Czech.

## 32.0.0

- Moved to `@trebired/sockets` 0.2.0, whose query rooms and `QUERY_CHANGED_EVENT` the remote search panel uses, and to `@trebired/utils` 0.9.10 for `withRenderLocale`.
- **Breaking:** removed hydration. Pages render on the server only, and the runtime binds behaviour to their HTML. Removed `mountLiveIsland`, `mountReactRoot`, `renderReactRoot`, `LiveIslandMount`, `live_island_mount`, `LiveIslandState`, `createSitePages`, `usePageRoute` and `harvestInlineIcons`, and the island guards that kept the runtime off markup waiting to hydrate. `rehydrate` is renamed `rebind` and dispatches `tbf:rebind`, and the overlay option `rehydrate` is `rebind`. The README "Rendering" section describes the one way a page renders, and `verify:frontend` fails when the package exports a hydration API or its build contains `hydrateRoot`.
- An option added with `setDropdownOptions` can be picked. Registering the new options read each one's value from a config script it did not have, so a picked option set no value and the dropdown kept its placeholder. Added options now carry the same config script as server-rendered ones, and a dropdown label never copies an option's config script.
- Added `mountReadonlyEditorDiff` to `@trebired/frontend/editor`, which mounts the read-only diff viewer into a server-rendered host.
- Migration: a site that used `createSitePages` renders each route on the server and navigates with `softRedirect`. An app that hydrated an island renders it on the server, keeps its view in the URL, posts changes through `action_form` and refreshes through `LiveRegion`.
- A GET form that carries `data-tbf-soft-redirect` navigates with a soft redirect to its action with the filled fields as the query, so filters and searches are URL state without a full page load. Empty fields are left out of the query. `data-tbf-submit-on-change` on a form submits it whenever one of its controls changes, for dropdowns and checkboxes that filter a list.
- A disabled danger, red, yellow, green or highlight button drops its tone and takes the secondary button's border and text, at the disabled opacity, so it no longer looks like an action that can still be taken. `components.primitives.button.states.disabled.borderColor` and `.color` override the neutral look.
- Added `tbf-divided`, a layout class that draws a hairline between the visible children of a column, in the middle of its gap, or between the items of a `tbf-inline-row`. It looks through `search-item` wrappers. The log viewer divides its lines with it.
- Removed the package's own card, card row and log line boxes. The `tbf-card`, `tbf-card--muted`, `tbf-card--inverse`, `tbf-card--accent`, `tbf-card-row` and `tbf-log-line` classes and their styles are gone, and so are the `components.surfaces.card.root`, `row`, `states` and `tones` tokens and `components.data.log.line`. Card layout helpers stay: `card-body`, `card-icon`, `card-body-divider`, `card-description`, `card-title` and the `data-tbf-card-padding` sizes.
- Added container roles. A container takes `roles: ["card" | "card-row" | "log-line"]` and is emitted for `[data-tbf-container~="<role>"]` as well as its own class, with its states, and its variants also match `data-tbf-variant`. Every box a component renders carries its role: `card()`, `copy_card`, disclosures, search controls, wizard steps, graph panels and the log toolbar toggle are `card`; `card_body`, `card_item`, select cards, step rows and `RecentPages` are `card-row`; log lines are `log-line`, and keep only their own `padding-xs2` and `min-height-fit`, so a line is as tall as its content whatever the container says. A card's `tone` is its `data-tbf-variant`, and a selected row carries `data-tbf-card-selected="true"`. An unknown role, a role claimed twice and a role on a part or variant are refused when the config is read.
- Migration: declare a container for each role, for example the `card`, `card-02` and `card-03` containers of the `@trebired/configs` frontend preset, and move any CSS that targeted `.tbf-card`, `.tbf-card-row` or `.tbf-log-line` onto the container.
- Link-style triggers (`role="link"`, which action triggers with `href` or `externalHref` get) share the interactive styles of `role="button"`: the press effect, the card-row focus outline and pointer, and the text-link hover underline. A card that opens a link now looks and reacts like one that opens a modal.
- Disclosures and popover triggers get the pointer cursor from their own data attributes (`data-tbf-disclosure`, `data-tbf-popover-trigger`), with `cursor: auto` on the disclosure panel. Markup built in the browser that carries those attributes looks the same as the components, without a cursor class.
- `bindActionTrigger` writes its `action`, `href`, `externalHref` and `modal` options onto the element as the same data attributes a server render adds. A card made clickable in the browser now shows the pointer cursor and matches the server-rendered one.
- `setTabNumber(family, route, value)` updates the count shown on a tab in the browser, for pages whose lists change live. `null` or an empty value removes the count. It returns how many tab buttons it updated.
- A card with `scroll` (or the `tbf-scroll` class) scrolls its overflow. The card's own `overflow: hidden` came later in the stylesheet and clipped the content instead.
- A tab bar's leading control, such as a save button, sits the same distance from the first tab as the tabs sit from each other (`xs`, was `sm`).
- Route entities: `createRouteEntities({ entities, respondNotFound, resolveWhen })` resolves the records a URL names before any route handler runs. Each entry maps a route param (`orgId`, `appId`, ...) to an entity name and a `read(id, { entities, params, req })` that returns the record or nothing. `bind(router)` registers one param handler per entry on an Express-style router, so every route with that param is covered. Params resolve in path order, so a child's read sees its parent in `entities` and can check scope. A missing record calls `respondNotFound({ entity, param, value, req, res, next })` once, so the app renders one 404 for every page and the route handler never runs. `resolveWhen(req)` skips resolution, for example for signed-out requests that the route's own auth redirects. A read that throws goes to the router's error handler. `read(res, name)` returns a resolved record to the handler.
- `markdown_article` renders like GitHub. Raw HTML in the markdown is parsed and then sanitised, so a centred `<div align="center">` header keeps its alignment while scripts are dropped. Headings get anchor ids, and in-page links such as `#install` reach them. Code blocks carry a copy button. A new `markdown` system styles the article: bulleted and numbered lists, inline code and code blocks on a muted surface in the mono font, rules under the top two heading levels, quotes, horizontal rules, tables and images. Blocks sit 16px apart, also inside HTML blocks such as a centred `<div>`, with 8px more above headings; `markdown-gap`, `markdown-heading-gap` and `markdown-code-bg` override them.
- Every `Breadcrumb` takes its look from `components.shell.breadcrumb`: `background`, `border`, `radius`, `padding`, `minHeight`, `color`, `linkColor`, `linkHoverColor`, `currentColor` and `separatorColor`, plus a leading `glyph` (an icon spec, drawn in `iconColor` at `iconSize` with `iconGap` after it). One configuration styles the header breadcrumb and every other breadcrumb alike. The defaults keep the plain look with no icon.
- `Breadcrumb` takes `copy` to show a copy button at the end of the row. It copies `copyValue`, or the item labels joined with `/` when no value is given, and `copyLabel` titles the button. `setBreadcrumbItems(root, items, { copyValue })` replaces a rendered breadcrumb's items and copied value in the browser, for pages that change their path without a reload.
- `FileTreeView` and `renderFileTreeExplorer` take `onMove(sourcePath, targetPath)`. With it, rows can be dragged onto folder rows: with the mouse from anywhere on the row, on touch from the drag handle at the row's end, so the tree still scrolls under a finger. The target folder is tinted while hovered, a closed folder opens after a moment of hovering, a label follows the pointer and Escape cancels. Dropping on a file row moves the item into that file's folder, and the tree card itself stands for the root, so items move out to the top level by dropping them on a top-level row or on the card's edge. A folder never drops into itself or its own folders, and dropping an item where it already is does nothing. `rootLabel` adds an optional top row that also stands for the root, `canMove(source, target)` can refuse a drop, `dragHandleLabel` titles the handle, and a node with `draggable: false` stays put. Without `onMove` the tree renders as before.
- Pages and fragments render inside the page's language for `@trebired/utils` formatting (`withRenderLocale`), so a date, relative time or number formatted during a server render follows the page's language without each call passing it.
- Recent pages: tbf records the pages a signed-in viewer opens while it renders them, so no request comes from the browser. `createRecentPages({ read, write, onChange })` takes the app's storage, and the renderer's `recentPages` option turns recording on. Full page loads and soft navigations count. Live refreshes, error pages, non-GET requests, API paths and signed-out views do not. The viewer comes from the shell's `viewer.id` (or a `viewerId` callback), so `@trebired/auth` sessions plug in directly. `RecentPages` lists them with the time since each visit, leaves out the page you are on, refreshes live when given a channel and room, and has a localized empty text.
- File tree nodes take `href`. A file with an `href` renders as a link that navigates with a soft redirect, also in a non-interactive tree rendered on the server. The non-interactive tree now renders its rows with the same `FileTreeRow` as the interactive one.
- `tbf-grid tbf-aside` lays out a narrow navigation column to the left of a wide content column, for example a file tree next to the open document. Below 900px wide the navigation stacks above the content.
- An action form re-enables its submit button before `action-complete` fires, not after. A completion handler that disables the button, for example once nothing is left to submit, now keeps it disabled.
- `save_icon` passes `button_attrs` to its button like the other standard action buttons. It accepted the prop and dropped it, so a save button that a script looks up by its data attribute was never found.
- `editor_content` no longer grows without end. The editor sized itself to its host while the host took its height from the editor, so each layout added a few pixels until the page reached the browser's height limit and the actions under the editor could not be reached. The editor now sits in a layer that fills the host without giving it height.
- Clicking a folder row in `FileTreeView` selects it. Only file rows took the selection, so after clicking a file and then a folder the file still looked selected. Tree items now also carry `aria-selected`.
- A toast shown while a modal is open appears above the modal. The toast stack took its z-index once, when the first toast created it, so every later toast sat under any modal opened since then and looked greyed out behind the backdrop.
- Each flash level's icon is set in the config: `components.flash.intents.<level>.glyph` takes a built-in variant (`circled`, `filled`, `plain`) or an icon spec, and the icon keeps its level colour.
- A text link whose dotted underline turns solid on hover gets the solid line from `states.hover.textDecorationStyle`.
- **Breaking:** the browser never fetches an icon. Every icon's SVG comes from the server: inline where `Icon` renders it, or in a hidden icon registry the server puts on the page for UI that is built in the browser. When client code asks for an icon that is not on the page, it stays empty and the logger warns once with the spec. Removed with the fetch: the `/__icons/svg` route, `createIconMiddleware`, `createIconSvgResponse`, `buildIconUrl` and `icons.buildUrl`, the `assets.icons.endpoint` setting, the `endpoint` and `mode` props of `Icon` and `renderIconElement`, the `icons` option of `bindFrontendRuntime` and the `route` of `attachIconServer`. `renderIconElement` now returns the element directly instead of a promise. Apps that set `assets.icons.endpoint` drop it.
- Every server-rendered document ends its body with a hidden registry of the icons tbf creates in the browser (`RUNTIME_ICON_SPECS`: the file tree drag handle, viewer, log view, modal, graph and media controls, copy states). `IconRegistry` renders the same block for any list of specs, for apps whose browser code creates icons of its own. `renderIconRegistryEntries(specs, renderer)` returns the SVGs as a map for JSON responses, and `renderFileTreeIconEntries(tree, renderer)` does it for every icon in a file tree.
- The editor viewer renders its file tree's icons with the page, and a tree loaded later from `treeApiUrl` registers the SVGs sent in the response's `data.icons`.
- `copy_button` renders the copied checkmark with the page, hidden, and copying only swaps which of its two icons shows. Apps that build their own copy button get the same swap by giving it two icons marked `data-tbf-copy-icon="idle"` and `"done"`, the second one `hidden`. `bindCopyButton` no longer takes `iconOnly`.
- The remote search panel adds newly matching rows live and patches rows by key instead of replacing the list, and an empty results list no longer leaves a padded gap.

## 31.0.8

- Added `tooltipAttrs(text, { overflow })` to `@trebired/frontend/react`. It returns the tooltip data attributes for any element. With `overflow: true` the tooltip only shows while the element's text is cut off, so a truncated path or name can show its full text without every row getting a tooltip.
- The product shell's sidebar controls card takes its padding from the `shell.sidebar.controls.padding` token (`--tbf-shell-sidebar-controls-padding`). Its own padding rule never applied, because the card's padding rule has the same specificity and comes later. The default is still the card padding.

## 31.0.7

- Checkbox and radio choice rows look like inputs. They took the chrome button style, with a border in the text colour at 24% (42% on hover), no fill and a large radius, so they stood out far more than the fields beside them. They now take the input's border, background and radius, and on hover the input's focus border. The checked state keeps its own colours.

## 31.0.6

- Fixed a React "unique key" warning from the source language visualizer. Its three bucket panels rendered as a list without keys; each now carries its bucket as key.

## 31.0.5

- Fixed language rows in the source language visualizer ignoring clicks. Each row is itself a `role="button"`, and the check that skips clicks on controls inside a row matched the row too, so a click anywhere on its content did nothing. Only the row's bare padding toggled it. The check now counts only controls nested inside the row, and checkbox options, which carry `role="checkbox"`, use the same check.
- Added `isNestedInteractiveTarget(target, host)` beside `isInteractiveTarget`.

## 31.0.4

- Fixed menu items built with `button()` or `copy_button()` looking like buttons. Given `tbf-popover-item`, they still got the button classes, so inside a popover they rendered centred, smaller and filled, unlike the other items. A `button()` with that class now renders a plain item, which `copy_button()` builds on.

## 31.0.3

- Fixed the file tree's rows in dark themes. Each row is a plain `<button>`, which kept the browser's black text and centred it, so names were nearly invisible on a dark background. Plain buttons now inherit the text colour, and the `tbf-text-left` utility the rows ask for exists.

## 31.0.2

- Fixed `card` dropping its stack options. It passed `center`, `horizontalCenter`, `verticalCenter`, `grow` and `noShrink` through to its `<div>` instead of its class, so the card was never centred and React warned about unknown DOM attributes. The code editor's empty-file message showed both. The card now applies them as it applies `gap`.

## 31.0.1

- Fixed the right sidebar on phones. Its shell kept its desktop width below 900px because its own width rule was more specific than the phone rule, so every page with a right sidebar squeezed its content into the remaining width.

## 31.0.0

- Removed the socket server and client. `createLiveSocketServer`, the `/live` namespace, `liveSocketRequest`, `liveSocketResponse`, the `@trebired/frontend/realtime` and `@trebired/frontend/socket` subpaths and the `socket.io-client` dependency are gone. Sockets belong to `@trebired/sockets`, where each system serves its own channel.
- Changed every live listener to name a channel. `LiveRegion` takes `channel`, live lists take `live.channel`, live cards take `live.channel`, and the log viewer takes `channel` with `room` in place of `socketNamespace`, `socketOptions` and `subscribeEvent`. They subscribe through `connectChannel` from `@trebired/sockets/client` by default; a `subscribe` adapter receives `(channel, room, onChange)`.
- Changed the dynamic sidebar: a room its source names is resolved to the channel that owns its kind, or named explicitly with `sidebarRoom(channel, room)`; `createSidebarSource` requires the `channel` that serves `sidebar:sync`, and `createSidebarSyncHandler()` answers that event on the app's channel.
- Moved `useLive`, `connectLiveFields`, `liveConnect` and `applyLiveFieldValue` to `@trebired/frontend/live`; they take the channel first.
- Live listeners ignore the `snapshot` event a room sends on subscribe.

- Added element highlighting. `highlightElement(id)` scrolls an element into view when it is off screen and draws a ring around it for about a second and a half. It looks the element up by its id only, never by class or selector, and draws the ring in its own layer, so it neither changes the element nor gets clipped by its parents.
- A link can name an element to highlight on the page it opens: `actionTrigger: { href, highlight: "<id>" }`, or `highlightAttrs("<id>")` on any link. `softRedirect` takes the same `highlight` option and applies it once the new page is in place. When a navigation falls back to a full page load, the highlight is carried over and applied after the load.
- Added per-element live updates. `LiveRegion` takes a socket `room` and an optional `event` (one name or a list). When an event arrives in that room, only that region is refreshed: the page is fetched once in the background and the region's content is swapped. Modals, scroll position, tabs and the rest of the page stay as they are. Events that arrive close together cause one fetch.
- A live region keeps its open disclosures open across a refresh.
- A live region that owns an open modal waits until the modal closes before it refreshes, so a modal the reader is working in is never replaced. Stale copies of portaled overlays are removed after a refresh.
- After a region refreshes, a `tbf:live-region-refresh` event bubbles from it with `detail.region`, for page code that needs to bind to the new content.
- Added `setDropdownOptions(root, options, { placeholder, disabled })`, which replaces a rendered dropdown's options in the browser, for a dropdown that depends on another field. A dropdown rendered disabled can now be enabled later; it used to stay unbound.
- Disclosures toggle through one delegated listener, so a disclosure keeps working after React re-renders its trigger.
- A live list (`list({ live })`) now refreshes only its own list when its room fires. It used to reload the whole page content.
- Added `refreshElements(elements)` to `@trebired/frontend`, which refreshes the given live regions from the current page in one fetch.
- A soft navigation away from a page with unsaved work now asks in the page ("Leave without saving?", Stay or Leave) and stays a soft navigation when the reader leaves. It used to fall back to a full page load so the browser could show its own leave-page prompt, which closed open dialogs and reloaded the app.
- `dropdown` takes `onChange(value)`, or `onValuesChange(values)` when `multiple`, and then works as a controlled React input: the value you pass is the value shown, and an empty option value works. `input` and `textarea` take `onValue(value)`, and `checkbox` takes `onChecked(checked)`, so no event handling is needed for a plain value.
- An action trigger can open a modal: `actionTrigger: { modal: "<modal id>" }`, on click and on Enter, with button semantics.
- `card_body` takes an `id`, so a card row can be a highlight target.
- Added the `highlight` system and its tokens `--tbf-highlight-color`, `--tbf-highlight-width`, `--tbf-highlight-glow` and `--tbf-highlight-duration`. The ring follows reduced motion.

## 30.2.1

- The locale switcher's trigger renders through `button()` like the theme button beside it, with the same classes. It was forced to the `chrome` variant in the header and to `secondary` in the product sidebar, so it never matched. A `variant` passed to `locale_switcher` still wins.

## 30.2.0

- Added `@trebired/frontend/cms`, a content system an editor application drives. `defineContent` declares fields and collections with their limits, `CmsProvider` and the `CmsText`, `CmsRichText`, `CmsImage`, `CmsLink` and `CmsCollection` components render them, and `validateCmsDocument` checks a content document against the model in every locale.
- Added the `cms` config key: `enabled`, `contentDir`, `mediaBase` and `editorOrigins`. It is off by default, and with it off the components render content without markers or edit code.
- Added edit mode. It starts only inside a frame from one of `editorOrigins` that sends the nonce the page was opened with, outlines editable content, edits plain text in place within the field's limits and shows the parent's drafts without a rebuild.
- Added `readCmsDocument`, `copyCmsMedia` and `writeCmsManifest` to `@trebired/frontend/server`. Published content is `<contentDir>/content.json` in the app's repository, written in one key order by `serializeCmsDocument`.

## 30.1.0

- Added `config` to `logs_view`. It is written into the view's settings script, so a page can hand the log viewer a `logsDataUrl`, its messages and other settings without a client file of its own.
- A modal opened from script closes on an outside click and on Escape, and traps focus. The listeners were only installed when a trigger bound, so a modal without one, such as the log entry window, ignored all three.
- A modal closes on an outside click only when the press also began on the backdrop. A text selection dragged out of the modal no longer closes it.
- Every `ModalRoot` and `createModal` modal has a close button at the top right of the overlay, not of its content. `closeButton={false}` leaves it out, a modal with `modal-backdrop-close="false"` has none by default, and `closeLabel` or `lang` set its label.
- Added `refreshIntervalMs` to the logs config. With a `logsDataUrl`, the viewer fetches the newest page on that interval and merges it into what it shows, so an app without a log socket still gets a live log. It skips while the view or the browser tab is hidden, and stops when the view leaves the page.
- Log lines carry `tbf-log-line` again. They were rendered with a bare `log-line` class, so the line styles never applied: no hover background, no pointer cursor and no padding. A hovered line falls back to the muted surface, the colour a hovered dropdown option uses.
- A log view with a `logsDataUrl` and no deployment to stream loads its first page from the URL. It used to count the skipped socket as loaded and stayed empty.

## 30.0.0

- Breaking: `button()` without a `variant` is `primary` instead of `secondary`. Primary is the standard button and secondary the quieter one; the surface `Button` keeps its own `secondary` default.
- Breaking: removed `renderSidebar` and `renderMobileNav` from `ProductShellLayout`. The layout renders the left sidebar and the mobile menu from `nav` and the right sidebar from `aside`, so an app hands over data and the package owns the whole sidebar pipeline.
- Breaking: removed `statusRepositoryId` from dynamic sidebar items and `repositoryId` from the loader contexts. A loader slot is general now: a running count shows a loader, otherwise the status text picks an icon, colour and title from the `statuses` passed to `DynamicSidebarLinkList` or `nav`, otherwise the idle count shows while the link is active. The server render and the browser runtime draw it from the same map, so an app no longer writes a loader renderer twice.
- Added `items`, `statuses` and `mobile` to `nav`, and `nav` may be a function of the sidebar context. `items` replaced link groups: a `divider` item draws the sidebar's own separator, so every app's sections look the same. Groups stacked separate lists with a gap and no separator.
- Added `aside` and `labels` to `ProductShellLayout`.
- Added `createSidebarSource` on the server. From `counts`, `rooms` and an optional `scope` it hydrates render-mode sidebars (pass it as `sidebarSource` to `createRenderModeApi`) and resolves live refreshes. The latest source created is the app's: `createRenderModeApi` and `createLiveSocketServer` use it when they are not given one, so an app wires nothing. A refresh rebuilds the request for the sidebar's path with own properties, so the getter-only `req.path` of Express does not throw.
- Breaking: removed the HTTP sidebar refresh. `attachFrontendFramework` no longer takes `sidebarLive` or registers `/ui/sidebar/live`, and `attachSidebarLiveRoute`, `createSidebarLiveRefreshHandler` and `SidebarLiveRouteOptions` are gone. Dynamic sidebars refresh over the live socket (`sidebar:sync`) when no `request` is passed, subscribing through the runtime's `subscribe` adapter.
- A dynamic sidebar refreshes only on a room message whose event is `sidebar`. A message without an event refreshed it too, and binding and every page change asked for counts the server render had just drawn.
- Added `onActivate` and `active` to `card_body`. A row that acts in place, such as one opening an item in the same page, is a keyboard-operable button that ignores clicks on the controls inside it, and `active` marks it the way a selected card is marked. `actionTrigger` only follows a link.
- A card link ignores clicks on a label and on elements with the `button`, `checkbox` or `switch` role inside it. Ticking a checkbox in a linked card row followed the link.
- The themed favicon's `render` may return a promise.
- Added the `ink` tone for `status_dot`: the strongest foreground of the theme, for a mark that has to stand out without implying a status. It reads `--tbf-tone-ink` and falls back to the text colour.
- A checkbox with no title and no description renders as the bare box: no chrome button, no padding and no empty body, with a 24px pointer target.
- A card row that acts as a button draws its focus ring inside its border, so a scrolling list no longer clips it.
- Card segments shrink to the card. A long segment wraps onto more lines instead of running past the card's edge, and a `truncate` text inside one ends in an ellipsis. `tbf-truncate-1` is an inline block capped at its container, so it truncates on inline elements too.
- Breaking: removed `"2xs"` from the gap scale. It produced `tbf-gap-2xs`, a class with no rule, so a stack given it had no gap at all, the steps header included. The extra-small gap is `"xs2"`.
- A minimized sidebar centres its controls. The column stretched them, so fixed-size icon buttons sat on the start padding edge and a card padding wider than the column pushed them off centre.
- Added `align` to `button`. `align: "start"` lines the icon and label up on the start edge, so a column of buttons used as an in-page navigation reads as a list instead of a stack of centred labels. The default stays centred.
- Added `button` to `disclosure`. Given `{ size, variant }`, the trigger renders as that button, start-aligned and full width, so a disclosure inside a button list looks like the buttons it holds. Its panel opens with the `gap-xs2` row gap instead of the `gap-sm` panel gap and indents its content by `gap-sm`.
- Added `nav` to `ProductShellLayout`. Given its items, the layout renders the left sidebar and the mobile menu itself: active links from the current path, soft redirects, and the default sidebar controls with minimize already wired to the sidebar. An app no longer composes `ProductShellSidebar`, its controls and the mobile nav by hand.
- The package keeps a minimized sidebar minimized across reloads by itself. Minimize now writes the `sidebar_<side>_minimized` cookie the server side already read, instead of a localStorage key the server could not see, and the `sidebar` service attaches a middleware that puts every side's state on `res.locals.sidebar`. The React render shell carries it as `shell.sidebar`, and `ProductShellLayout` renders `ProductShellSidebar` and the body minimized from it. Before, an app that did not read the cookie and pass `minimized` itself got a sidebar rendered expanded that collapsed across the page after load. `middleware: false` on the service turns the middleware off. The boot script reads the cookie too.
- Raised `@trebired/utils` to `^0.9.9`, whose `requestCookies` reads the `Cookie` header when no cookie parser ran, so the theme and sidebar cookies reach the server render without `cookie-parser`.
- `ProductShellSidebarDefaultControls` takes `controlsId` as optional. Inside a `ProductShellSidebar` the minimize button targets that sidebar's own shell, so a `controlsId` that names nothing on the page can no longer leave the button dead. Outside one it falls back to `sidebar_shell_<side>`, the id `ProductShellSidebar` gives its shell by default.
- `button()` takes the icon sizes `xs` and `xs2` with `icon: true`, so every square icon button size the theme defines is a prop instead of a class name.
- Without a theme, `primary` draws the standard bordered button and `secondary` a transparent one with the same border. The filled `primary` fallback is gone.
- Fixed a disclosure's open arrow turning the arrows of every disclosure nested inside it. Only the disclosure's own trigger arrow turns now, so a closed disclosure inside an open one keeps pointing right.

## 29.11.1

- Raised the dependency ranges to the current releases: `@trebired/logger-adapter` to `^0.8.2`.
- Retargeted the repository's own bundler config at `@trebired/bundler` 5.19.
- Moved the repository's own Code Discipline config to `@trebired/code-discipline` 8 and the named preset `@trebired/configs/code-discipline/preset_01` from `@trebired/configs` 0.6.0.

## 29.11.0

- Breaking for presets: a preset is named `<package>/frontend/<preset>` and resolves through `applyPresets` in `@trebired/utils`, the system every Trebired tool shares. It is read from `.<organization>/frontend/<preset>/config.ts` in that package; a bare package name and a preset written for another tool are refused. Use `presets: { use: ["@trebired/configs/frontend/preset_01"] }` with `@trebired/configs` 0.6.0.
- Fixed dropdown values sitting low in their box. The touch-target floor set a 44px minimum on the dropdown label while the box stayed at `--height-input`, so the label overflowed the box and centred its text below the middle. The floor now sizes the box, `max(--height-input, --tbf-target-min)`, and the label fills it; the label stays on one line and ends in an ellipsis.
- Changed a text input's minimum height from a fixed 36px to the dropdown's box height, so inputs and dropdowns in one row are the same height.
- Changed the touch-target floor to be set from config: `design.semantics.targetMin` writes `--tbf-target-min`, and the package default no longer outranks it.
- Added `label` to `input` and `textarea`, rendered like a dropdown's label.
- Fixed checkboxes and radio rows writing `radius-lg` without the namespace.

## 29.10.0

- Added `presets` to the frontend config. `presets: { use: ["<package>"] }` loads each package's `.trebired/frontend/config.ts` and merges the application's own config over it, the same shape Code Discipline uses for its presets. A preset declares its own `forVersion` and cannot nest presets; the startup config check applies presets too.
- Changed `createFrontendTokenHelpers()` to take its palette as an optional argument. Without one, semantic names and colour families are plain strings, so an application whose palette comes from a preset builds its container tokens without importing that palette.

## 29.9.0

- Changed `Tabs`, `TabList` and `TabButton` to render the same tab list and buttons as `tabs()`, so `components.primitives.tabs` styles both. The plain tab set had its own hardcoded height, padding and selected state that no config reached, so two applications with the same config showed two different tab bars. The plain root is now `tbf-tabs-group`; `TabList` carries `tbf-tabs` and each `TabButton` carries `tbf-tab`.
- Added motion tokens wherever the package animated on a hardcoded timing, so a config sets every animation: `primitives.tabs.motion` (`duration`, `easing`, `offset` of the pane entering), `primitives.dropdown.motion` (`duration`, `easing`, `closeDuration`), `primitives.toggle.motion`, `primitives.loader.motion.duration`, `primitives.progress.motion` (`duration`, `easing`, `slideDuration`), `surfaces.hairline.motion`, `shell.header.burger` (`duration`, `fadeDuration`, `easing`), `media.embedFrame.motion`, `media.expandableImage.motion` (`zoomDuration`, `iconDuration`, `easing`) and `media.lightbox.motion` (`duration`, `easing`, `controlDuration`, `closeDuration`). The defaults are the timings that were hardcoded.
- Added `primitives.steps`, `primitives.wizard`, `media.carousel` and `surfaces.visibility` to the config, each with its `motion` (visibility: `duration`, `easing`). Their animations had no config at all.
- Changed `TabPanel` to animate in when a `TabButton` switches to it, with the same animation and tokens as a `tabs()` pane. A switch in the plain tab set used to swap the content without any motion.
- Changed popover triggers to draw no arrow by default. `components.overlays.popover.trigger.indicator.display` turns it back on for every trigger (`block`), and `PopoverTrigger` with `indicator` turns it on or off for one. Every popover trigger on every site drew a chevron unless it opted out.
- Fixed components writing class names without the namespace, so tbf's own styles never reached them since 15.0.0: the sidebar's minimize, theme and about controls, the language and theme popovers, the logs viewer, the editor surface, the graph shell, the file tree, carousel controls, key-value inputs, flash dialogs and more. They now build every class with `frontendClassName`.
- Changed the product shell sidebar controls to render as one button: minimize, theme, language and about share `primitiveButtonClassName({ icon: true, tooltip: true })`. `locale_switcher` takes `variant`, `chrome` by default as in the header, and the sidebar passes `secondary`. The controls card carries `data-tbf-dense`, so the four icon buttons are square at the button height instead of 44px wide and fit the sidebar.
- Added `components.primitives.disclosure`: `root.padding`, `trigger.color`, `trigger.fontSize`, `trigger.fontWeight`, `indicator.size`, `indicator.color` and `panel.gap`. A disclosure took none of its look from config before.
- Fixed the `download_graph` and `upload_graph` colours and the contribution heatmap levels ignoring `components.data.graph`. Since the data attributes were namespaced in 15.1.0 they read `--tbf-data-tbf-graph-…`, a name no config writes, so `download`, `upload` and `heatmap` had no effect.
- Fixed `components.primitives.quote` `root.borderColor` and `text.lineHeight`, and `components.shell.outline` `link.active.borderColor` and `dock.maxHeight`, having no effect. Their stylesheets read `…-border-color`, `…-line-height` and `…-max-height`, names the config never writes because it shortens them to `…-border`, `…-line-h` and `…-max-h`.
- Removed the unprefixed `disclosure-trigger` and `disclosure-panel` classes a disclosure wrote into its markup. Nothing styled them.
- Exported `graph` from `@trebired/frontend/graph` again. It is the chart the presets `cpu_graph`, `memory_graph` and the rest are built on, and a product that charts something with no preset, such as disk reads and writes, had no way to render one after the export lists were drawn in 26.0.0.

## 29.8.0

- Added `css` to the config: a string added to the end of the generated stylesheet, for CSS another package builds, such as `printGrainCss()` from `@trebired/overprint/grain`.
- Changed the `@trebired/overprint` peer range to `^0.9.0`.

## 29.7.0

- Changed `frost` on a device whose main input cannot hover, `(hover: none)`, such as a phone or a tablet. A live blur behind every paragraph made scrolling stutter there, so the block gets a 72% tint of the ground it sits on, faded at its edges, and the runtime measures nothing. `--tbf-glass-filter` is `none` on the same condition.
- Changed reveals to stay off on those devices. A block sliding up while a finger scrolls the page reads as the layout shifting, so every block is simply in place.
- Changed page minimum heights from `100dvh` to `100svh`, in the layout, the centred viewport and the error page. `dvh` follows the mobile address bar, so anything sized by it moved while the page scrolled. Overlays that must fit the visible area keep `dvh`.
- Changed the scroll state and header tone scripts to touch `<html>` only when a value changes, and the header tone to measure at most once a frame instead of on every scroll event.
- Raised the `@trebired/overprint` peer range to `^0.8.0`.

## 29.6.0

- Added `preload` to each font family in `assets.fonts.families`. It lists the weights to preload in every subset and style of the family (`true` for all of them), and a family without it is no longer preloaded. Sites preloaded every font file they declared, often a dozen or more, so the first visit downloaded weights no page shows first and the browser warned about each preload a page did not use. `loadConfig()` returns the files as `fontPreloads`, and `generateFontPreloads(config)` is exported; `@trebired/bundler` 5.19.0 preloads only those. A weight in `preload` that is not in `weights` fails the config.

## 29.5.2

- Changed the unverified frame warning to a short line logged under `trebired.frontend.frames`, such as `Removed tbf-unverified iframe#chat "Support" https://chat.example/widget`, which names the frame by its tag, id, title and address instead of printing the whole element. It goes through the page's logger when one is installed, the way the bundler's attribution does, and to the console otherwise.

## 29.5.1

- Fixed an unverified frame staying in the page, hidden, when a script appended it to `body` before the page had finished parsing. A frame placed straight into `body`, `html` or `head` belongs to no island, so it is removed whenever it arrives; only a frame inside the markup, which React may hydrate, stays hidden in place.

## 29.5.0

- Added unverified frames. An `iframe`, `frame`, `object` or `embed` is shown only when it carries `data-tbf-frame`. `frontendBoot()` adds a head script that hides every frame without it before the first paint and removes one that a script other than React inserts after the page has parsed, such as a frame the host appends; a frame in the server markup or rendered by React stays in place hidden, so hydration is never broken. Each one is reported in the browser console as removed or hidden. `EmbedFrame`, `MapEmbed` and the editor surface carry the attribute; an app's own frame spreads the new `frontendFrameAttrs()`, and `FRAME_ATTRIBUTE` names it. `frontendBoot({ frames: false })` turns the script off.

## 29.4.0

- Added `credit` to `SiteFooter`. A site turns it on to end the note row with "Made by Trebired", in the reader's language ("Vytvořil Trebired" in Czech), where "Trebired" links to trebired.com in a new tab with the outside-link icon and keeps the referrer. `credit={{ href, name }}` credits another maker. A footer shows no credit unless the site asks for it.

## 29.3.0

- Added consent to `EmbedFrame` and `MapEmbed`. With `consent={{ provider: "Google Maps" }}` the frame loads nothing at first: it names the provider, says that loading the content sends the visitor's IP address and browser details there, and shows a button with an eye icon that loads it. The choice is kept per provider in `localStorage` and applies at once to every embed of that provider on the page, so a visitor who has agreed sees the content straight away on later visits. The message and the button come in English and Czech. `EmbedFrameState` gains `"consent"` for a frame waiting for the click, and `EmbedFrameConsent` is exported.
- Fixed a parent link staying active beside its own sub-page. A link is active on its path and on the paths below it, so in a footer group, a header sheet or a menu section that lists both an overview (`/stay`) and one of its pages (`/stay/rooms`), both were marked current on the sub-page. Within one list only the closest match is active now; the overview stays active on its own page and on sub-pages the list does not name, and a header group still lights up for any of its pages.
- Changed the headings the chrome renders to keep a page's outline in order: footer columns, the mobile menu's sections and a header sheet's columns are `h2` instead of `h5`, and the accessibility dialog is named by an `h2` with an `h3` for each group of settings instead of an `h4` and `h5`s. A page's last `h2` was followed by the footer's `h5`, and the dialog put an `h4` before the page's `h1`, which outline checks report as skipped levels. Each heading keeps its former size through its class (`--tbf-h4-font-size` or `--tbf-h5-font-size`), so nothing changes on screen.
- Added `createSitePages`, the page system of a static site. An app gives it a loader per route, or a function from a route to its loader, an error page and an optional wrap, and gets `PageContent` and `preparePage` for the server and `mountPages` for the client. Every page is its own chunk, so a first visit downloads only the page it opens; the client prepares the route before hydrating and before each soft navigation, and starts loading a page's code when a soft-redirect link to it is hovered or focused. `usePageRoute()` reads the route inside a page. Apps no longer write their own content island, page map or loader.

## 29.2.1

- Fixed an uncaught `InvalidStateError` when the browser aborts a theme view transition. Chrome aborts one when the layout changes before its first frame, for example while images load during the first scroll, and the transition's `ready` promise rejected with nothing to catch it. The theme still applies; the rejection is now handled.
- Fixed the locale switcher trigger repeating the language code when a locale has no flag. With `flagCountry: false` and no `icon`, the trigger showed the code as its mark and again as its label; it now shows the code once. The menu keeps the code beside each language name.
- Fixed the `textLink` decoration tokens skipping external links. An external link wraps its text and icon in an inline-flex span, which a link's own `text-decoration` never reaches, so a configured underline showed on every link except the external ones. The span now carries the link's decoration itself, under the text and not under the icon.

## 29.2.0

- Added frost. `frost: true` on a container, a part or a variant blurs whatever lies behind the body text inside it, so text stays readable over a print or a photo without a colour, an outline or a box. Each paragraph, list item, quote, caption and definition gets a backdrop blur shaped around its own lines, with an uneven, soft edge, so the frost sits only behind the words and never fills the block's width. Titles are left alone. `--tbf-ui-frost-blur` and `--tbf-ui-frost-feather` adjust it.
- Changed the optional `@trebired/overprint` peer to `^0.6.0`.

## 29.1.0

- Fixed a popover close button doing nothing after its `PopoverPanel` moved into the layer root. The panel renders in place on the server and is portaled after hydration, and the close listener stayed on the element it replaced. Close buttons are now matched against the popover's current element.
- Added the outline dock. Below 1024px, where the page outline's rail is hidden, `PageOutlineLayout` shows a small button in the bottom corner with the current section's name. It is a popover: it opens the same outline the rail shows, with its line and moving marker, above the button, and choosing a section scrolls there and closes it, as does a tap outside or Escape. When the current section changes, its name slides in from the direction the reader is moving and the button's width follows it. The button is opaque in every state, hovered, focused and open included, on the same surface as popovers, so the page never shows through it; both stop for readers who prefer reduced motion. The dock slides away when the document leaves the screen, for example as the footer scrolls in, and comes back when it returns. The dock and the rail share one current section, and a boot script copies the rail's restored section into the dock before the first paint, so on load, reload and back navigation the dock shows the same section as the rail without a jump or an animation. `PageOutlineDock` renders it on its own, and `components.shell.outline.dock*` tokens set its inset, width, height and motion.
- Fixed focus rings cut off inside an open `Disclosure`. The panel clips what overflows it so it can animate open and shut, and a control that filled its width, such as the search input in the header's mobile menu, lost the sides of its focus ring. The panel now clips `--tbf-focus-bleed` further out (the focus ring's width plus its offset plus 1px) without moving its content: it is padded by that much and pulled back out by the same amount.
- Added `SiteLinkCategory`, the heading and links of a footer group and of a section in the header's mobile menu, so both are laid out the same. `components.shell.category.gap` and `linksGap` set its spacing and fall back to the footer's `column.gap` and `links.gap`, so a footer configured before keeps its spacing and the menu now matches it. The menu section no longer uses `menu.linksGap` between its heading and links, and categories that follow each other in the menu are spaced like the groups of a footer column (`components.shell.category.spacing`).
- Changed the space between the links in a header sheet column from `gap-sm` to `gap-xs2`. Each link now holds its underline inside its own box, so the links need less space between them.
- Changed the text link to hold its underline inside its own box. The link reserves the space the underline takes below the text, whether the underline shows or not, so showing it moves nothing and it is never cut off by a container that clips what overflows it. The distance between the text and the underline is unchanged.
- Changed a header sheet entry so only its label is the text link. The whole entry is still one link and now reaches the full width of its column, so the row is clickable to its end, but hovering it underlines and colours the label alone; the description under it keeps its colour and gets no underline.
- Added title fit. With `design.titles.fit` set, every `Title` on a narrow screen is set as big as its width allows on as few lines as it can: it tries one line, then two and more with the words split evenly, takes the fewest lines that keep the title at least its own size, and sizes that split so its longest line fills the width, never bigger than the title's size on a wide screen. The package reads the title font's character widths from its Fontsource WOFF file when it generates the CSS and declares them as `--tbf-glyph-*` variables, and `Title` writes each word and each split as sums of them, so the server markup is fitted on the first paint. `below` names the breakpoint and `font` and `weight` choose the font when the heading semantics do not name a configured one. `Title` takes `level={1}`, `text` for children that are not plain text and `fit={false}`; the package's modal, panel, editor, log and list titles do not fit.
- Added `Quote`. A quotation sits behind a rule down its start edge with a quote mark above it and its source, from `cite`, at the end under the words. It renders as a `figure` with a `blockquote` and a `figcaption`; `components.primitives.quote` sets its rule, inset, spacing, mark, words and source.
- Fixed selected outline text rounding its corners. The outline drawn for a selection is laid on a square of offsets instead of a circle, so a selected letter keeps the square corners of its stroke.
- Changed the optional `@trebired/overprint` peer to `^0.5.0`.
- Fixed the text link's underline hanging half a line under its text. It was placed from the bottom of the link's box, so in body text with a tall line height it sat closer to the next line than to its own words, and it grew with the line height as well as with the text. It now sits a set distance under the baseline: `textLink.root.underlineGap`, `0.35em` plus `0.375rem` by default, so it grows with the text but less than in proportion. `textLink.root.underlineMidline` is half the font's ascent minus its descent, `0.325em` by default. `textLink.root.underlineOffset` still replaces the whole position when an application sets it.
- Changed the footer tagline to the medium text size, the app's `md` step. `components.shell.footer.tagline.fontSize` sets it.
- Fixed the header sheet closing under the pointer while it opened. The sheet wiped open with a `clip-path` on itself, and a clipped area takes no pointer, so a reader who moved down into it quickly and stopped on a part the wipe had not reached yet was outside the header as far as the browser could tell, and the sheet closed 180 ms later; a press there landed on the page underneath. The wipe, the background, the border and the shadow are now on the sheet's body, and the sheet itself covers its whole area from the first frame of the wipe.
- Fixed `PageOutline` showing two sections as current, or the wrong one. Its boot script saved the section it had marked when the page loaded, kept that node after a soft navigation replaced it, and saved it under the address the page was first loaded at, so a reload could restore a section from another visit; hydration then left the restored link marked beside the one React marked. The section is now read from the live outline when the page is left and stored under the address it is left from, and React takes over the section the script marked instead of starting from the first one. The bar moves under the current link before the first paint and whenever the list changes size, and a section chosen from the outline stays current while the page scrolls to it. At the end of a page whose last section is too short to reach the reading line, the last section is current. The scroll boot script stores its position under the address the page is left from too.

## 29.0.0

**Breaking: the site chrome reads its links from the config.** An application declares every link once under `links` in the frontend config: a key, an `href`, the `site` a path belongs to and whether it is `external`, grouped into `categories` and listed per site in `sets`, with labels, descriptions and headings per locale in `messages`. `SiteHeader`, its sitemap sheet and `SiteFooter` read that declaration, so a link is labelled, targeted and marked the same way wherever it appears. `SiteHeader` no longer takes `links`; `SiteFooter` no longer takes `columns`, and its `site` band no longer takes `links`. Hand the config to `configureSiteLinks(links, { set, origins })` in the server and client entries.

- Added external links. A link with `external: true` opens in a new tab with `rel="noopener noreferrer"`, never soft-navigates and carries the external-link icon after its label in the bar, the sheet, the mobile menu and the footer. `links.icon` replaces the icon.
- Added the footer's note links. A set's `footer.note` links sit beside the footer's `note`.
- Added links across sites. A link whose `site` is not the rendering set's own takes that site's origin from `origins` and hands the reader's locale over.
- Added validation of the links config when it is read: a key no link defines, a missing label in any locale and a header group with neither links nor the sitemap are refused with the path that is wrong.
- Removed `node` and `active` from a site link. A header link is a link from the config; it cannot be replaced by arbitrary markup or forced current.
- Added `@trebired/frontend/hollow`. `HollowText` prints outlined text with riso shapes inside its letters, coloured by an `inks` pair or by the nearest `HollowPalette`; the print is sized in `em`, so the server markup carries it on the first paint, and each layer is swapped for a cached bitmap after hydration. `seeded()` and `scatter()` export the shape generator for prints that should match it. The print comes from `@trebired/overprint`, an optional peer dependency an application installs only when it imports the subpath.
- Fixed selected outline text losing its outline. `tbf-text-outline` keeps its outline while selected and only the outline takes the selection colour; `design.semantics.selection.bg` colours it when set.
- Added scroll restoration on reload and back/forward navigation. The scroll boot script restores the reader's position itself once the document is parsed, with the page hidden until then, instead of letting the browser restore it against a page still parsing and correct it with a visible jump. The header tone script waits for the page to show before it measures.
- Changed scroll reveals to start from server markup that is visible. A target already on screen or above it when the runtime binds is shown without a transition, targets reached by a soft navigation are shown the same way, and only what is still below the fold is hidden. Reveal motion runs only for readers without `prefers-reduced-motion`. The root marker is now `data-tbf-reveal-root="live"`.
- Changed tooltips to take the tone of the element that opened them, as popovers already did.
- Added external short-form prose links. `[GitHub](https://github.com/Trebired)` opens in a new tab like the comment pair with `tab`.
- Changed the text link's underline to scale with its text: the offset, the radius and the thickness are in `em`, with a 1px minimum. The link shows the pointer cursor, and its font weight, letter spacing and case tokens no longer outrank utility classes.
- Changed a sheet entry to be one text link: the whole entry carries the link's colour and states, its label and description inside it.

## 28.2.0

- Changed `SiteHeader` groups to open the header's sheet instead of a popover. The sheet is a band under the bar, as wide as the header, painted with the bar's surface and following its tone, with its content on the bar's gutter. It opens on hover and on press, closes when the pointer leaves the header, on a second press, on Escape, on a press or focus outside the header and when a link in it is chosen, and moves focus to its first link when opened from the keyboard. Its layout has no tokens and is the same in every application.
- Added nested groups and link descriptions. A group whose children are groups lays out in the sheet as columns, each under an `h5`; a link's `description` is printed as one line under its label. The mobile menu shows the same groups as disclosures with the same headings and without the descriptions.
- Added site search. `createSiteSearchIndex()` in `@trebired/frontend/server` reads each language's rendered pages into `tbf-search/<locale>.json` at build time, taking only the page's own content. A `SiteHeader` group with `search: true` shows a search field in its sheet and in the mobile menu; it loads the reader's language on first focus, matches every word ignoring accents and case, ranks titles over headings over text, links a heading match to its section and marks the matched words in a snippet. `SiteHeader` takes `lang` for the language it is rendered in.
- Changed the indent to fit its text. `typography.indent.size` and `flow` now name the step for body text under an `h2`; the indent scales by the size of the text it moves and by the square root of the size of the largest heading in its block, so small text under a small title steps in a little and a lead under a page title steps in more. The configuration is unchanged. Browsers that cannot divide lengths in `calc()` keep the fixed step.
- Fixed a group's label in the mobile menu standing out from the links around it. It was inset by its own padding and printed in the full text colour; it is now the same text link as every other entry, muted, on the same edge, with the same hover and active states.
- Added the tone's `ground`, the background of whatever tone region an element sits in: the page by default and the ink inside any dark region, set by `--tbf-dark-ground` when an application wants another. The site header, its sheet and mobile menu, the inverse footer and popovers paint with it, so chrome has no background system of its own; `components.shell.header.rootBgDark` is gone, and a dark header takes the ink like every dark band. A popover takes the tone of the element that opened it, so one opened from a dark header is dark although it is portaled out of it.
- Changed the sheet's columns to wrap at four per row, so a group of more than four groups fills rows instead of narrowing, and capped the sheet at the window's height, scrolling inside it, so a long one never runs past the screen. The sheet opens at its full height behind a wipe instead of growing from nothing, so no scrollbar flashes while it opens. A column's links stop at the height of four and scroll with the `tbf-scroll-min` scrollbar, so one long group no longer sets the height of its whole row.
- Changed a header group to never show as current. A group is a menu, not a page: it lights up when it is hovered or open, and a group holding every page no longer looks active on all of them.
- Changed the input to ease into focus. Its outline is always drawn, transparent at rest, so focus fades the ring in and settles it inward instead of snapping it on; border, background and colour changes ease the same way.
- Added `primitives.input.root.bg` and `primitives.input.root.border`. The input reads them before its defaults, so an application can give every input its own background and border from config.
- Changed a link whose page is current to light up a text link inside it, as hovering it already did.
- Fixed popovers placed partly off screen near the right edge. Placement measured the panel while its opening scale shrank it and against a viewport that included the scrollbar; it now uses the panel's layout size and the document's client width.

## 28.1.0

- The indent reaches past documents. `typography.indent.flow` steps in every paragraph and quote that follows a heading among the same siblings, so a band, a card or a hero indents its text under its title the way a document section does without wearing a class. It is zero by default, which leaves every existing page as it was; set it to the indent step, `token.gap("md")`, to turn it on. Only text moves: a grid, a figure, a button or a wrapper after a heading stays on the heading's edge, a document, whose body already wears `tbf-indent`, is not indented twice, and centered text (`tbf-text-center`, a centered column, the error page) is left alone so it stays centered.

## 28.0.0

**Breaking: a container class is emitted under `tbfm-`.** `containers: { card: … }` now writes `.tbfm-card`, `.tbfm-card__header` and `.tbfm-card--muted`. Two prefixes mark two kinds of ownership: `tbf-` is the package's own and closed to applications, while `tbfm-` is tbf-managed, named and owned by the application and only compiled by the package. A bare `.card` said neither, and sat in the global namespace where anything could collide with it. Container names in config stay bare, and may not start with either prefix.

**Breaking: config speaks in tokens, and a token written by hand is refused.** Every value a container declares comes from the config token helpers · `token.semantic`, `token.frontend`, `token.gap`, `token.radius`, `token.variable`, `token.border`, `token.colorMix`, and `token.css` for composing them. A helper result carries a runtime mark, so a string like `"var(--tbf-page)"` typed into a container is rejected when the config is read, naming the property and what to use instead.

**Breaking: paragraph size comes from the text-size scale.** A paragraph was set to a constant `1rem`, and to `0.9375rem` under 769px, so a site that wanted larger running text had to override `p` against the package and fight every utility that came after it. The scale now emits `--text-size-<step>` for every step and `--text-size-body` for the step paragraphs use, chosen by `design.scales.textBody` (`md` by default, rejected unless it names a declared step). A paragraph reads `--text-size-body`, and the mobile reduction is gone: a site that wants a smaller step on phones sets it rather than inheriting an off-scale number. The `tbf-text-xs`, `-sm`, `-md` and `-lg` classes were also written twice, once by the scale and once as fixed pixel values in the utilities that won the cascade, so a site that changed the scale saw no change; the fixed copies are removed and every `tbf-text-<step>` reads its scale variable.

**Breaking: footer group headings are plain `h5` elements.** The `__heading` class, its styles and the `shell-footer-heading-*` variables are gone; a heading takes the page's own `h5` style and the footer's text colour, so it reads as part of the type system instead of a separate label.

**Breaking: the heavy systems live on their own subpaths.** `@trebired/frontend/graph`, `/logs`, `/editor`, `/explorer`, `/code`, `/fullscreen`, `/live`, `/realtime` and `/socket` each export their system whole, runtime and React components together, and the root and `/react` entrypoints no longer re-export them. A re-export kept the system in every page the moment anything else was imported from the same entrypoint, because a bundler cannot drop a module that is reachable both from a static re-export and from an on-demand import. Only the import path changes; `LiveIslandMount`, `LiveRegion` and the fullscreen buttons stay on `/react`.

**Runtime systems load when the page carries them.** `bindFrontendRuntime` used to import every widget system and bind each one on every page, so a site that drew no chart still shipped Chart.js, the log viewer, the code highlighter, the editor, fullscreen and the live socket client in its entry. Graphs, logs, code blocks, editors, fullscreen, source-language breakdowns and live cards and lists are now imported the first time their markup appears in a bound root, each as its own chunk; a page without them never downloads them. The package declares `sideEffects`, so a re-export an app never imports is dropped from its bundle. On a marketing site the client entry fell from 990 KB to 82 KB once its routes were split as well, and a page transfers about 250 KB of script instead of 390 KB.

**`mountLiveIsland` takes `prepare`.** The hook runs before the island renders or hydrates, on the first mount and on every remount after a soft navigation, and the island waits for it. It receives `url`, the address the island is about to render; during a soft navigation that is the target, because the history entry is pushed only after the new content is in place. An app uses it to load what the island renders, such as the page module of the current route, so a route can live in its own chunk and still hydrate against the server markup.

**Breaking: `moneyRatesSource` no longer stamps `fetchedAt`.** The value carried the moment of the fetch to the millisecond, and a site that inlines its build data then shipped a different client bundle on every build: one chunk changed, every chunk importing it was renamed, and visitors downloaded all of it again after each deploy. The value is now `{ base, date, rates, source }`, a pure function of what the exchange published, so two builds of the same day are byte-identical. `date` remains the date the rates are for.

**Breaking: `gravatarProfilesSource` and `profileHash` are removed.** Gravatar's public API returns no custom links without a key, and a team page is better served by a file each person publishes and edits in their own repository. An application that listed people through Gravatar declares its own source under `data.sources`.

**Breaking: `shell.header.maxWidth` names the content band, not the bar.** The bar used to carry its gutter inside that width while the footer and every page band carry it outside, so one value produced two different content lines: past about 1366px the brand sat one gutter further in than the title under it. The bar and the mobile menu now add the gutter to the cap, so `80rem` in the header and `80rem` in the footer put their first character on the same vertical line at every width. An application that compensated by widening the header should drop the compensation.

- The mobile menu reads the gutter from `bar-px` and `bar-px-wide` instead of a hardcoded `1.5rem` / `1rem`, so an open menu's links line up with the brand above them.

- `hairline` rendered as a `<ul>` kept the browser's 40px list indent, and since the root's background is the border colour, that indent painted as a wide grey bar down the left of every hairline list. It was the one list reset in the package that did not zero its padding.

- A text document's question is a plain `<h3>`, the same level a prose part gets under the same section. It was an `<h4>` under an `<h2>`, which skipped a level and left an FAQ's outline with a hole in it; the level says how deep the heading sits, and a disclosure part sits exactly as deep as a prose part. It is also It carried its own font size, letter spacing and text transform, no longer carrying its own font size, letter spacing and text transform, which fought whatever scale the application sets for its headings and made an FAQ the one place on a site where a title did not look like a title; `shell.textDocument.questionFontSize` is gone with it. Its text now sits in the heading rather than in a `<span>`, and the trigger inherits case and letter spacing, since the HTML rendering spec resets both on a form control and the heading's own styling never reached its text.

- A document without a section navigator keeps the page frame. `PageOutlineLayout` returned its children bare whenever there was nothing to put in the rail, which dropped the frame grid as well, and the frame is what establishes the page's content column, not just the rail's position. A document that declares `outline: false`, or that has fewer sections than the outline's minimum, therefore rendered its chapters edge to edge with no gutter on either side. The frame is now rendered whenever it is asked for and only the rail is conditional; the rail column itself is reserved by `:has(> …__rail)`, so a document with no rail spends the whole measure on its text instead of holding 13rem open for nothing.

- `PageOutlineLayout` and `TextDocumentBody` take an `aside`, rendered at the top of the rail with the section navigator under it. An article needs its author, dates and a way back beside the text, and the rail was the one column that could hold them; a page had to build its own two-column layout around the document to get them there and lost the navigator doing it. Below 1024px the navigator stays hidden and the aside alone is shown above the text, so nothing it carries disappears on a phone. A layout with an aside renders its rail even when there are too few sections for a navigator.

- `TextDocumentBody` takes `opening`, which renders the document's lead, the paragraphs before the first section, as an untitled opening in the flow of the text. An article that starts with prose before its first heading, or has no headings at all, is now a document like any other; the opening carries `__opening` and is not listed in the navigator. In a framed document the opening takes the first alternate tone and the chapters continue from the next one, so the opening and the first chapter never share a tone; a framed rail sits in the content column on a phone instead of falling into the gutter. The rail now sits in a `__track` that a framed layout lays over the rail column for the full height of the document instead of placing it in the first row, so a tall rail no longer stretches the first chapter to its own height, and the rail stays in view all the way down.

- `Marquee` is exported from `@trebired/frontend/react`. The component and its stylesheet shipped, and its reduced-motion handling already honours both the system setting and the a11y toggle, but the react entry listed its exports by name and left it out, so an application could not render one without reaching into `dist`.

**Breaking: `LiveIslandMount` renders the island root and nothing else.** It used to return a fragment holding a JSON state script and the root element, and a fragment with two children is a tree fork: React derives `useId` from a node's position, so every id inside the island was computed two bits deeper on the server than on the client, which hydrates the root element on its own. Every `useId` under a live island therefore mismatched on every page of every site, and the components that pay for it are the ones wiring an id between elements, such as a disclosure's trigger and its panel. The state script is `LiveIslandState` now, with the `state` and `stateId` props moved to it, and it is rendered in its own `renderToString` call or anywhere outside the island root. An application that passed `stateId` to `LiveIslandMount` is rejected by the type, and an application that never read the script back, which is the common case, simply drops the prop.

- A binder leaves an island alone until it has hydrated, and comes back for it afterwards. `queryAll` skips any element inside a `[data-tbf-live-island-root]` still marked `data-tbf-live-island-hydrated="false"`, so no binder touches markup React is about to hydrate. On a soft navigation the swapped-in HTML was bound before the island remounted, which set `data-tbf-disclosure-bound`, flipped `aria-expanded` and marked every closed panel `inert`, and React then hydrated against a DOM three attributes ahead of it. Skipping alone would lose those elements: an observer-driven binding from `bindElements` runs once per mutation and never looks at that subtree again, which left a hero's motif canvas unstarted and unsized after every soft navigation. Each binding now also listens for the island's own hydrated event and binds that subtree when it arrives, so nothing is bound early and nothing is dropped.

- The page outline no longer reads the address while it renders. Its active section started from `location.hash` in the first client render, which the server cannot know, so opening a document at `#some-section` marked one link on the server and another in the browser and React reported a hydration mismatch. The first render now marks the item the server marks; the scroll measurement that runs once the outline is mounted picks the section actually in view, which is the one the hash scrolled to. Each link also carries `suppressHydrationWarning`, because the boot script sets `aria-current` on it before React arrives, exactly as it already did on the list.

- The page outline's list no longer argues with its own boot script. The marker offset, its height and `data-tbf-outline-ready` are written by the inline script before paint and by the marker effect after, never by a render, so the element carries `suppressHydrationWarning`: React renders none of those attributes and has no business diffing them. Without it the boot script the outline ships specifically to be correct before hydration was reported as a hydration mismatch on every document page.

**Breaking: there is one link.** `tbf-text-link` is it, and the header and the footer render their links with it. The three link styles the package used to ship are gone with their tokens: `tbf-site-link` and `tbf-site-link-label` (the whole `site-link` stylesheet), `tbf-site-header__link` and `tbf-site-header__link-label` with `shell.header.link.*`, and `tbf-site-footer__link` with `shell.footer.link.*`. A site styled its navigation in one place, its footer in another and its inline links in a third, and the three drifted. `primitives.textLink` is now the single place, and it carries the look the shell links had: the surface's own `--tbf-text-muted` at rest, full ink on hover, focus and `aria-current`, and an underline that wipes in from the start edge. The underline is the one the shell links had, down to its 0.3rem corner radius, and it is drawn on the link itself rather than on a wrapper span. Where a link is the label of a control that owns its own `::after`, such as the header's navigation group trigger with its chevron, the link sits inside that control and follows its hover, focus and expanded state. An application that configured `shell.header.link` or `shell.footer.link` moves those values to `primitives.textLink`; both are refused by the config check, so a stale declaration fails the build rather than going quiet.

- A text link reads `fontWeight`, `letterSpacing` and `textTransform`, and its states cover hover, focus-visible and `aria-current="page"` (plus the `tbf-text-link--active` modifier the shell sets). Its underline is tuned with `root.underlineHeight`, `root.underlineShift` and `root.underlineColor`, and its timing with `motion.duration` and `motion.easing`.

- The site header stopped measuring its own fit in whole pixels. `scrollWidth` rounds a fractional content width up, so a navigation that fitted exactly still reported one pixel of overflow, and a `<= 1` guard was the only thing keeping the bar out of its compact state. A row whose content measured a shade wider latched compact and stayed there, because the width it recorded to come back at was computed from that same bad number. It compares the children's right edges against the row's now, in fractions, and reports zero when the row fits.

- An anchor clears the header it scrolls under. `scroll-margin-top` fell back through `--tbf-layout-top-offset` to the header height, but the layout declares that variable as `0px` on `:root`, so the fallback never fired and the chain stopped at zero; an application that noticed had to hardcode its own header height, and one that hardcoded it exactly landed the target flush against the header's bottom border. `--tbf-anchor-top` is the greatest of the layout offset, the shell header height and the app header height, and the default offset is that plus `--tbf-anchor-gap`, one medium gap. The page outline's sticky rail reads the same value, so the rail and the heading it points at clear the header by the same amount. An application that sets `--tbf-anchor-offset` still overrides all of it.

- The header's navigation group trigger is the size of the links beside it. It is a `<button>`, which takes the browser's own font rather than the page's, and the stylesheet compensated with a hardcoded `0.875rem` while every link next to it inherited `1rem`; the one item in the bar that opens a menu was two pixels smaller than the rest. It takes `font: inherit` now, so it matches its siblings in family, size and line height without a number to keep in step. The navigation and the mobile menu carry the bar's `0.875rem` themselves, so every link in them takes it by inheritance: removing the header's own link rule had quietly let its anchors grow to the page's `1rem` while the trigger stayed behind, and the size is a fixed part of the bar rather than a per-site option.

- The page outline is marked before it hydrates. Its active item was state that started empty, so the server sent a rail with nothing current and the first effect filled it in after paint; a reader saw a blank list snap into place on every load. The server marks the first section now, and the outline ships an inline script beside its list that reads the address, moves the mark to the section a link points at and places the sliding marker, all before the first paint. On a reload it reads the section it recorded on `pagehide` instead, because clicking an outline link writes a hash and the browser then restores a scroll position that hash no longer describes, so the rail marked the old link and corrected itself a moment later. It takes the stored value only for a reload or a history move, by navigation type, exactly as the header's tone does. Verified with hydration blocked: at the top of a document the first item is current with the marker at `0px`, and on a deep link the named item is current with the marker already at its offset.

- The page outline's content column stands off its own grid line. A section heading sat exactly on it while the paragraphs under it were indented, so the heading read as hanging off the edge of the column rather than starting it, and a heavy uppercase face made the first letter look clipped. It takes `--tbf-page-outline-layout-content-px`, one medium gap by default and only once the rail is beside it; in the single column below that breakpoint there is no rail to stand off from, so it stays at zero.

- A section heading sits one step away from its body on every side. The gap under it was a large step while the indent beside it was a medium one, so the same heading was 40px from the paragraph below and 24px from the paragraph's start edge; both are the medium step now, and with the outline rail's standoff set to the same value the three spaces that frame a heading read as one measure rather than three.

**Elements say what they are.** A browser's own reader mode, Firefox's Reader View, Safari's Reader and Brave's SpeedReader alike, scores a page's markup to decide both whether to offer itself and which part of the page to keep. Nothing an application ships can turn that on; the only lever is markup that says what each region is, which is worth having on its own terms.

- A text document is an `<article>`, and exactly one. Its parts were `<article>` elements too, so a document presented a reader with a dozen competing candidates and any of them could win; a part with a heading is a `<section>` now and a part without one is a plain wrapper.

- The page outline's rail is an `<aside>` and sits outside the article rather than inside it, since navigation within an article is the first thing a reader is told to drop. The document's `<article>` holds its chapters and nothing else.

**The text document is its own system.** `document` joins the system list with the component and the stylesheet that used to sit inside `layout`, so an application that ships no documents can switch it off and an application that does gets the whole thing rather than assembling one. Its chapters alternate a page band: `alternate` takes a list of class names and each chapter wears the next one, cycling, and the application decides what those names paint. The package owns only the placement. A document that alternates lays its outline out as a page frame, one grid whose named lines run `full`, `rail` and `content`: the rail is an ordinary sticky grid item in the rail column, and a chapter spans `full-start / full-end` and re-enters the measure with `grid-template-columns: subgrid`, so a band reaches the viewport edges while its text stays on the same line as every other page's. The rail sits beside the text rather than over it, the distance between them is a grid gap, and both follow the measure at every width instead of being positioned against the viewport. `shell.outline.frame.measure` and `shell.outline.frame.gutter` set that measure, and `shell.outline.frame.offset` starts the rail level with the first heading, since the padding a chapter carries belongs to the application's band and the rail cannot read it. It still renders the page outline, and `outline` on the component now decides that explicitly: `false` refuses the rail whatever the document's front matter says, `true` insists on it below the section minimum, and left alone it behaves as before. `TextDocumentBody` is exported from the same place it always was.

**The indent is its own system.** `indent` joins the system list and ships one class: `tbf-indent` steps a block in from the start edge by `typography.indent.size`, and `tbf-indent--rule` draws a hairline down that edge from `typography.indent.border`. It belongs to no component, so anything may wear it. A text document is the first caller rather than the owner: a section's body gets the class, and a part that carries a heading gets it again on its paragraphs, which is how a document written without subsections indents once and one written with them indents twice. A disclosure section is left bare, because its cells already inset their own text and padding a panel whose background is the border colour paints a slab down its start edge instead of a margin. The page outline's content standoff reads the same token, so the space that frames a heading cannot drift from the space beside it. The site header and footer stylesheets moved under `layout/styles/site/` with the menu that was already there. `shell.textDocument.indent` is gone; the step is set once for the whole application.

- A text link's hover and active colour is the surface's `--tbf-text`, not `currentColor`. `currentColor` resolves against the inherited colour, so whenever an ancestor's own `color` was mid-transition the link's target moved every frame and its transition restarted every frame with it. The header's light-to-dark follow on scroll did exactly that: the active link fired twenty-one `transitionstart`s in one flip and settled 680ms in, while the links beside it, which read a custom property, each ran once and settled at 324ms. All of them now start once and land together.

- The shell marks a link active when a navigation starts rather than when it commits. `aria-current` used to move inside the same task that swaps the page, so the transition it triggered elapsed behind a blocked main thread and the next painted frame already showed the end state: the outgoing link ran for 59ms of its 300ms and simply snapped. A navigation now announces its destination as it begins, so the underline crosses over while the next page is being fetched and both links run the full duration. `page-pending` carries the target URL and an empty string when the navigation settles or falls back.

- A header or footer link can be any element. `SiteLink` takes a `node`, and when it is set the shell renders that node instead of building an anchor, so an application that wants a button, a custom component or anything else in its navigation is not fighting the component for it. Nothing else changes: a link without `node` still gets the text link, its active state and its soft redirect.

**Breaking: the package stops shipping application surfaces.** `prose` and `glow` are gone, with their component tokens. A reading measure and a pair of blurred orbs are boxes, not behaviour, and an application that wants them declares a container for them. `components.surfaces.prose` and `components.surfaces.glow` are refused by the config check, so a stale declaration fails the build rather than going quiet.

- A line height utility scale, `tbf-lh-xs` through `tbf-lh-lg`, sitting beside the text size scale. Each reads `--tbf-line-h-*` so an application can retune the step without overriding the class. A row pairing a heading with a value had no way to tighten both without a container of its own.

- The page outline's links no longer tint their background on hover. The colour change is the whole signal; the tint turned a quiet rail into a list of buttons. `--tbf-page-outline-link-hover-bg` is gone.

- The tooltip has no arrow. It was a pair of bordered triangles positioned from script in one coordinate system and re-clamped by the stylesheet in another, and it was never right at both screen edges at once. The panel is a panel: it centres on its trigger, clamps to the viewport, and keeps the entry direction it always had. `overlay.tooltip.arrow` is gone with it.

- A tooltip reads `data-tbf-tooltip` again after the first bind. The text was memoised per element with nothing to invalidate it, so a trigger whose tooltip changed kept announcing the old one unless `setTooltipText()` was called.

- A tooltip follows its trigger while the page scrolls. It only re-placed on resize, so scrolling left it behind.

- `VisibilityToggle` takes `tooltip`, and the runtime keeps that tooltip in step with the state: the same words the button announces are the words the tooltip shows, on both sides of a toggle.

- The `chrome` button's hover border no longer jumps to full ink. It went from a 24% mix of the current colour to the colour itself, which reads as a hard black outline on a light surface; it is a 42% mix now.

**Headings take an application's own face.** `h1` through `h6` read `--tbf-heading-font-family`, `--tbf-heading-letter-spacing`, `--tbf-heading-line-h` and `--tbf-heading-text-transform`, falling back to what they did before, and they wrap and balance like the titles they are. An application sets those once under `design.semantics.heading`, beside the `--tbf-h1-font-size` scale it could already set, and every heading follows: in a page, in a modal, in a popover, anywhere the package renders one. Before this, a heading outside the application's own markup silently fell back to the body face.

**Breaking: the accessibility settings are a dialog, not a popover.** The panel is a modal: it has its own heading, names itself through `aria-labelledby`, carries a close control, traps focus, locks the page behind it and returns focus to the trigger when it closes. The trigger announces `aria-haspopup="dialog"` instead of pretending to be a menu, and each group of settings is a heading under the dialog's own, where they used to be paragraphs dressed as titles. A settings panel with radio groups and a switch is a task to finish, not a menu to glance at, and the popover gave it no title, no focus to return to, and no outline a screen reader could follow. It closes with Escape, with a click outside, or with the trigger.

**A visibility system.** A new `visibility` system hides any region behind an icon button, and is tied to nothing in particular: mark a scope with `visibilityScopeAttrs()`, mark what may disappear with `visibilityTargetAttrs()`, and drop a `<VisibilityToggle>` anywhere inside the scope. The toggle holds both icons and the stylesheet shows the one the current state calls for, so the button never re-renders and nothing mutates markup React owns. `bindVisibilities()` binds it, `setVisibilityHidden()` and `toggleVisibility()` drive it from code, and a `tbf:visibility` event reports every change.

- `tone: "light" | "dark"` on a container, a part or a variant. The package includes its own `on-light` / `on-dark` mixin, which is what the removed `HairlineCell` did. An application no longer copies five custom properties to keep a light surface readable inside a dark band, and the two can no longer drift.

- `token.frontend(name, fallback?)` reads the package's own namespace without spelling the prefix, `token.gap(size)` and `token.radius(size?)` read the spacing and corner scales, and `token.css` composes a value out of other tokens.

- `readMoneyRates()` reads the rates a build wrote, so an application stops opening `dist/data/rates.json` itself. It takes `rootDir`, `dir` and `name`, defaults to the build's own `dist/data/rates.json`, returns `{}` when the file is not there yet, and throws if it is there and unreadable.

- `defineContainers()` types a container set at its definition, so a bad `tone` or field is a type error where it is written rather than a config error at build time.

- Every class the package writes is namespaced, and `verify:frontend` now proves it: the only unprefixed selectors are the third-party ones it integrates with (`monaco-*`, `cropper-*`), and a component may not write a literal `className`.

## 27.0.0

**Breaking: the package ships no container components, and an application declares its own.** A box that exists to hold other boxes is not something to import. `containers` config names each one and the package emits the class: `style` for the base, `on` for a state, `at` for a breakpoint, `parts` for `__element` children, `variants` for `--modifier` siblings. `<div class="card">` is then the whole API, with nothing to import and nothing to keep in step.

Removed: `PageBand`, `Card`, `CardHeader`, `CardBody`, `CardFooter`, `HairlinePanel`, `HairlineCell`, `ActionRow`, `TrackList`, `TrackItem`, `PinnedSplit`, `IconTile`, `Tag`, `AccentRule`, `Frame`, `FrameCover`, `FrameScrim`, `FrameCaption`, `FrameAction`, `CanvasPanel`, and with them the `tbf-band`, `tbf-tile`, `tbf-tag`, `tbf-rule`, `tbf-action-row`, `tbf-track` and `tbf-frame` classes.

- `HeadingScope` is exported. A container used to open a heading level by existing; now a section says so, and a title inside it steps down one.

- A container name is validated when the config is read: kebab-case, never inside the `tbf-` prefix, every field known, every breakpoint declared, every value a scalar. A typo is refused with the path that is wrong instead of disappearing from the stylesheet.

## 26.2.0

- Four width caps join the utilities: `width-xs`, `width-sm`, `width-md` and `width-lg`, each one `max-inline-size` behind a token (26rem, 34rem, 46rem, 62rem). A reading measure is a width, and an application should say it with a utility instead of a class of its own. This is what `prose` should have been: a cap, with no opinion about type.

- `text-right` and `tabular` join them, the siblings `text-center` was missing. A column of figures needs the alignment and the tabular numerals, and neither was expressible.

- `TextLink` emitted `tbf-text-link` twice, and the stylesheet declared the same selector twice in both its root and its hover rule. Once each now.

## 26.1.2

- The `prose` utility added in 26.1.0 is withdrawn. A paragraph of running text needs no class of its own: the document body already composes `column` and the `gap-*` utilities, and the reading measure belongs to whatever container the application lays its text out in. `TextDocumentBody` renders a plain `<p>`, so nothing in the package carries an application's typography any more.

- The two pre-paint header rules are guarded by `:not([data-tbf-light])` alone. The second guard said nothing: once the body script marks the header `data-tbf-dark`, the explicit dark rule paints exactly what the pre-paint rules would have.

- There is no 26.1.1: npm accepted it and never finalized it, so the version number is spent and this release carries its changes.

## 26.1.0

- The header is right in the first painted frame, on every kind of load. Three answers now agree instead of two fighting: a page opened at the top takes the tone of its first band through one CSS rule, a page reopened where it was left takes the tone it had through a head boot script, and the body script measures the band actually under the bar and marks the header `data-tbf-dark` or `data-tbf-light`, at which point both earlier answers step aside. Verified from screencast frames with a cold cache and the processor at a sixth of its speed: a dark page at the top, a reload scrolled into a light band, a reload with a dark band under the bar, and a soft navigation, each one colour from the first frame.

- `prose` joins the text utilities: the measure and the line height a paragraph of running text needs, with `--tbf-prose-measure` and `--tbf-prose-line-height` behind them. `TextDocumentBody` renders its paragraphs with it, so an application stops carrying a class of its own for the same thing.

## 26.0.1

- The text document stylesheet ships again. It was written but never registered in the layout styles, so a document rendered with no spacing at all: headings sat on their paragraphs and chapters ran together.

- The document body is built from the package's own utilities rather than rules of its own: `column` with `gap-xl2` between chapters, `gap-lg` inside one, `gap-xl` between parts and `gap-sm` between paragraphs. Only what a utility cannot say stays in the stylesheet, which is the question row, its mark and the rotation when it opens.

- `gap-xl` and `gap-xl2` join the spacing utilities, with the matching `--tbf-gap-xl` and `--tbf-gap-xl2` tokens, so a consuming application never has to write a gap of its own for the two sizes above `lg`.

## 26.0.0

**Breaking:** the public surface is the API products use, and nothing else. Every entry now lists what it exports instead of re-exporting whole folders: 1559 runtime exports became 692, of which 671 are reached by a Trebired product or by this package's own verification. Types are unchanged, since each list is followed by a type re-export of the same module. If something an application needs is missing, it was not referenced by any product when the lists were drawn, and it goes back by name.

- One boot call. `frontendBoot({ header, locale, scroll })` returns `{ bootScripts, bodyScripts }` for the shell's meta, in place of `createScrollStateBootScript`, `createLocaleBootScript` and `createSiteHeaderToneScript` being called and arranged by hand. The header and the scroll state are on by default and a site passes `locale` when it has one.

- A popover closes the way it opens. The closed state collapsed the panel to zero height in the same frame the class changed, so the fade and slide had nothing left to animate; the panel is fixed and already hidden and inert when closed, so the collapse is gone and the exit transition is visible.

**Breaking:** the site header decides its own tone, and the configuration for it is gone. `components.shell.header.tone.follow` and `tone.probe` no longer exist, nor does the React hook that measured the page on every scroll frame, nor `data-tbf-site-header-live`, nor the rule that darkened the bar because a page's first band was dark.

  What replaces all of it is one script. `createSiteHeaderToneScript()` goes in the shell's `bodyScripts`, runs once the document is parsed and before the first paint, finds the band under the bar, and marks the header `data-tbf-dark` when that band carries the marker. It then keeps up with scrolling, resizing, `pageshow` and a soft navigation. Transitions are held for the first two frames, so the header arrives in its colour instead of fading into it.

  The old split was the bug: a CSS guess from the page's first band, corrected by a measurement after hydration. The two disagreed whenever the band under the bar was not the first one, which is every page opened at a scroll position and every page whose hero is not the full height of the header's line, and the correction was visible. One measurement, before the first paint, cannot disagree with itself.

- A popover closes the way it opens. The closed state collapsed the panel to zero height in the same frame the class changed, so the fade and slide had nothing left to animate; the panel is fixed and already hidden and inert when closed, so the collapse is gone and the exit transition is visible.

**Breaking:** the site header no longer takes its tone from the page. `components.shell.header.tone.follow` and `tone.probe` are gone, with the hook that measured the band behind the bar, the `data-tbf-site-header-live` marker and the rule that darkened the bar on a page whose first band is dark. The header has one appearance, from its own tokens, applied by the stylesheet before anything runs.

  Following the page was wrong twice over. It made the header's colour a property of whatever page it happened to sit on, which is a preset per page by another name, and it could only be decided after hydration, so a page whose first band was dark painted a dark bar and corrected itself a moment later. A header that is simply itself has nothing to correct, and nothing to measure on every scroll frame.

- A document can refuse an outline. `outline: false` in the front matter keeps the rail off a page whose sections are not worth navigating, and `parseTextDocument` carries it as `outline` so the decision stays in the document rather than in the application that renders it.

- `TextDocumentBody` renders a parsed document as a page: the outline rail beside it, one section per chapter, and the parts as prose articles or disclosure cards according to the document's own `parts:` declaration. A consuming application passes the document and nothing else, or a `paragraph` renderer when its paragraphs need its own wrapper. The styles come with it, under `components.shell.textDocument` tokens.

- The package owns the documents it renders, from the repository to the page. `textDocumentsSource({ org, repo, slugs, langs })` is a build data source for `@trebired/bundler`: it resolves the branch commit, reads one markdown file per slug and language, parses each through `parseTextDocument`, keeps the last build's copy of anything a request missed, and refuses the whole run when nothing was read. A consuming application declares the repository and stops writing a fetcher.

- `gravatarProfilesSource({ people })` reads the whole public profile for each address: the display name, the bio, the job title, the location, the personal links and the verified accounts, each as `{ label, service, url }` ready to render, plus the profile page itself. The avatar is downloaded at the size asked for, cached beside the data, and returned as a build asset, so it is served from the site's own origin. A profile that cannot be reached falls back to the row and the avatar the last build wrote, and a person with no picture at all leaves `avatar` empty rather than pointing at one that is not there.

- `moneyRatesSource({ base, currencies })` is the third source. It wraps `fetchMoneyRates` and stamps the time it ran.

## 25.2.0

- The page outline is part of the page rather than a rail floating over it. `PageOutlineLayout` takes the same `items` as `PageOutline` plus the page content and puts the list in a column on the left of the text, where it sticks to the top of the viewport as the reader scrolls, so nothing is covered and the list sits where a reader of a long document looks for it. It appears from 1024px, where there is room beside the content, and below that the layout is a single column. Called with no items it renders the content alone, so a page short enough to need no outline needs no branch at the call site.

## 25.1.0

- A text document declares how it is presented. `parts: disclosure` in front matter asks for an accordion and `prose`, the default, for articles, so a consumer renders what the document says it is instead of mapping a slug to a layout in its own code. Sections and parts carry an `id` slugged from the heading, with diacritics folded, and the paragraphs before the first section are the document's `lead`.

- `PageOutline` is a fixed rail of the sections on a page: it marks the one being read, scrolls to a section smoothly, instantly under reduced motion, and moves focus there so the keyboard continues from the right place. It appears where there is room beside the content, from 1280px, and renders nothing below that.

## 25.0.0

**Breaking:** the adaptive colour system is removed. `src/contrast` is gone, and with it `bindContrast`, `applyContrast`, `clearContrastMarks`, `beginContrastSettle`, the `contrast` system key, `data-tbf-on-dark`, `data-tbf-contrast`, `data-tbf-contrast-surface`, `data-tbf-contrast-settle` and the `--tbf-adaptive`, `--tbf-adaptive-muted` and `--tbf-adaptive-border` variables. Nothing measures what is painted behind an element any more. Stylesheets that read an adaptive variable read `--tbf-text`, `--tbf-text-muted` and `--tbf-border` instead, which is what those variables aliased.

The idea was that chrome standing over mixed content should work out its own ink. In practice it made every colour a function of a measurement: one reading for a whole element, so a tall panel over the edge of a band painted half its rows in the wrong colour; a new reading on every scroll frame, so panels flickered; and a reading that could not be predicted from the configuration, so nothing could be verified without a browser. Chrome now declares what it is.

- The site header bar and its mobile menu are opaque. The bar fills with the page colour, or with the ink on a page whose first band is dark, and the menu fills to match, so the navigation is readable at every scroll position without anything measuring what passes under it. `design.glass.tint` takes `light`, `dark` or `none` and stays available for a surface that genuinely lets the page through: `--tbf-glass-bg` is clear, `--tbf-glass-tint-bg` carries the tint, `light` is the page colour and `dark` is the ink, and `clear`, `color` and `opacity` set either fill by hand.

- The header takes its tone from the page's own markup. A page whose first band under the header carries `data-tbf-dark` gives the bar and its mobile menu the dark tone through one rule, `body:has(main > [data-tbf-dark]:first-child)`, so both carry the page's ink and ground from the first paint and no script runs for the header at all. That is `components.shell.header.tone.follow: "hero"`, the default, and the bar holds that tone for the whole page.

  `follow: "band"` makes the bar follow the page under it instead. It reads the boxes of `main`'s own children and the site footer, takes the one crossing the line at `tone.probe` through its height, and marks itself `data-tbf-dark` when that band declares itself dark, so the ink, the border, the mobile menu and a two-face logo all follow one attribute and the crossfade is one `tone.duration` and `tone.easing` for all of them. It is still not a measurement of what is painted: the answer comes from the same attribute the markup already declares, the CSS rule stays the pre-hydration and no-script answer, and a header configured to `hero` installs no listeners at all.

  This replaces reading pixels. The system removed earlier walked `elementsFromPoint` and a `querySelectorAll` per item per sample point on every scroll frame, and the thing it bought with that work was one colour per element, which a mixed backdrop defeats anyway. A declared region gives the same answer for a band that is one tone, which is the case worth serving, and gives it for free.

- An inverse `SiteFooter` and the stage of an inverse `BrandCanvas` declare `data-tbf-dark` on themselves, so everything inside them takes the dark tone from the one marker rather than from a rule per component. The canvas also paints its stage with `--tbf-ink` instead of `--tbf-text`: once the stage declared itself dark, `--tbf-text` was the inverted ink and the stage filled white.

- The header publishes its current ground as `--tbf-shell-header-surface`, and the mobile menu fills from it, so the two cannot disagree in any tone and the dark menu needs no rule of its own.

- `.tbf-logo` accepts an `<img>` face as well as inline SVG, and the brand slot's own image rule no longer overrides a `.tbf-logo` inside it. A site that ships a drawn mark as two files, one for light grounds and one for dark, can now hand them to the header as images instead of inlining them into every page.

- Eight header tokens and one prose token were unreachable from config. The stylesheets read `--tbf-shell-header-brand-button-*`, `--tbf-shell-header-link-active-text-decoration*` and `--tbf-surf-prose-root-line-height`, while the config flattener shortens `button` to `btn`, `text-decoration` to `decoration` and `line-height` to `line-h`, so those keys emitted a variable nothing read and failed in silence. The stylesheets now read the names config emits. `paddingInline` is gone from the README's token list instead: the bar's inline padding is one of the sizes the package fixes on purpose, so every Trebired site puts its brand at the same distance from the edge, and the README listed a key the stylesheet never read.

- `SiteFooter` takes an optional `site` band: this site's own mark, tagline, social links and a row of its own links, above the owner's part and separated from it by a rule. A product site's footer was a row of five columns of which only the first belonged to the product, with the organization's links in columns headed by category rather than by owner, so nothing said where one ended and the other began. Two marks and one rule do that now, inside one footer on one ground, and the same label can appear in both parts without being ambiguous.

- The desktop navigation collapses into the menu when it does not fit, instead of at 768px. The breakpoint assumed every site had a short bar: a header with seven links and two chrome buttons needed about 970px, so between 768px and that the links ran straight into the language and accessibility controls. The header now measures its own nav against the space it has, keeps a width in hand once it has had to collapse, and restores the bar when there is room again. Links in the bar no longer wrap, because a nav link that wraps hides the overflow instead of reporting it.

- A soft navigation arrives without animating. `<html>` carries `data-tbf-page-swap` while the page is replaced, holding every transition and animation at 1ms for that frame, so a header, a band or a mark that belongs to a different page simply appears in its own colours. Transitions are a comment on a change the reader watched happen; nobody watched this one.

- `Disclosure` takes a `panelId`, so the trigger can point `aria-controls` at the panel it opens. Without it the low-level component could only be wired correctly by hand, and an accordion built from it claimed a relationship the markup did not carry.

- `ProseText` turns a marked span in a plain string into a `TextLink`, for copy that is stored as strings and still has to point at another page. A markdown file marks the span with a comment pair, `<!--tbf:link /philosophy-->`, which a markdown renderer shows nothing of, so a document that is also read on a repository page stays plain there; a relative markdown link would have rendered as a visible link to a path that does not exist on that host. Source that nothing else renders uses `[label](/path)` and means the same. `tab` and `reload` are the only flags, and anything malformed renders as plain prose rather than as a marker.

- `parseTextDocument` reads a text repository document, front matter plus sections plus parts, from the `config` entry beside `fetchMoneyRates`. Every consumer of a Trebired text repository was writing that parser again in its own build script.

- A region declares its tone instead of being measured for it. `data-tbf-dark`, or `data-tbf-tone="dark"` and `="light"`, applies the tone mixins, so a dark band, an inverse footer or an inverted hairline cell says so in its markup. `--tbf-ink` and the `--tbf-base-*` snapshot replace the `--tbf-contrast-ink` and `--tbf-contrast-base-*` names.

This is the accessibility release. The package held a claim it could not support: no focus ring system, no skip link, a type scale emitted in px so the reader's own font size did nothing, no `aria-describedby`, `aria-invalid` or `aria-required` anywhere, a 28px control floor, a live region that was exported and never rendered, no `forced-colors` support, and reduced motion honoured in twelve places and ignored in roughly twice as many. All of that is addressed here, and a visitor can now set three of these things for themselves.

**Breaking:** scales are emitted in rem. `design.scales` still takes numbers, and at a 16px root every computed pixel is identical, so the change is invisible until a reader scales their text or a site hardcoded a px value against a token. Spacing, padding and text size convert; radius, height and width stay in px, because they describe a shape rather than a measure of text.

**Breaking:** the touch target floor is 44px. `--tbf-target-min` defaults to `2.75rem` and applies to buttons, choice rows, dropdown values, tabs and options, so controls that were 24 to 34px tall grow. A dense surface opts down to 24px, still the AA floor, by carrying `data-tbf-dense`.

**Breaking:** a heading at page depth is `h2`, not `h3`. `headingLevelForDepth` mapped depth 0 to `h3` and a card's own title to `h3` as well, so a page with an `h1` and a card skipped `h2`, and a `TitleDescription` with a card child went `h2` then `h4`. The mapping is now depth + 1 clamped to 2, and no level is skipped at any nesting.

- `a11y` config block: `defaults`, `textSizes` and `cookie`. `configureFrontendA11y` turns it into the runtime config the boot script and the panel both read, and `createLocaleBootScript(routing, { a11y, ... })` writes it onto `<html>` before first paint, so there is no flash and no hydration mismatch.
- `<AccessibilityMenu />` is a popover, the same shape as `LocaleSwitcher`: animation and text size are radio groups, high contrast is a checkbox, the panel is a `role="group"` and every change is announced.
- Reduce motion sets the transition and animation duration tokens to zero and backs that with a blanket `1ms` rule, which the contrast runtime needs because a zero duration fires neither `transitionend` nor `animationend`. `motionReduced()` is the predicate; the theme, wizard, carousel and motif binders call it rather than re-deriving the media query, so an explicit "animation is fine" beats an operating system that asks for less.
- A decorative motif stops without disappearing. `motifCalm` reads the resolved attribute the head boot script has already written, so the painter draws its first frame and the loop never starts. The artwork stays on screen, standing still, and the loop is measurably stopped: zero `requestAnimationFrame` callbacks in a two second window.
- High contrast is an override layer over the nine tone variables rather than a theme mode, so it composes with `data-tbf-on-dark` instead of fighting it. It reads `--tbf-high-contrast-ink` and `--tbf-high-contrast-paper`, which default to literals, because resolving them through `--tbf-contrast-ink` made `--tbf-text` and `--tbf-contrast-ink` depend on each other and CSS voided both, leaving a dark footer painting black on black.
- One baseline `:focus-visible` ring from `--tbf-focus-ring-width`, `-offset`, `-color` and `-style`, and a `forced-colors` layer that hands buttons, fields, invalid fields, errors and selected options back to the system palette and switches the ring to `Highlight`.
- Fields are wired for a screen reader: `htmlFor` against a generated id, `aria-describedby` naming both the help text and the error slot, `aria-required`, `aria-invalid` kept current by the status runtime, and the error rendered as real text in a `role="alert"` beside the field rather than only as a tooltip on a coloured icon.
- The advanced dropdown is operable from a keyboard and describes itself: `role="combobox"` on the value with `aria-expanded`, `aria-controls` and `aria-haspopup`, `role="listbox"` on the list, `aria-activedescendant` tracking, arrow keys, Home, End, Enter, Space, Escape and Tab. It had Escape and nothing else, and its options carried `role="option"` with no container role.
- The file tree follows the tree pattern: the role sits on the focusable element instead of a wrapper, the tree is one tab stop, and arrow keys, Home and End move between rows while left and right collapse, expand and step to the parent.
- The image cropper has a keyboard and a numeric path: arrow keys move the selection, Shift moves it ten pixels at a time, plus and minus zoom, and four labelled number fields take exact pixels. It was drag-only.
- `contrastRatio` and `meetsContrast` compute real WCAG ratios with sRGB linearisation and alpha composited over the backdrop. The existing `lightness` is a gamma-naive luma that reports black on white as something other than 21:1; it stays, because picking a tone is not the same job as measuring a ratio.
- `announce(message)` writes into one polite live region, created on first use.
- `SiteHeader` renders a skip link as its first child, and `ensureSkipTarget` gives `<main>` the id it points at and a `tabindex` of `-1`.
- A popover sizes itself in one unit. Its `min-width` was a rem token and its `max-width` px, so at 200% text the minimum overtook the maximum and a panel grew wider than a phone; both are now clamped by the viewport.
- `languageDirection` and `RTL_LANGUAGES` are exported, the locale boot script sets `dir` on `<html>` beside `lang`, and `<LangFragment lang>` marks a fragment in another language. The locale switcher marks each option with its own `lang`, which exposed that an unknown code collapsed to the current locale: a Polish option was labelled `lang="en"`, carried `value="en"` and was announced as checked alongside the real current language. Options now keep their own tag.
- `data-tbf-popover-autofocus` moves focus into a panel on every open path, not only the Enter and Space path.
- A choice row takes `currentColor` instead of `--text-color`, so a radio or a checkbox inside a dark region is readable. Its label was the one part of a panel that did not follow the measured tone, which left the settings rows invisible over a dark band while the section titles above them were not.
**Breaking:** a tone change crosses its ink instead of dipping its opacity. `SWAP_ATTR`, `data-tbf-contrast-swap` and the `contrast-swap` keyframes are gone. A contrast item that changed tone used to animate opacity from 0.2 back to 1, so text crossing a band dropped to a fifth of its opacity for a quarter of a second, every time; with a panel of eleven items crossing one after another it read as a strobe. The header had its own copy of that rule, scoped so the bar animated as one piece while everything else animated per item, which is why the two never looked alike.

- `chrome` is a button variant: a compact outlined control for header chrome. The language switcher, the accessibility trigger and every choice row in a radio or checkbox group render as `variant: "chrome"`, so their border, fill, hover, radius, height, padding and type size come from `design.components.primitives.button.variants.chrome` rather than three stylesheets agreeing by hand, and the shared mixin that used to hold this look is deleted. It is deliberately shorter than a content button, 2rem against the configured root height, and it declares itself a dense control so the 44px pointer floor does not inflate it; 2rem still clears the 24px that WCAG 2.5.8 asks for at AA. An icon-only chrome button is square at that height. A choice row keeps its own height and type size, because a row carrying a description is not a header control.

- An icon-only button is square at the button's own height. `slots.icon.size` defaulted to `1.75rem` regardless of how tall buttons were configured to be, so a site that set a 2.75rem button got a 1.75rem icon button beside it. It now defaults to `--tbf-ui-btn-root-height`, and its radius follows the button's rather than falling back to a tighter one.

- A variant's colour is written as a static value in config. A custom property declared at `:root` resolves there and inherits already resolved, so a `var()` written into config froze the root's ink and painted dark text on a dark header. The reference belongs in the rule's fallback, where it resolves per element; config carries only what is genuinely static.

- The header trigger look is one definition. `styles/utils/chrome-trigger` holds the base, square and hover mixins that the locale trigger and the accessibility trigger both include, so the two cannot drift. It reads `--tbf-shell-chrome-trigger-*` and falls back to the existing `--tbf-shell-language-trigger-*`, so a site that already themed the language trigger themes both and nothing moves.

## 24.0.0

- The minimal scrollbar is grey instead of black. `tbf-scroll-min` painted its thumb solid `#000` and its track solid `#fff`, which is a bar heavy enough to read as part of the layout and a track that is wrong on anything but a white surface. The thumb now defaults to the current colour at 26% and the track to nothing, so it takes the tone of whatever it sits on and stays quiet. `--scroll-thumb` and `--scroll-track` still override it.

- A live island binds the runtime on every commit, not only on its first mount. A soft redirect inserts the new page, and `prepareTabsContext` deliberately refuses to touch anything inside an island still marked unhydrated, leaving the enhancement to the island itself. The island then re-rendered through the React root it already had, so the mount effect never ran again and nothing bound: tabs on a page reached by a soft redirect had no `role`, no owner and no click handler. The binder now marks the island hydrated before it rebinds, and later commits schedule a rebind of that island's subtree on the next frame, coalesced so a chatty island does not rebind twice for one paint.

- Money is written once and read in the locale's own currency. `design` has nothing to do with it: a new `money` block takes a `base` (CZK unless a site says otherwise), a `locales` map from language to currency, the `rates` against that base, and optional `steps` for how coarsely a converted amount is rounded. `formatMoney(amount, lang)` returns the amount in that language's currency through `Intl.NumberFormat`, `convertMoney` gives the number alone, and `moneyCurrencyFor` the code. A ceiling rounds down and a floor rounds up, so a converted price never crosses the claim it stands for, and a currency with no rate falls back to the base rather than inventing one. The config reaches the client on `data-tbf-money-config`, written by the locale boot script, so a price renders the same before and after hydration.
- `fetchMoneyRates` reads the European Central Bank's daily reference rates, for a build that wants the conversion current without shipping a rate table by hand. It is in the `config` entry, because it belongs to the build and not to the page.

**Breaking:** the glass has one fill again. `design.glass.barColor` and `design.glass.barOpacity` are removed and `--tbf-glass-bar-bg` is no longer emitted. A bar and a pane are the same material, and the split let a header and a dropdown drift apart under the same background. Everything that frosts now reads `--tbf-glass-bg` and `--tbf-glass-filter`, and the fill defaults to `transparent`, so the glass tints nothing and has no light or dark form of its own.

**Breaking:** `clearContrast` is gone. Removing the measured state left a window in which nothing on the page knew its own tone, which was itself a flash of the wrong colour. The marks now stay until they are replaced.

- The contrast state is reached in the first style pass, not by a script. `body:has([data-tbf-dark="chrome"])` paints the header against a dark landing before any measurement runs, and every rule that guesses yields to `[data-tbf-on-dark]` the moment the runtime measures, so there is no window where the two disagree and no attribute has to be removed to hand over. A page load, a soft redirect and a reload after one all paint the correct colour in the first frame.
- A hairline cell declares the tone it paints. It fills with `--tbf-page` and took its text from `--tbf-text`, which a dark region rewrites to white, so a panel standing inside a dark band rendered white text on its own white card. A cell now resets the palette to the base tokens for its contents, and the inverted and hover cells set the dark palette and fill with `--tbf-contrast-ink` instead of `--tbf-text`, which a dark region bleaches.
- The inverse band fills with `--tbf-contrast-ink` for the same reason.
- `on-dark` and `on-light` moved to `contrast/styles/tone`, so a component can declare its own tone without pulling in the contrast stylesheet.
- A navigation settles without animating. The ink no longer tweens between pages, because a page switch is a switch, and `data-tbf-contrast-settle` holds transitions off while the new page is measured.
- A motif repaints on resize instead of scheduling one, since setting `canvas.width` clears it and a scheduled redraw is dropped while the loop is running. Detached motif canvases are now pruned, so soft redirects no longer leak observers.

## 23.3.0

- The glass has two fills, because a bar and a pane are not the same thing. A header lies over the page and should let it through: it takes `--tbf-glass-bar-bg`, which is clear, so all it adds is the blur. A popover, a dropdown or an open menu stands on the page as its own surface and has to be read against, so it keeps `--tbf-glass-bg` and its tint. Both still come from the one `design.glass` block, and a component picks the one that suits it, the same way it picks its own border.

## 23.2.0

- The glass is glass again. Its tint drops from 72% to 35%, which was raised too far while chasing text that had become unreadable under a pane with no fill at all. A pane now reads as something you see through rather than as a panel with a colour, and the page behind it is still damped enough for its contents to sit on. `opacity` sets it, as before.

## 23.1.1

- The glass is declared on every element rather than at the root. A custom property resolves the `var()` inside it where it is declared, so `--tbf-glass-bg` borrowing `--tbf-surface` from the root took the page's surface once and kept it: a pane standing on dark content still painted the light page's white. It now re-resolves on each element, the same way the adaptive colour does, so a pane over dark content is dark and a pane over light content is light.

## 23.1.0

- The glass takes the colour of the surface it is standing on. `color: "transparent"` no longer means a pane with no fill at all; it means the pane has no fixed colour of its own and borrows `--tbf-surface`, which the dark state already flips. A pane with no fill is only a blur, and a blur does not stop what is behind it from showing through: a popover opened over a page that runs from dark to light had rows that disappeared wherever the lighter part came through, which read as each link being coloured differently when every one of them was the same colour.
- `opacity` now defaults to 72%, enough body for text to sit on, and still sets how much of the colour is used. A fixed colour can still be given as a hex, and is tinted by the same value.

## 23.0.0

**Breaking:** the glass surface no longer has a border. `design.glass.border` is removed and `--tbf-glass-border` is no longer emitted.

A colour does not own an edge. The glass is a fill and a blur, and nothing else; whether a header, a popover or a dropdown draws a rule around itself is that component's own decision, set by that component's own token, as it was before. Putting a border on the surface meant one value reached across four components and overrode each of their own, which is the kind of knot this surface existed to undo.

- `--tbf-glass-bg` and `--tbf-glass-filter` are what a site asks for and all it gets.
- The header, the popover and the dropdown read their own `root-border`, `panel-border` and menu border again.

## 22.1.0

- The glass surface carries no border by default. A rule drawn around a pane whose whole point is that you see through it reads as a seam rather than an edge, and the header's bottom rule cut the page in two under a surface that was meant to sit on it. `design.glass.border` still takes a percentage, which draws the old rule mixed from the adaptive border colour, so a site that wants the edge can ask for it.

## 22.0.3

- The header's blur moves to a full-bleed pseudo-element behind it. An element that carries `backdrop-filter` becomes a backdrop root for everything inside it, so with the filter on the header itself the open mobile menu could not blur the page at all: it sat inside the header and had nothing left to filter. The menu showed the page through it, unblurred and unreadable. The bar's blur now rides a pseudo-element the menu is not a descendant of, and the menu filters the page as it should.

## 22.0.2

- A control's hover and open states read the adaptive colour rather than `currentColor`. `currentColor` is the colour the element inherited, which comes from whatever ancestor last set one, so the locale trigger's label and border turned the header's colour the moment its popover opened, even though the trigger itself had already been read against the lighter content it was sitting on. The same fallback is corrected on the footer's link hover and on a popover group's heading.

## 22.0.1

- Every part of the header reads the adaptive colour on itself rather than inheriting one from the header. The locale trigger, the menu toggle, the brand and the menu panel fell back to `inherit` or to `currentColor`, which meant they took the colour of the header root. A site that declares the root's state once for a whole page then painted them for that state wherever they actually sat, so the trigger's label and border vanished against light content further down the page.
- The brand and the menu are read against what is behind them, like the links and the buttons beside them already were.

## 22.0.0

Two surfaces, both shipped here, neither built by the consuming app.

- **An adaptive colour.** `--tbf-adaptive`, `--tbf-adaptive-muted` and `--tbf-adaptive-border` already flipped against whatever sits behind an element, but they were not the only ink: the dark state also rewrote nine shell-specific tokens by hand, which is how the header came to be coloured by a different path from the popover. Those nine are gone. The header's links, toggle, brand button, menu footer, the locale trigger and the footer now read the adaptive colour directly, and the state swap is down to the five colours and the four primary-button tokens that genuinely need it.
- **A glass surface.** `design.glass` is a new block, absent by default. Set it and the frontend emits `--tbf-glass-bg`, `--tbf-glass-border` and `--tbf-glass-filter`, which the header bar, the header menu, the popover panel and the dropdown menu read in front of their own background: one switch turns the whole set to glass and there is no way for the header and a popover opened from it to disagree. Leave it out and every surface keeps the look it has today. It takes `color` (`transparent` by default, or any colour, which is then tinted by `opacity`), `blur`, `saturate` and `border`.
- A tooltip stays solid. Its arrow is two stacked triangles that repaint the panel fill, which only works against an opaque panel.

**Breaking:** `SiteHeader` no longer takes `surface`, and `data-tbf-site-header-surface` and the `--tbf-shell-header-surface-*` tokens are gone. A site that used `surface="blurred"` sets `design.glass` instead and drops its own transparent backgrounds. This also removes a latent bug: `surface.borderColor` flattened to `--tbf-shell-header-surface-border`, a bare colour landing in a shorthand slot, so that border never rendered.

- A dropdown reads `--tbf-radius` and `--tbf-shadow` rather than the unnamespaced `--radius-lg` and `--shadow-overlay-lg`, so it stops being the one overlay with a heavier shadow than the rest.

## 21.11.0

- The chrome and the overlays read their colours through the frontend's own namespace. Buttons, popover and dropdown items, the locale switcher and flash messages fell back to `--text-color`, `--border-surface-1`, `--background-surface-2` and their neighbours, which a site sets once at the root. The contrast system rewrites the namespaced tokens on the element, not at the root, so anything reading the bare names stayed at the page's colour whatever it was placed on: the current locale in a popover opened over a dark hero was painted in the light page's ink on a dark panel, and could barely be read.
- Those fallbacks now go through the adaptive colour, the adaptive border and the surface tokens, so an overlay matches the header above it.

## 21.10.0

- A button takes its border and its text colour from the theme. Both were written into the defaults as `currentColor`, which are fixed at the root, so a button's outline was always as strong as its label and no site could soften it. They now fall through to the adaptive border and the adaptive colour, which also means a button suits the surface it sits on rather than the one it was configured for.
- The fallbacks behind those two no longer reach for `--border-width`, `--border-surface-2` and `--text-color`, which are outside the frontend's own namespace and undefined on most sites.

## 21.9.0

- A tooltip takes its look from the site's theme. Its panel shipped a background of `transparent`, a border of `currentColor`, a colour of `currentColor`, a font family of `sans-serif` and a radius of `0` written into the defaults, which are fixed at the root: the stylesheet's own fallbacks to the surface, border, text, sans font and small radius could never apply, so a site with a full theme still got a see-through, square, hard-edged box in a generic font. Those five are gone and only the tooltip's own sizing stays.
- A tooltip without a configured shadow gets a soft one rather than `0 0 0 1px #000`, which drew a hard ring instead of a shadow.

## 21.8.0

- A hairline panel is outlined by default. Its border was `0` and the colour showing through its gaps was `currentColor` at 10%, which on a surface close to the text colour left almost nothing to see: the rules between cells were faint and the panel had no edge at all, so the rounded corners never read. Both now come from the adaptive border colour, so the panel is a rounded outlined grid wherever it sits, and `--tbf-surf-hairline-root-border` and `--tbf-surf-hairline-root-bg` still override either.

## 21.7.0

- A popover or a dropdown menu now takes its colour from whatever it opens over. It was read as a surface, which means it was judged by its own fill: an opaque white panel always answered "light", so it stayed white over a dark hero while the header above it had already turned. It is read as an item instead, by what sits behind it.
- The dark state carries the surface colours with it. `--tbf-surface` and `--tbf-surface-muted` were left at their root values, so a panel that had turned its text light kept painting a light background underneath it. Both now flip with the state and are restored by the light one, and `--tbf-contrast-dark-surface` and `--tbf-contrast-dark-surface-muted` set what the dark pair should be.

## 21.6.0

- A `BrandCanvas` takes an `action`, drawn beside its spec in the caption row, so a brand page can offer the mark it is showing for download without writing its own layout for the control.
- A `Button` that carries an `href` accepts `download`, which it already forwarded to the link it renders but did not admit in its types. A button that points at a file can now say that the file should be saved rather than opened.

## 21.5.0

- Two shapes a page can be built from, for sections that should not all look alike. `PinnedSplit` holds one column still while the other scrolls past it, which suits a heading that belongs to a long list. `TrackList` and `TrackItem` draw an ordered list along a continuous rule with each step marked on the line, so a process reads as a sequence rather than as another grid of boxes.
- Both take their colours from the adaptive colour, so they suit the surface they are placed on.

## 21.4.0

- Popovers and dropdown menus take the adaptive colour for their text, their muted text and their rules, so they suit wherever they open rather than wherever they were configured. The dropdown was reaching past the frontend for a site's own `--text-color-muted` and `--border-surface-1`, which are fixed at the root, so a menu opening over a dark surface kept the colours chosen for a light page.

## 21.3.0

- A popover takes the colours of wherever it opens. Its panel came with a background of `transparent`, a border of `currentColor` and a colour of `currentColor` written into the defaults, which are fixed at the root: a panel could not read its surroundings, and a site that did not override all three got a see-through menu. The defaults are gone, so the panel falls back to the surface colour, the text colour and the border colour as read where the panel actually is.

## 21.2.0

- A part is read across its whole area and takes the opposite of whatever covers most of it. One point in the middle decided before, so a wordmark lying mostly over a pale backdrop could be coloured for the one dark thing that happened to sit behind its centre, and came out light on light. Nine points across the box are read and the majority wins.

## 21.1.1

- A part that arrives by animating into place is read once it has settled. A menu opens by growing its height, so at the moment the pass ran its links had no height and were left alone, and nothing afterwards asked again: the links in an open menu kept whatever colour they inherited instead of each being read where it landed.

## 21.1.0

- A colour that reads against whatever is behind it, for anything to use: `--tbf-adaptive`, with `--tbf-adaptive-muted` and `--tbf-adaptive-border` beside it. It is declared on every element, so it resolves against the surface that element is actually on, whether that surface was themed by the page or worked out by the measurement. An outlined or ghost button now falls back to it, which is what was wrong with a bordered button on a dark hero: its outline came out light and its label stayed the dark colour chosen for the rest of the page, so the words all but disappeared.
- Each part of the header is read where it is, rather than the menu taking one colour throughout. A menu that covers both dark and light content now colours its links by what each of them covers, which is what the bar has always done.
- A change of colour eases instead of snapping, over `--tbf-contrast-duration` (260ms). A page change is still instant, because there the background changes with it and anything slower is a fade from the old page's colours.

## 21.0.1

- The brand button really has no padding now. It is a button, and the padding every button gets is written later in the stylesheet, so at equal weight it won and the logo still started 19px further in than the edge of the bar. The brand's own box now outranks it, as its colour already does.

## 21.0.0

Breaking for configuration: `shell.header.px` and `shell.header.brand.button.padding` are gone.

- The brand sits the same distance from the edge of the screen on every site: 1.5rem on a phone, 1rem once there is room for the full bar. The distance was a per-site setting and the brand button added its own padding on top, so the same logo started at 16px on one site and 38px on another. The header's structure is tbf's to decide, like its height and the size of its menu button.
- A site that set either of those values is no longer honoured; remove them. Nothing else about the brand changes.

## 20.13.0

- The brand button keeps its own colour instead of the one every button gets. Both rules carried the same weight and the general one is written later, so it won, and the brand took the colour flowing down from the header: on a light page the little arrow beside the logo came out almost white and read as having disappeared. Its colour now outranks the general rule, as its background already did.

## 20.12.0

- The brand button takes the colour of the surface it is on rather than the colour it inherits. It was built from the text colour flowing down from the header, so a brand that had been worked out to sit on light content still printed itself in the header's dark-content colour: on a light page the little arrow beside the logo came out almost white and read as having disappeared. It now follows its own state, like the links and the toggle beside it.

## 20.11.0

- Chrome is the right colour in the first painted frame after a reload, with no correction afterwards. The server knows which page it is rendering but not where the reader has scrolled to, so on a reload part-way down a page the header was painted from the page's own state and then corrected once the browser had measured what was actually behind it, a tenth of a second later. No script can win that race, because the browser paints before the document has finished parsing. `createContrastBootScript()` remembers the state when the page goes away and puts it back as CSS in the head, which applies to elements as they are parsed. A site adds it beside the scroll boot script.
- The runtime drops the remembered state in the same frame as its first real reading, so nothing is held after it is known.

## 20.10.0

- Chrome no longer fades from the old page's colours to the new one's. Moving between a page with a light header and one with a dark header, the background changed at once while the logo and the links spent a fifth of a second travelling to their new colour, so the logo sat dark on dark and then corrected itself. The document is marked while the page is swapped and while the state changes, and chrome does not animate its colours across that moment. The hover fade is untouched.

## 20.9.0

- Only what lies behind a part is its backdrop. Everything at that position was being considered, including whatever was painted in front, and while a page is coming up the browser can answer with the document root ahead of the element itself. The page root is light on most sites, so chrome over a dark hero turned dark for a third of a second and then corrected itself, which is the flash on the logo.

## 20.8.0

- A footer that paints itself dark no longer flickers between black and white. Its background was the same colour the state hands to its contents, so taking the state changed what the next reading saw, and it alternated every frame. A panel is now judged by the background it has without the state, and an inverted footer paints itself with the page's ink, which nothing rewrites.
- A part no longer takes the wrong colour for a moment while the page is still coming up. Mid-load there are instants when an element is not hit at its own position and the document root is all that answers; that was read as light content, so chrome over a dark hero went dark and then corrected itself a fraction of a second later. A position where the element itself is not hit is no longer a reading.
- The observer ignores the state it sets itself, so marking an element cannot schedule another pass.

## 20.7.0

- An element that is not shown is no longer given a state. A header link hidden on a phone has no box and nothing behind it to read, yet it was being recorded as sitting on light content, and the menu copied that: the menu read dark while the logo and the toggle beside it read light, on the same dark hero.
- A mirror follows the first of its sources that is actually on screen. The links in the menu follow the bar on a wide screen and the toggle on a phone, so the menu matches the header it belongs to at every width.

## 20.6.0

- A part that goes back to the page's colours no longer takes the surrounding chrome's instead. Components whose colour is simply inherited, the language trigger and the menu toggle among them, had nothing to fall back to when a site had never set a colour for them, so they kept reading the dark header they sit in and stayed light on light. Each one now falls back to the page's own text.
- A colour a site did set is still restored exactly as it set it. The fallback only applies where there was nothing to restore.

## 20.5.0

- A panel that paints its own background is read by that background rather than by whatever happens to be behind it. A solid dark footer was being judged against the page beneath it, came out light, and printed dark text on itself. Popovers and dropdown menus are read the same way, and a site marks its own panels with `data-tbf-contrast-surface`.
- A dark background written as `rgb(0, 0, 0)` is no longer mistaken for a transparent one. The third number was being read as the opacity, so any backdrop with a low blue channel was skipped and the chrome above it stayed in the page's own colours.

## 20.4.0

- Chrome that passes from dark content onto light goes back to the site's own colours. Only the dark state was written, so once a header had been marked dark everything under it stayed light-on-light when the page scrolled on, including the parts the measurement had already corrected. Each piece now carries both states, which is what makes the header readable along its whole width when the content behind it changes partway across.
- The page's own value for every colour the dark state replaces is kept at the root as `--tbf-contrast-base-*`, so restoring is exact rather than a guess, and a colour a site never set stays unset.

## 20.3.0

- A primary button in chrome that floats over dark content inverts with it. Its surface takes the light colour the surrounding text has, and its label the page's own ink, so the call to action stays a solid block that reads either way. Sites were doing this themselves, and getting it wrong once the text colour moved under them.
- `--tbf-contrast-ink` holds the page's own text colour, resolved at the root and so untouched by any surface that recolours itself. Anything that needs the colour a light block should print in can read it.

## 20.2.0

- A header tells the browser what is behind it instead of being measured for it. `onDark` renders `data-tbf-on-dark` on the server, so the header is the right colour in the first frame. Without it the state still arrives from the measurement, one frame after hydration, which is what made a logo paint in one colour and then correct itself.
- Chrome over dark content now actually changes colour. The state handed down `--tbf-text`, `--tbf-text-muted` and `--tbf-border`, but the header's links, toggle, language trigger and footer links read tokens of their own, which a site pins to a colour chosen for its usual background. Those tokens are now set on the surface itself, where they outrank a site's `:root`, so the colours follow the backdrop rather than the configuration.

## 20.1.0

- Chrome that floats over page content works out what is behind it and takes the opposite colours. The header bar's links, brand and actions, popovers, dropdown menus and the site footer all read their own backdrop and carry `data-tbf-on-dark`, which hands `--tbf-text`, `--tbf-text-muted` and `--tbf-border` to everything inside, so a link or a label reads without knowing where it ended up. `contrast-dark-text`, `contrast-dark-text-muted` and `contrast-dark-border` set what dark means for a site.
- A surface that belongs to another takes its state rather than measuring its own. The menu covers different content than the bar it is part of, so it mirrors the bar instead of sampling what it happens to sit over.
- `data-tbf-contrast` opts any element in and `data-tbf-contrast-mirror="<selector>"` points one at another, so a site adds its own surfaces without writing the measurement.
- This was a site's own script until now. Every site that floats chrome over content needed it and only one had it, badly: it sampled each menu link separately, so a menu read differently from the header it belongs to.

## 20.0.0

Breaking: `tbf-site-header__menu-link` no longer exists.

- The menu renders the header's link. It does not build one of its own, carry its own class, or own a single rule: the same `tbf-site-header__link` appears in the bar and in the menu, with the same colour, size, weight, spacing, padding, radius, hover and active mark, because it is the same link. The menu is part of the header.
- Only `tbf-site-header__menu-links`, the container, remains, and it does nothing but stack them.
- Styling `.tbf-site-header__menu-link` from a site stylesheet now matches nothing. Style `.tbf-site-header__link`, or scope to the menu with `.tbf-site-header__menu-links .tbf-site-header__link` where a stacked list genuinely needs different spacing.

## 19.7.0

Breaking for configuration: `shell.header.menu.link.padding` and `shell.header.menu.link.radius` are gone, finishing what 19.6.0 started.

- A link in the menu is the header link, stacked. It shares every rule: colour, size, weight, letter spacing, transform, padding, radius, hover and the active mark, all from `shell.header.link`. Only `display: block` differs. It had kept its own size and spacing, so the two never quite matched and the mark on the current page read differently in each.
- A link to the site root no longer marks itself on every page under it. Under a locale prefix the root is `/en`, not `/`, and `/en` is a prefix of `/en/znacka`, so Home stayed lit alongside the real page. Rootness is decided on the locale-stripped form, and a root link is marked only on the root itself.

## 19.6.1

- A page whose client tree carries no `RenderCurrentUrlProvider` hydrates against the address rather than against nothing. It was resolving to the site root during hydration, so the header marked the home link while the server had marked the real page, and React reported an attribute mismatch it does not patch up. A provided url still wins, since that is what the server rendered against.

## 19.6.0

Breaking for configuration: `shell.header.menu.link.color` and `shell.header.menu.link.fontWeight` are gone.

- A navigation link has one colour and one weight, set once under `shell.header.link`, and both the header and the menu read them. Giving the menu its own let a site pin it to the same value as the active colour, which is exactly what two sites had done: every link in the menu rendered identically and the current page was impossible to pick out, while the header beside it marked the same link correctly. The active state, hover and letter spacing already came from the shared tokens, so only the base colour and weight were ever out of step.
- `menu-link-padding` and `menu-link-radius` stay, since a stacked menu genuinely needs its own spacing.

## 19.5.0

- An action row's value no longer breaks mid-word by default. It is usually an address or a number, and `overflow-wrap: anywhere` cut `info@machynka.eu` across two lines on a phone. It breaks only where it truly cannot fit now, and its size is capped against the screen before that: a site's chosen size holds on a wide screen and gives way on a narrow one, so the same address fits on one line at phone width.

## 19.4.0

- A hairline grid draws lines only between its cells. Each cell carried a full ring and the grid an outer border, so the outside edges were drawn twice and the grid was boxed in. The lines are the grid's gap showing through now, which cannot reach an outer edge, and they default to 10% of the current colour rather than 18%.
- A link in the menu reads from the header link's own tokens. It had its own colour, weight and size, so a site styling its navigation got two different looks and the active mark did not match between the header and the menu. `menu-link-*` still overrides where a site wants them to differ.
- `tbf-cols-hold` keeps a fixed column grid from collapsing on a narrow screen. A grid of small tiles, a symbol and a word, narrows well and has no reason to stack; without it `tbf-cols-2` becomes one column below 560px and a compact block turns into a list.

## 19.2.1

- The marked section is the one nearest the reading line from above, rather than the last matching entry in the menu. A menu does not have to list sections in the order the page lays them out, and machynka's does not: walking the menu handed the mark to whichever section happened to come last, so standing in one section marked another.

## 19.2.0

- The header follows sections, not only pages. A link to a fragment on the current page, `/cs#ubytovani`, is marked while the reader is in that section, and the link to the page itself yields to it: both describe where the reader is and only the narrower one is worth marking. Scrolling on moves the mark to the next section, and above the first one no fragment owns it, so the page link takes it back. Exactly one link is ever marked.
- The section is read from the document, never written to it. The url only changes when someone clicks, so scrolling does not fill the history with fragments or fight the back button.
- The server marks the page link, since it has no scroll position, and the browser takes over on hydration through `useSyncExternalStore`, which is the one path React resolves without an unpatched attribute mismatch.

## 19.1.0

- A `Frame` that opens a `Card` bleeds to the card's edges. Media at the top of a card belongs against the edge, but the card's padding was insetting it, leaving a band of card background framing the image on all three sides. It now pulls out by the card's own padding and rounds only its top corners to match. A frame anywhere else in the card is untouched.

## 19.0.0

Breaking: `SiteHeader` no longer takes `menuIcon` or `closeIcon`.

- The burger is the toggle, and it is the package's. Swapping it for an icon also threw away the open and close animation, which is why one site animated and another did not, and there is no reason to want that. Remove both props; nothing replaces them.
- The active link matches across a locale prefix. The url and the href do not have to agree about it: a site may render `/cs/znacka` while the address carries no prefix, and on the server the locale routing registry may not be configured at all, which leaves the prefix in place. Both forms are compared, so the link matches either way.

## 18.9.0

- The header marks its own active link. `SiteHeader` resolves which link matches the page from the rendered url, so a site passes a plain list and writes no matching logic: it sets `aria-current="page"` and adds `tbf-site-header__link--active`. Passing `active` on a link still wins, a child route marks its section, and a locale prefix in the path does not stop the match. Links to a fragment are left alone, since they all share the page's path and matching would light every one of them at once.
- The active link has its own tokens rather than borrowing the hover ones: `shell.header.link.active` takes `color`, `bg`, `fontWeight`, `textDecoration`, `textDecorationColor` and `textUnderlineOffset`, each falling back to the hover value, so nothing moves for a site that configures none of them. A site styles the active link through the config and nowhere else.

## 18.8.0

- The scrollbar gutter is reserved on every page, including ones short enough not to scroll. `scrollbar-gutter: stable` had been declared on `html` since long before this, but it never took effect: it applies to scroll containers, and `html` was not one. Measured on an error page the reserved width was 0 while a scrolling page reserved 15, so the page edge shifted between routes and the hairline sat in a different place on each. `overflow-y: scroll` makes the root a scroll container, so the gutter is now 15 on both.
- The hairline therefore sits at the inner edge of that gutter on every page, at a consistent distance from the window edge rather than against the scrollbar on one route and the window on another.

## 18.7.0

- The page edge hairline is strong enough to see. Measured against a render with the line switched off, 18.5.0 moved its column by 62 and 18.6.0 by 87, neither of which reads as a line at one pixel. It is 50% now: 125 over a light page, 128 over a dark one.
- The colours are the package's own and there is nothing for a site to set. A translucent black line with a translucent white one beside it composites against whatever is behind, so the pair carries on light, dark and mid backgrounds alike, and no site declares or overrides any part of it.

## 18.6.0

- The page edge hairline no longer depends on `backdrop-filter`. It is a translucent dark line with a translucent light one beside it, so one of the pair carries on any background: measured contrast is 88 over near white, 45 over mid grey and 79 over near black. 18.5.0 used `backdrop-filter: invert(1)`, which vanishes entirely over a mid tone, since inverting a mid grey gives back the same grey, and disappears completely in any browser where the filter does not paint, because the `@supports` rule had cleared the background underneath it.
- It is strong enough to see. 18.4.0 and 18.5.0 both rendered a line whose contrast measured as a real difference but which was not perceptible at one pixel on a light page.

## 18.5.0

- The page edge hairline reads the background it is actually over, rather than one colour for the whole page. It runs the full height of the viewport and crosses whatever sections the page has, so a fixed colour was faint over one band and a bright stripe over the next. `backdrop-filter: invert(1) grayscale(1) opacity(0.25)` inverts what is behind it per pixel: measured against a light section and a dark one on the same page, contrast comes out 60 and 49 rather than 43 and 171. A site with no `backdrop-filter` keeps the mixed colour as a fallback.

## 18.4.0

- The hairline down the right edge of the page is back, and is now the package's own rather than the site's. It is mixed from the page and text colours, so it keeps the same slight contrast on any background instead of inheriting whatever weight a site gave its border colour, which is what made it read as a stray line on one site and stay invisible on another. It is always drawn and there is no token to weaken or remove it.

## 18.3.0

- Dropped the hairline the base stylesheet drew down the right edge of every page. `body::after` painted a fixed, full height 1px line in the border colour on every site, positioned against `--viewport-scrollbar-gap-inline-end`, which nothing ever set to anything but `0px`. It was a scrollbar gutter border for a shell that no longer asks for one, and no config could turn it off. `--viewport-scrollbar-gap-inline-end`, `--viewport-scrollbar-gap-block-end` and `--z-scrollbar-gutter-border` go with it, all three unreferenced.

## 18.2.1

- Republished. 18.2.0 was accepted by the registry but did not appear in the packument; this carries the same code.

## 18.2.0

- The scrollbar and the other native controls follow the device, not the site's theme, and they do it from the first paint. `color-scheme` is declared once on `html` in the base stylesheet as `light dark`, so the browser resolves it from the visitor's preference while the stylesheet is still render blocking. It is detached from the site theme in the same way the favicon is.
- `color-scheme` is no longer emitted per theme mode. Tying it to the modes made a light-only site claim `color-scheme: light` under a dark preference, and then the runtime overrode it anyway.
- The runtime and the theme boot script no longer write an inline `colorScheme` on the document. That write landed a frame after first paint, so a scrollbar rendered light and then flipped, and being inline it beat every stylesheet rule. `applyDeviceScheme` is gone with it.
- `shell.scrollbar.root.scheme` overrides the value where a site really wants to pin it.

## 18.1.0

- The attribution line moved to `@trebired/bundler` 5.14.0 and is gone from here. It only ever reached apps on frontend 18; bundler builds the browser code of every app with a browser surface, so the line now arrives on a bundler bump rather than a frontend major. Nothing to do beyond taking both releases, and an app on new bundler with old frontend prints it twice until this one lands.
- `src/namespace/identity.ts` and the build step that generated it are gone with it. They existed only to keep the attribution's package name and version out of the Node-only `config/package.js`, and nothing else read them.
- `logPackageAttribution` in `@trebired/logger-adapter` now has no caller in this package. It stays published as a generic capability.

## 18.0.4

- The page load bar is `tbf-page-progress`, not `tbf-progress`. It shared the class with the inline progress primitive, whose rule lands later and lays out as a `position: relative` 6px block with a 6px margin. The fixed bar pinned to the top of the viewport was therefore dropped into the end of the document instead: it was never visible on any page, and on a page sized to the viewport its 12px pushed the document past the fold and gave an error page a scrollbar.
- The bar's transition names a fallback, so it still animates where `--tbf-transition-fast` is not defined — without one the whole declaration was dropped.

## 18.0.3

- A saved locale now outranks a locale in the path, the way it already outranked `?lang=`. The boot script read the path first, so on a site whose urls carry a locale for crawlers but whose switcher leaves the url alone, switching on `/en/404` set the choice and the next reload threw it away again — the `/en` in the address won every time. A visitor who has chosen nothing still gets the locale the url names; only the `?setlang=` handoff comes first, being a switch carried across origins rather than a preference.

## 18.0.2

- The tooltip binder no longer strips a `title` off a control while binding. An SSR-rendered control belongs to React until it hydrates, so rewriting it beforehand is a hydration mismatch — React saw `title="…"` in the server HTML and `title={null}` in the client props. A title the custom tooltip takes over is dropped when the tooltip shows, and a labelled control keeps the title it was rendered with.
- The locale trigger declares its tooltip as `data-tbf-tooltip` and `aria-description` rather than `title`, and only in the compact form. The full form shows the language, so a tooltip repeating it is noise.

## 18.0.1

- A surface button variant declares only what it changes. The generated `.tbf-button--{variant}` rules used to write `border-color`, `color` and `background` whether or not the variant named them, so the `currentColor` fallback overruled a root border or colour the site had configured. A variant that names nothing now emits no rule at all.

## 18.0.0

Breaking: a button says what it is for. `inverse`, `transparent`, `classic` and `default` are gone from the button vocabulary and the four variants `primary`, `secondary`, `ghost` and `danger` replace them, on the primitive button and the surface `Button` alike.

- `PrimitiveButtonVariant` is `"danger" | "ghost" | "primary" | "secondary"`. A button with no variant is `secondary`, which is what `default` meant, and `tone` stays a separate axis for the four status colours (`green`, `highlight`, `red`, `yellow`) that a button carries when it also reports a state. Pass `variant="primary"` where you passed `tone="inverse"`.
- The surface `Button` takes `variant` rather than `tone` and emits `.tbf-button--{variant}`. The generated rules read `components.surfaces.button.variants` rather than `.tones`, over `--tbf-surf-btn-variants-*` falling back to `--tbf-ui-btn-variants-*`, so a site styles one named set and both layers agree. Card tones are untouched — a tone still says how loud a surface is.
- The primitive button forwards its variant to the surface layer, so the two classes on one element no longer disagree about what the button is.
- The locale switcher's trigger is its own control, not a button wearing a second class. `.tbf-locale-trigger` owns its height, padding, gap, border and colours through `shell.language.trigger*` tokens, with a compact modifier for the icon-only form headers use. A site restyling its buttons can no longer reshape the language picker by accident.
- `save_icon` takes `display: "icon" | "text"` rather than `variant: "classic" | "icon"`. It chose between an icon and a labelled button, which is not what `variant` means on a button any more.
- `ErrorPage` renders its action as a primary button and the full locale switcher, with the language name beside the flag rather than an icon and a tooltip. An error page is not a header; there is room.

## 17.1.0

- The attribution line reads the package name and version from a generated constant rather than from `config/package.js`. That module reads `package.json` off disk through Node-only helpers, so pulling it into the browser bundle broke the build of every site that took 17.0.0.
- `frontendConfigCheck()` returns failures in the shape `@trebired/startup` expects — `check` and `status_code` rather than `requirement` — so a site can pass it straight to `runStartup({ checks })` without a wrapper.
- `FrontendLanguageConfig` is exported from the config entry, so a site can type its `language` block.

## 17.0.0

Breaking: the package no longer ships error page copy, and a site that renders error pages must declare it in `.trebired/frontend/config.ts`.

- New top-level `language` config section: `locales`, `defaultLocale`, `strategy` and `error`. The `error` block carries a `title` and a `lead` for every status in `ERROR_STATUSES` and one `action` label, per locale. The normalizer refuses a config that leaves any of them out and names every missing locale/status pair, so an incomplete translation fails the build rather than rendering a blank page.
- The `errorTitle*`, `errorLead*` and `errorAction` keys are gone from the package's own message table. It carried English and Czech, which is copy it has no business owning and no way to extend to a third language.
- `ErrorPage` reads its copy from the config and renders its own action link, so a site passes nothing but the status. It also renders the locale switcher when the config declares more than one locale — an error page has no header to put one in, so it sits in the page.
- `configureFrontendLanguage` / `getFrontendLanguage` hold the resolved block. The build seeds it in process before rendering and `createLocaleBootScript` writes the same payload onto the document, so the server and the browser read one value rather than two that can drift between render and hydrate.
- `frontendConfigCheck()` returns a `@trebired/startup` requirement check. It reads the config source rather than a build artifact, so it still fails on a cold run, and requirements run before bootstrap so the build never starts on an incomplete config.
- Every site announces the package once per document in the browser console: `This site uses software by Trebired · @trebired/frontend <version> — questions or problems? https://trebired.com`. It goes through the logger adapter's new `logPackageAttribution`, which dedupes per document and falls back to the console, and deliberately not through `resolveFrontendLogger`, whose quiet flag would drop it.

## 16.2.0

- The status code is the page. `shell.error.status` renders at `clamp(4.5rem, 18vw, 10rem)` in the heading weight and the page's own colour, with the title stepped down beneath it, so an error page reads as the code first and the sentence second.

## 16.1.0

- An error route drops the site chrome. `siteBodyHtml({ content, footer, header, path })` composes a document body and leaves the header and footer out when the path is one of the error routes, so every site that composes its body through it gets the same bare page rather than each deciding for itself. `isErrorRoutePath` answers the same question on its own, and passing `chrome` overrides the guess — a site whose own routing decides a path is missing can say so.
- `ErrorPage` centres on both axes and fills the viewport: `shell.error.root.minHeight` defaults to `100dvh` and the body, its lead and its actions are centred. With the chrome gone there is nothing else on the page to align to.
- Leaving an error page loads the real document. The default `fullReloadSelector` now covers `.tbf-error-page`, because a soft navigation away from one would swap the content into a document that has nowhere to put the header and footer back — they were never rendered.

## 16.0.0

Breaking: the shell header's `platform` type is called `product`. It named a kind of chrome — the one with primary links and user actions — not a particular product, and the rest of the package already calls that surface the product shell (`ProductShellDocument`, `product-shell-sidebar-*`). Pass `type: "product"` where you passed `type: "platform"`; anything unrecognised still falls back to it.

The logs viewer keeps `platform` as a log source. That value arrives on the records themselves, from whatever wrote them, so renaming it here would only stop the filter matching real data.

## 15.1.0

Every `data-*` attribute the package emits is namespaced, finishing what 15.0.0 started on the classes. `data-dropdown-open`, `data-tabs-root`, `data-wizard-step-state` and the other 186 are now `data-tbf-*`, in the stylesheets, the `getAttribute`/`setAttribute` calls, the `querySelector` strings and the JSX alike. An unprefixed `data-*` in your markup is yours again.

- `ns.data-attr()` names an attribute where a stylesheet needs the bare name rather than a selector, as `attr()` does.
- The dropdown's `attrName` parameter takes a `string` instead of a union of two literal attribute names, since the names are now built rather than written.
- The one exception is the sample markup in the code-language definitions, which is illustrative HTML rather than a contract the package reads back.

## 15.0.0

Breaking: every class the package emits is namespaced. `column`, `gap-md`, `card`, `btn`, `popover-item` and the ~450 others are now `tbf-column`, `tbf-gap-md`, `tbf-card`, `tbf-btn`, `tbf-popover-item`. An unprefixed class name in your markup is yours again — the package no longer answers to one, and there is no switch to turn this off.

- The scale utilities the config generates (`gap-*`, `padding-*`, `width-*`, `height-*`, `text-*`, `lh-*`, `radius-*`, `z-index-*`, the margin helpers) are namespaced at the point they are written, so they follow the prefix rather than repeating it.
- The flag helper emits `tbf-flag:CC` instead of `flag:CC`.
- `frontendClassNames(...names)` joins several namespaced names in one call, for the places that used to write a space-separated literal.
- Dropped the `.card.card` bridge that existed to reconcile the old unprefixed `.card` with `.tbf-card`. With one name left it was a self-compound, and its specificity beat the `--muted` and `--inverse` tones it was never meant to outrank.
- CropperJS's and Monaco's own class names stay as they are: the package targets them, it does not emit them.

Not yet namespaced: the package's `data-*` attributes. 189 of them (`data-dropdown-*`, `data-tabs-*`, `data-wizard-*` and the rest) are read back by the dropdown, tabs, wizard, steps, logs, graph and editor runtimes, and renaming them means moving the selector, the `getAttribute` and the `dataset` access together. That is a second pass.

- A dropdown option no longer skips its own rendering. The options carried `content-visibility: auto` with `contain-intrinsic-height: auto var(--height-input)`, so any option whose label wrapped was measured at the placeholder height until it was first painted: a 40-item list reported 1717px of content and settled at 1589px once everything had rendered, and the rows moved under the pointer as it travelled down them.

## 14.15.0

- A hairline panel's rules are drawn by the cells rather than by a gap showing the panel's ground. The old panel filled itself with the line colour and let a 1px gap reveal it, so every track a short last row left empty came out as a solid block of that colour — a six-item list in a four-column panel printed a grey rectangle two columns wide. Each cell now carries its own 1px ring; neighbours land on the same pixel, so the lines are unchanged, and an empty track shows the page. `surfaces.hairline.root.bg` and `surfaces.hairline.root.gap` no longer take part in drawing them, and `surfaces.hairline.cell.line` sets the colour.

## 14.14.1

- `cols-2` drops to a single column at 560px. `cols-3` and `cols-4` already step down to two columns there, so `cols-2` was the only grid that kept its desktop count on a phone — a pair of cards half the width of every other card on the page.

## 14.14.0

- `.text-outline` is drawn with a real text stroke painted under the fill rather than a ring of twelve shadows. The ring approximated a circle, so it thinned and notched wherever a letter turned a corner; `paint-order: stroke fill` keeps the stroke on the outside edge, which is what the shadows were working around.
- The locale trigger sets every one of its own measurements through `.tbf-button.tbf-locale-trigger`. Only its border was compounded before, so a site whose buttons are taller or more padded than the trigger's own tokens got that size instead — the trigger's `height` and `padding` were being read and then overruled.
- A hovered hairline cell rescopes `text-muted` to its hover colour, so a caption inside it turns with the ground instead of staying the resting grey and disappearing into it.

## 14.13.1

- The error page's stylesheet ships with the layout system. It was added as its own file that nothing loaded, since package styles are pulled in per system rather than globbed, so `ErrorPage` rendered unstyled.

## 14.13.0

- Added `ErrorPage`, so a site stops writing its own not-found and error pages. It takes a `status` and carries built-in Czech and English copy for 403, 404, 410, 500 and 503, with a fallback for anything else; `title`, `lead` and `actions` override it where a site wants its own words. Styling comes from `shell.error`, and `ERROR_STATUSES`, `errorRoutePath` and `errorShellFileName` give a build the paths and filenames to emit a shell per status.
- The theme-switching guard pauses animations instead of clearing them. Clearing drops a running animation back to its base transform, so anything mid-motion jumped when the guard went up at boot and jumped back a few hundred milliseconds later when it lifted.
- The header's brand button keeps its own ground on hover, compounded with the button class so a site's button hover fill no longer paints behind the mark.

## 14.12.0

- The grid utility takes `stack-mobile`, which holds a single column on a small screen whatever else the grid is told. Every other modifier reads as "how many across", with no way to say that one particular row reads better stacked; the rule is declared last so it settles the column count rather than competing with `cols-3` or an `auto-*` minimum.

## 14.11.0

- A hairline panel's columns never grow wider than the panel. `surfaces.hairline.root.min` was used as a hard minimum, so a panel asking for a 30rem column on a 358px phone laid out a 480px track: the cell overflowed, and because the page clips horizontal overflow the text inside was cut off rather than wrapped. The minimum is now capped at the panel's own width.
- The `auto-sm`, `auto-md` and `auto-lg` grids cap their minimum the same way, and `auto-sm` asks for 10rem rather than 180px so two of them still fit side by side on a phone.
- `cols-3` and `cols-4` drop to two columns on a small screen rather than one. A row of photographs stacked one per screen is worse than a pair.

## 14.10.0

- Under `prefix-all` the boot script rewrites a bare path to the prefixed one before paint, so a visitor never sits on a URL that names no language. The unprefixed paths stay served for links written before the prefixes existed; they are normalised in place rather than redirected, so no request is spent on the hop.

## 14.9.0

- Locale routing takes a `prefix-all` strategy, which gives every language a prefix rather than leaving the default one on the bare path. `createLocaleShellRoutes` emits `/cs/...` and `/en/...`, and keeps the unprefixed path alongside the default locale's so links written before the switch still resolve.
- The routing config carries its `strategy`, so the runtime knows whether a leading `/cs` is a locale prefix or the first segment of a route. `stripLocalePrefix` strips the default locale's prefix under `prefix-all`, and `localeHref(path, locale)` builds the URL a language belongs at.
- The boot script reads a locale prefix from the URL ahead of the stored preference under both prefix strategies. A visitor who had chosen one language and then opened a link in another was being moved back to their old one before first paint.

## 14.8.1

- A hovered action row rescopes `text-muted` to its hover colour. The row re-coloured itself, its value and its arrow, but anything muted inside it — a `label-caps` caption above the value, say — sets its own colour and so kept the resting grey while the ground turned, leaving dark text on a filled row.

## 14.8.0

- The grid utility takes `stretch`, which lets its items fill the row. `.grid` pins `align-items: start` with nothing to opt out of it, so a row of cards whose labels wrap to different line counts came out ragged, each card only as tall as its own text.

## 14.7.0

- A card eases its hover state. `.tbf-card` carried no `transition` at all, so the border colour an interactive card changes on hover snapped, while the cover image and corner control inside it eased — configurable as `surfaces.card.root.transition`.
- A site footer link takes its hover duration from `transition-fast` rather than a hardcoded `0.3s`, so a site that tunes that token gets footer, header and button hovers on one timing instead of two.

## 14.6.5

- The locale trigger's border colour now reads `shell-language-trigger-border`, not `-border-color`. Every `border-color`-named config key is rewritten to a `-border` CSS variable by the shared token-naming pipeline, the same as `borderColor` on a button tone; the trigger's own rule was the one place still spelling out `-border-color`, so a site's `shell.language.trigger.borderColor` was silently never read and the trigger always drew the built-in fallback instead.

## 14.6.4

- The locale trigger's border now needs the compound selector `.tbf-button.tbf-locale-trigger` to win. `.tbf-locale-trigger` and `.tbf-button` are both plain single-class selectors of equal specificity, so a longhand `border-width` on the trigger still lost to a `border` shorthand on the button whenever the button's rule happened to come later in the bundle — which it does, since language styles are emitted before surface styles. The 14.6.2 fix set the property but never actually reached the page.

## 14.6.3

- The 14.6.2 fix for `TextLink`'s transition only touched the SCSS fallback. The default component-token value for `primitives.textLink.root.transition` was itself `"none"`, and a config default is emitted as a CSS custom property that always wins over a `var(..., fallback)` — so the fallback fix never took effect for any site, including one that sets no link tokens at all. Fixed at the source: the default token value now carries the same transition.

## 14.6.2

- `TextLink` transitions colour and underline colour on hover instead of snapping. Its default `ui.link.root.transition` was `none`, so every text link on every site — a footer address, a phone number, a back link — changed state instantly while the button and header links beside it eased.
- The locale trigger has its own `border-width`, pinned to 1px, instead of inheriting whatever width the site's base button uses. A site with a bold 2px button border (a deliberate CTA choice) got the same weight on this small chip control, which reads as a stray outline rather than a border. Its default border colour also darkened slightly, from a 14% to a 24% mix, since 14% washed out against most page backgrounds.

## 14.6.1

- The page scrollbar is styled with `scrollbar-width` and `scrollbar-color` rather than the WebKit pseudo-elements. Defining `::-webkit-scrollbar` opts a page into drawing its own scrollbar, and the thumb fell back to `transparent`, so every site that did not set `surfaces.scrollbar.root.thumb` lost its scrollbar wherever the browser draws a classic one. `surfaces.scrollbar.root.width` now takes `auto`, `thin` or `none`, and `radius` is gone — the standard properties do not offer one.

## 14.6.0

- A card's header, body and footer take a `padding` of `sm`, `md` or `lg`, sized by `surfaces.card.sizes`. A card's padding was one value for the whole site, so a small note inside a panel carried the same inset as the panel around it, and the spacing utilities could not say otherwise — they are declared before the card's own rule and lose to it.

## 14.5.1

- The brand canvas places its vertical measurement against the stage's left edge. It was positioned with logical inset properties, which resolve against the element's own writing mode — and the label sets `writing-mode: vertical-rl`, so `inset-inline-start` meant the top.

## 14.5.0

- An embed frame has an intrinsic aspect ratio, `media.embedFrame.ratio`, defaulting to 16 / 9. It sized itself only from whatever height the page gave it, so an embed in a plain grid cell rendered a full-width strip of nothing, and `MapEmbed` had no way to say otherwise — it now forwards `aspectRatio` like `EmbedFrame` does.
- Added `BrandCanvas`, the stage a brand page shows a mark on: a `tone`d ground, a clear-space inset drawn as a guide and labelled on both axes, and a caption row for the rule and its measurement. It takes `clearSpace`, `height`, `guides`, `caption` and `spec`.

## 14.4.0

- `ExpandableImage` takes a `ratio`. It is already its own media box — `position: relative`, its own background, an overlaid icon — so wrapping it in a `Frame` to give it a shape put the frame's cover layer inside the button instead of the frame, collapsing the button to nothing and leaving an empty box.
- The grid utility gained `cols-3` and `cols-4`. Both drop to two columns at 900px and to one at 560px, where three across stops being readable; `cols-2` stays two, since two fit a phone.

## 14.3.0

- A toned `Card` colours its border to match its ground. The muted, inverse and accent tones kept the root border colour, so a dark panel on a light page was outlined in the light page's hairline.
- `label-caps` reads `typography.label.caps`, `SiteFooter` takes a `shell.footer.root.border`, and `.text-center` centres text on its own rather than only as `.column.center`.
- `ActionRow` pushes its arrow with the body's `flex` instead of an automatic inline margin.

## 14.2.0

- `Card` takes `tone="muted" | "inverse" | "accent"`, so a panel can sit on its own ground without a stylesheet, and the inverse and accent tones rescope `text-muted` to their surface. It also takes `as` and `href`, because a card that is a link was otherwise a hand-written anchor.
- Added `Frame`, which takes its aspect `ratio` as a prop, and `Tag`, the small uppercase chip, with `inverse` and `accent` tones.
- `FrameAction` is now the corner control itself — a square sized and coloured from `surfaces.frame.action` that takes its hover colours from the interactive `Card` around it.
- `IconTile` gained a `surface` tone, and `.list-plain` strips a list's markers and indent.

## 14.1.0

- Added `PageBand`, the full-bleed page section both sites had rebuilt: it paints a background across the viewport, holds its own vertical inset as plain padding and constrains each child to `surfaces.band.root.max`. It carries `tone="muted" | "inverse"`, and the inverse tone rescopes `text-muted`. This is not the old `Section`: it sets no rhythm between siblings, only the inset a band needs to keep its own contents off its edges.
- Added `IconTile`, the square icon chip. It takes `size` (`sm` / `md` / `lg`), `tone` (`muted` / `inverse` / `accent`) and `glyph="accent"` for an accent-coloured glyph on a neutral ground, all sized and coloured from `surfaces.tile`.
- Added `AccentRule`, the thick leading rule used to mark a statistic or a pull quote, and `ActionRow`, a row that carries a value and a trailing arrow and inverts its ground on hover.
- `Frame` gained `FrameCover`, `FrameScrim`, `FrameCaption` and `FrameAction` to go with its existing badge, so a media card's cover image, gradient, caption plate and corner control come from the package. A cover inside an interactive `Card` scales on hover, by `surfaces.frame.cover.states.hover.scale`.
- The page scrollbar reads `surfaces.scrollbar`, so a site can set its width, thumb, track and gutter without a stylesheet of its own.
- `SiteFooter` holds its gutter with plain padding again, sized by `shell.footer.root.px`, and constrains its children with `width` instead of a grid column. `shell.footer.gutter` is no longer read; use `shell.footer.root.px`.

## 14.0.0

- Removed `Section` and the `container` surface. Both spaced their contents the wrong way: `Section` set the rhythm between sections with `padding-block`, and `container` centred itself with `margin-inline: auto` and held its gutter with `padding-inline`. Space between siblings belongs to the gap of the layout that holds them, and a page's width belongs to a grid gutter, both of which the layout utilities already do.
- `SiteFooter` holds its gutter with grid columns instead of an inline margin and padding, sized by `shell.footer.maxWidth` and `shell.footer.gutter`. Its block padding stays: that is a band's own inset, not spacing between siblings.

## 13.44.0

- Added `siteFooterRootHtml` and `SITE_FOOTER_ROOT_SELECTOR`, the footer's equivalent of the header's SSR root. `SiteFooter` renders the `<footer>` element itself, so a site that server-renders it and then hydrates into that same element nests one `<footer>` inside another and React discards the tree; the root wrapper is `display: contents` and gives the client a container to hydrate into.

## 13.43.0

- Added `SiteFooter`, the counterpart to `SiteHeader`. It takes a `brand`, a `tagline`, `columns` of headed link lists and a `note` row, lays them out as a brand block beside an auto-fitting column grid, and carries `tone="muted" | "inverse"` — the inverse tone rescoping `text-muted` the way `Section` does. The package shipped a header but left every site to rebuild the footer, which is the same shape on all of them: a mark, a line of copy, two to four link columns and a copyright row.

## 13.42.0

- A hairline cell now rescopes `text-muted` to its own surface. The cell already set its own text colour, but muted text inside it still resolved against whatever surface the panel sat on — so a light cell inside an inverted section rendered its muted text in the inverted palette and disappeared.

## 13.41.0

- The locale switcher's `trigger="locale"` face is now a real component with its own tokens (`shell.language.trigger`: gap, height, padding, border colour, radius, font size and weight). It was an unstyled button that every site had to re-dress with its own class to get a compact chip, and the code badge inside it needed a second override to undo the standalone chip styling.
- Added the `popover-group` class and a `stacked` popover item. A popover that groups its entries under collapsible headings, or whose entries carry two lines rather than one, needed hand-written CSS in the consuming app; both are now tokenised through `overlays.popover.group` and `overlays.popover.item.stacked`. The popover panel's `min-width` is a token as well.
- Added `site-header-brand-button` with `shell.header.brand.button` tokens, for a brand slot that opens a menu instead of linking home.

## 13.40.0

- Added `HairlinePanel` and `HairlineCell`: a bordered, rounded panel whose cells are divided by hairlines drawn as 1px grid gaps over the panel's own background, rather than by borders that double up between neighbours. The cells auto-fit to `hairline.root.min`, and a cell takes `align="center"`, `invert` for a permanently reversed cell, and `interactive` for one that reverses on hover. Every site that wanted a row of divided facts, points or plans was rebuilding this, usually with doubled dividers at the seams.
- Added `Section`, a page section with `tone="muted" | "inverse"` and a `flush` variant. The inverse tone also rescopes `text-muted` to the inverted surface, so muted text inside it stays legible instead of resolving against the page palette.
- Added the `container`, `glow`, `frame`, `logo` and `prose` surfaces. `container` is the centred max-width wrapper every page needs; `glow` is the two-blob radial backdrop used behind heroes; `frame` is an aspect-ratio surface with a badge slot; `logo` sizes an inline SVG mark; `prose` sets the measure and rhythm of a body-copy column.
- Added the `ver-baseline`, `sticky`, `min-screen`, `float` and `label-caps` utilities. `alignment` had `ver-center` and `ver-bottom` but no baseline row, which is what a title beside a year or a value beside a unit needs.

## 13.39.0

- Added the padding utilities `padding-xs2` through `padding-lg`, their `padding-block-*`, `padding-top-*` and `padding-bottom-*` forms, plus `width-full`, `radius-md` and `radius-sm`. The package had margin utilities (`mt-*`, `ml-*`) and gap utilities but no padding ones, so every consuming site wrote a class per padded box — and the package's own graph shell, code block, editor surface and file explorer already set `padding-sm`, `padding-xs`, `width-full` and `radius-md` on elements, class names that were defined nowhere and therefore did nothing.

## 13.38.0

- `text-outline` draws its outline with a ring of `text-shadow` offsets instead of `-webkit-text-stroke`. A stroke is applied to every contour of a glyph, including the internal ones a filled glyph hides, so in a display face whose letters are drawn as overlapping shapes — a bowl laid over a stem, a crossbar laid over two diagonals — the seams showed as stray strokes inside the letterform. The ring is painted behind the glyph and only the merged silhouette shows, which is what an outlined letter should look like.
- Because the ring is painted behind the text, the glyph interior is a colour rather than a hole. It defaults to the `page` token, which matches the background in the usual case and follows any surface that redefines that token, and `outline.fill` overrides it. `outline.fallback` is gone: `text-shadow` needs no capability guard, so there is nothing to fall back from.

## 13.37.1

- Fixed `text-outline` rendering nothing when `components.typography.outline.color` is left unset. The stroke colour defaulted to `currentColor`, but the same rule sets `color` to the transparent interior fill, and `currentcolor` resolves against the element's own computed `color` — so the stroke was transparent too and the text disappeared. The default is now the `text` semantic token.

## 13.37.0

- Added the `text-outline` utility: text drawn as an outline, with the glyph interiors letting the background through. Sites were hand-rolling this with `-webkit-text-stroke` plus a `paint-order` guard and their own fallback, which is easy to get wrong \u2014 without `paint-order: stroke fill` the stroke is painted centred on the glyph edge and eats half the letterform.
- It is tokenised through `components.typography.outline`: `width`, `color` (defaults to `currentColor`), `fill` (the interior, transparent by default) and `fallback`, the flat colour used where `-webkit-text-stroke` or `paint-order` is unsupported. The fallback is the base declaration and the stroke is applied inside `@supports`, so a browser without either still gets readable text rather than an invisible one.

## 13.36.0

- The locale switcher's code chip follows the colour it sits in. It was `color: var(--text-color-muted)` with a `--border-surface-1` border, both fixed to the page's own palette, so a switcher placed on an inverted surface such as a dark site header rendered the code in mid grey against a dark background and the chip was close to unreadable. Both are now mixed from `currentColor`, which keeps the muted look relative to the trigger and works on any background.

## 13.35.0

- `Button` renders an anchor when given an `href`, with `softRedirect`, `target` and `rel` (which defaults to `noopener noreferrer` for `_blank`). A link that looks like a button previously had to be a `TextLink` carrying the button classes, which put two components on one element: `TextLink` is a navigation primitive but it also applies link styling, and that styling won the cascade and cancelled the button's own transition. There was no way to get one without the other.
- Nothing about the button's appearance depends on which element it renders. The same classes and tokens apply to both, so a button that navigates and a button that submits look identical.
- Soft redirect never required `TextLink`: the runtime binds `data-tbf-soft-redirect` on any element. `Button` now sets that attribute itself, so SPA navigation and button styling stop being a package deal.

## 13.34.0

- Added `Marquee`, a primitive for a continuously scrolling strip. It takes `items`, repeats them (`repeat`, default 2) so the track can loop seamlessly, draws a `separator` between them (default `\u2726`, settable or `null`), pauses on hover, and honours `prefers-reduced-motion`. Every site that wanted one was building the duplicate-the-items trick and the `translateX(-50%)` keyframe by hand.
- It is tokenised as `components.primitives.marquee`: `root.py`, `root.bg`, `root.color`, `root.border`, `item.gap`, `item.px`, `separator.fontSize`, `separator.opacity` and `track.duration`.
- `Button`'s transition is now the `--tbf-ui-btn-root-transition` token instead of a hard-coded list. A button that also carries another component's class, such as a `TextLink` rendered as a button, could have its transition cancelled by that component with no way to restore it from config.

## 13.33.0

- `Icon` no longer causes a hydration mismatch. It inlines the glyph from the static icon cache, but that cache is populated by `@trebired/frontend/static-icons`, which the bundler only resolves for browser builds. A server render therefore produced an empty `<i>` and the client produced one containing the SVG, and React reported the subtree as unpatchable.
- The element is marked `suppressHydrationWarning`, which is what this case is for: the difference is expected and the existing `ref` already fills the glyph through `renderIconElement` immediately after mount, so the rendered result is correct either way.
- This does not change what the server emits. A page that wants the glyph in its server HTML still has to register the cache on the server; the fix is that not doing so is no longer a hydration error.

## 13.32.0

- The disclosure indicator's push to the end of its trigger is now the `--tbf-ui-disclosure-indicator-offset` token rather than a hard-coded `margin-inline-start: auto`, matching what 13.30.0 did for the header toggle. A site whose own rules forbid margins can set it to `0` and lay the trigger out itself.

## 13.31.0

- Every popover trigger now draws its own disclosure arrow. It was left to each call site, so two triggers in the same header could disagree about whether they looked openable, and a site that forgot one had a control with no affordance at all. The chevron is a `::after` on `data-tbf-popover-trigger`, so it applies to any trigger however it was built, rotates on `aria-expanded`, and is sized by `--tbf-overlay-popover-trigger-indicator-size`.
- Triggers that are a bare icon opt out with `data-tbf-popover-indicator="false"`, exposed as `indicator={false}` on `PopoverOpenButton`. `LocaleSwitcher` sets it for its `"icon"` trigger and leaves the arrow on for `"locale"`.
- The header surface is full-bleed again. 13.29.0 moved it off the root onto the bar to escape the backdrop-root problem, but the bar is the width-constrained container, so the blurred band stopped spanning the viewport. The surface is now a `::before` on the root: it covers the full width, and because it is a sibling of the menu rather than its ancestor, the menu's own `backdrop-filter` still works.

## 13.30.0

- The site header's menu toggle pulls itself toward the container edge with a negative margin for optical alignment. That is now the `--tbf-shell-header-toggle-offset` token instead of a hard-coded value, so a site whose own rules forbid margins can set it to `0` from config rather than writing an override it is not allowed to write.

## 13.29.0

- Fixed the `blurred` header surface: the mobile menu was not blurring anything. The preset put `backdrop-filter` on the header root and again on the menu, but an element with a `backdrop-filter` becomes a backdrop root for its descendants, so the menu's own filter sampled an empty backdrop and did nothing. The page showed through the open menu unblurred and the links were unreadable over busy content.
- The surface now paints the bar and the menu, which are siblings, and the root carries nothing. Both get the tint, the filter and the edge, so they stay one material without one nesting inside the other's backdrop root.
- `transparent` is split the same way, and its bar and menu are explicitly cleared rather than relying on the root.

## 13.28.0

- `SiteHeader` accepts `brandHref={false}`. The brand slot was always wrapped in an `<a href>`, so a header whose brand opens a menu rather than navigating home had to nest a button inside a link: invalid markup, and the click bubbles to the anchor and navigates instead of opening. With `false` the same slot renders as a plain element and the content owns its own interaction.
- The anchor path is unchanged and still the default, including its `aria-label` from `labels.home` and the soft-redirect attribute.

## 13.27.0

- `LocaleSwitcher` gained a `trigger` prop. The default, `"icon"`, is unchanged: a translate glyph in an icon button. `"locale"` renders the current locale's own face instead — its flag and short code — which is what a public site's language control usually looks like, and which previously could only be had by not using the component.
- The option rows already knew how to draw a locale's flag, with the region fallbacks and `country-flag-icons` guard; the trigger now reuses that same helper rather than a second implementation, so a locale that renders as a code in the list renders as a code in the trigger too.
- `icon` and `tooltip` are only applied to the trigger button in `"icon"` mode, since a flag-and-code face is not an icon button and should not be sized or described as one.

## 13.26.0

- `Button` gained an `inverse` tone. The existing tones (`green`, `highlight`, `red`, `yellow`) are all status colours, so a site that wants the ordinary "solid button in the text colour" had no way to ask for it and ended up hand-writing the rule. `tone="inverse"` fills the button with `--tbf-text` and sets its label to `--tbf-page`, so it inverts with the theme instead of hard-coding black on white.
- It is tokenised like every other tone: `--tbf-ui-btn-tone-inverse-bg`, `-color`, `-border`, `-icon` and the matching `-state-hover-*` set.
- `PrimitiveInputTone` no longer aliases `PrimitiveButtonTone`. The two unions had been the same type, so adding a button-only tone would have let `Input` accept a value it has no styles for. Inputs now reference the status tones directly, which is what they always meant.

## 13.25.0

- `SiteHeader` gained a `surface` prop: `"solid"` (the default, unchanged), `"transparent"` or `"blurred"`. It emits `data-tbf-site-header-surface` and the stylesheet applies the chosen surface to the header root **and** its mobile menu in the same rule, so the menu can no longer end up a different material from the bar it hangs off. `"blurred"` is a translucent tint plus `backdrop-filter`, not an opaque fill: a header over a dark hero stays dark, because the page shows through rather than being painted over.
- The tint and the filter are tokens, `--tbf-shell-header-surface-bg`, `--tbf-shell-header-surface-backdrop-filter` and `--tbf-shell-header-surface-border-color`, so a site that wants a dark material sets the tint rather than forking the component. The default tint is 12% of `--tbf-page`, which is low enough that it does not force the header light.
- The page-load progress bar can be inverted. It resolved to one colour forever, which is only ever right on half a site: a bar fixed to the top of the viewport sits over whatever the header sits over, so a black bar disappears on a dark page. `--tbf-runtime-progress-color` (`--progress-color`, defaulting to the focus colour) is now paired with `--tbf-runtime-progress-color-inverse` (`--progress-color-inverse`, defaulting to the page colour), and `data-tbf-progress-inverse="true"` on the progress root selects the second.
- The attribute is driven by `progress.setInverse(on)` / `progress.inverse()`, exported as `setProgressInverse` and `readProgressInverse`, or set once at boot through `bindProgress({ inverse })` and the new `progress` field on the frontend runtime options. The bar transitions its colour, so flipping it mid-navigation does not flash.

## 13.24.0

- Added a locale handoff between sites. `LOCALE_HANDOFF_QUERY`, the `setlang` query parameter, tells a site which locale the visitor is reading in right now. The boot script honours it whatever the url strategy is, writes it to storage and the cookie so it sticks, and removes it from the url so the address stays clean and sharing it cannot force a language on someone else.
- `setlang` is deliberately not `lang`. A `lang` url is a view of a page, so a visitor's own saved choice still outranks it, exactly as before, and that is now covered by a test rather than left implicit. A handoff is a live statement from a sibling site as the visitor follows a link, so it outranks the saved choice and replaces it.
- This is what a group of sites on separate origins needs: browser storage is per origin, and a cookie set on one domain does not reach another, so without a handoff the language was lost on every hop between sites.

## 13.23.0

- `EmbedFrame` splits its failure state into a fixed headline and the reason on its own line beneath it, instead of running both into one sentence.
- The failure reason is now one of four rather than two. Pairing the element's `error` event with a `no-cors` probe of the same URL separates a server that answered but will not be framed (CSP `frame-ancestors`, `X-Frame-Options`, or a 404) from one that could not be reached at all (closed port, bad DNS, TLS failure); `navigator.onLine` splits off the case where the visitor is simply offline; and a deadline with no event at all stays the timeout. The keys are `embedFailedRefused`, `embedFailedUnreachable`, `embedFailedOffline` and `embedFailedTimeout`, under the shared `embedFailed` headline.
- `embedFailedBlocked` is removed. It carried the wording "This content refused to load here", which was both vague about the cause and untrue for an unreachable host.
- The Czech strings for these keys carry their diacritics. The rest of the shared message table is written without them, which is wrong for text this visible on a public page.

## 13.22.0

- `EmbedFrame`'s failure text is no longer something a caller can set. `labels.error` is removed from `EmbedFrameLabels`; a refused or unresponsive embed now shows one of two fixed, translated messages owned by the package itself, distinguishing why it failed: `embedFailedBlocked` when the content raised an error (a CSP `frame-ancestors` or `X-Frame-Options` refusal, or a genuine connection failure) and `embedFailedTimeout` when it never responded within the deadline. The unused `labels.open` field is removed as well; nothing ever read it.
- Added a `lang` prop, resolved the same way `Carousel` resolves its `lang` (an explicit prop, falling back to the ambient locale context), so the fixed failure text renders in the visitor's language instead of always in English.
- `loading` and `fullscreen` stay overridable through `labels`, since those describe the host page's own wording, not the reason an embed failed.
- `MapEmbed` gained the same `lang` prop and passes it straight through.

## 13.21.1

- `EmbedFrame` no longer blanks an embed that has already loaded. The timeout fired regardless of the state it found, so it cleared the source of a working embed once the deadline passed. It is cancelled on load and returns early if the state has settled.

## 13.21.0

- `EmbedFrame` now renders the embed in an `<object type="text/html">` instead of an `<iframe>`, so a refused embed raises an `error` event and the component shows its own failure state. An `<iframe>` gives the embedding page nothing to act on: a document blocked by `frame-ancestors` or `X-Frame-Options` fires `load` exactly like a successful one, and `contentWindow.location`, `contentDocument` and `origin` throw in both cases, so the browser's own "refused to connect" page was the only thing a visitor ever saw.
- The failure state now covers refusal as well as timeout, and its default text says so. `labels.error` still overrides it.
- The status marks are Remix Icon artwork, inlined rather than resolved through the icon runtime so they render on static sites with no icon endpoint. The failure mark is `error-warning-line`.
- `allowFullScreen` is honoured with a hover-revealed control that fullscreens the embed's own wrapper through the frontend fullscreen system, because `<object>` carries no `allowfullscreen` attribute. `labels.fullscreen` sets its label.
- Passing `sandbox` keeps the old `<iframe>` element, since `<object>` cannot carry a sandbox. Failure detection is unavailable in that mode.
- `MapEmbed` no longer sets `referrerPolicy`, which `<object>` does not carry and which only restated the browser default.

## 13.20.0

- Smooth scrolling no longer animates the browser's scroll restoration. With `design.scrollBehavior: "smooth"`, reloading a page that was scrolled made the browser ease its way back to the saved position over a few hundred milliseconds, which looks like the page sliding or fading itself into place. The generated stylesheet now pairs `html { scroll-behavior: smooth }` with `html[data-…-scroll-settling] { scroll-behavior: auto }`, so the restore lands in one frame.
- The settling window now ends on the first user input — `pointerdown`, `keydown`, `wheel` or `touchstart` — instead of on `load`. Scroll restoration frequently lands after `load` fires, so ending the window there left the animation in place on slower pages. Any scroll or anchor click a visitor makes is preceded by one of those events, so smooth scrolling is active by the time it can matter.

## 13.19.0

- The scroll-state boot script now gets the state right on a reload or a back/forward navigation. The browser restores the scroll position after the boot script runs, so the first value was always "not scrolled"; the script now remembers the position in `sessionStorage` on `pagehide` and seeds the state from it when the navigation is a reload or a history traversal, and the real position takes over as soon as the page has loaded.
- Added `data-…-scroll-settling`, set on `<html>` until the page has loaded and the state has settled. Styles that transition on the scroll state can switch the transition off while it is present, so a late correction lands in one frame instead of animating.
- The boot script also re-reads the state on `DOMContentLoaded`, on `pageshow` and in the first animation frame.

## 13.18.0

- Added the scroll-state system, so a header that changes appearance once the page is scrolled no longer has to compute that in React. `createScrollStateBootScript()` returns a boot script that sets `data-…-scrolled` on `<html>` before the first paint and keeps it current from then on, so the correct header is painted immediately even when a reload restores a scrolled position.
- `bindScrollState()` binds the same state from the runtime for apps that do not use a boot script, and does nothing when the boot script already owns it. `bindLayouts` calls it, with the threshold configurable through `scroll` in the layout runtime options.
- `applyScrollState()`, `readScrollState()`, `SCROLL_STATE_ATTRIBUTE` and `SCROLL_STATE_SELECTOR` are exported for stylesheets and code that need the state directly. The threshold defaults to 24 pixels.

## 13.17.0

- The locale boot script no longer keeps the document hidden until `DOMContentLoaded`. It still hides the page when the visitor's stored locale differs from the rendered one, but `LocaleProvider` now clears that pending state as soon as the localized tree has committed, so the hidden window lasts only until the correct text is on screen instead of until every deferred script has run.
- Added `clearLocalePending()` for apps that apply the locale themselves and want to reveal the document at that point.
- Added `hideUntilReady` to `createLocaleBootScript`'s boot options. It defaults to `true`, matching the previous behaviour; setting it to `false` marks the document as pending without ever hiding it, for sites that prefer a brief flash of the rendered locale over a blank page.

## 13.16.0

- Soft-redirect links are no longer marked with a `data-…-soft-redirect-bound` attribute. The binding is tracked in a `WeakSet` instead, so the DOM a browser holds after a soft redirect matches the server-rendered markup exactly.
- This removes a React hydration mismatch: the runtime binds the freshly swapped links before the rehydrate event fires, so any chrome that re-hydrates after a navigation used to find an attribute React had not rendered.
- `SOFT_REDIRECT_BOUND_ATTR` is still exported for compatibility but is no longer written to any element.

## 13.15.0

- Added `EmbedFrame`, the embed system every site should use instead of writing an `<iframe>` by hand. It assigns the `src` only once the host document has finished loading, so a slow or unreachable embed can no longer hold the page's `load` event open and leave the browser tab spinning.
- `EmbedFrame` shows the standard `loader-circle` while the frame is loading, and on timeout it blanks the frame to cancel the pending request and shows a warning mark with an explanatory message. The timeout defaults to 10 seconds and is set with `timeoutMs`.
- `labels.loading` and `labels.error` override the built-in English strings, and `onState` reports `loading`, `ready` or `error` to the host.
- `MapEmbed` now renders through `EmbedFrame`, so existing map embeds get the loading, timeout and failure handling without a code change. It gained optional `labels` and `timeoutMs`.

## 13.14.0

- Select cards now select. `card_select` rendered a selected and an excluded state but nothing switched it, so every page wired its own clicks, and one that looked only for native buttons left the cards dead. The input runtime now owns them: a click or Enter/Space selects a card, arrow keys move the selection and skip disabled cards, and the `selected`/`excluded` classes, `aria-selected`, the card data attributes and the roving `tabindex` follow. A change fires `SELECT_CARD_EVENT` once, with the chosen value.
- Added `name` to `card_select`. A named group renders a hidden field that carries the selected value, so the cards submit with a form.
- With nothing selected, the first enabled card is focusable, so the group is reachable from the keyboard.
- Added `bindSelectCards`, `selectCard`, `selectedCardValue`, `SELECT_CARD_EVENT`, `SELECT_CARD_SELECTOR` and `SELECT_CARDS_SELECTOR`.

## 13.13.0

- Added `Title` and `HeadingScope`. Heading levels now follow nesting instead of being chosen at every call site, where the same card was `h3` on one page and `h4` on another. A heading outside any card and a card's own title are `h3`, each card nested inside another adds a level, and a modal starts over at `h3`. Every `Card` adds a level to its contents, and `ModalContent` resets it.
- `copy_card`, `copy_code_card`, graph cards, graph stat group labels, entity lists, the log entry modal, the language panels, the editor surface, steps and `TitleDescription` take their level from the same rule. A graph records its level on its mount, so the title the runtime draws in the browser matches. `titleAs` and `level` remain as explicit overrides, meant for a page hero title.
- Programmatic modals (`createModal`, the image crop modal) title themselves `h3`, like every other modal.

## 13.12.0

- `copy_card` and `copy_code_card` take `titleAs` (`"h2"` to `"h6"`, default `"h3"`), so a copy card nested under a section heading can use a smaller title than the section it sits in. An unknown value falls back to `h3`.
- Wrapped code blocks (`code_block` with `wrap`, which `copy_code_card` uses) now actually wrap. The code element kept `min-width: max-content`, which lets unwrapped code scroll sideways but also held wrapped code at its longest line, so a known-hosts entry or public key ran past the card edge. Wrapped code may now shrink, breaks long unbroken tokens, and after highlighting its spaces are ordinary spaces again: the highlighter writes non-breaking spaces, which left a line nowhere to break except at hyphens.

## 13.11.2

- Avatars inside cards are round again. The card icon rule that rounds a card's image into a soft square also matched avatars, and being more specific than `.avatar` it replaced their circle with the square radius, so every user card showed a square picture. The rule now leaves avatars alone.

## 13.11.1

- The graph unit dropdown really is as wide as its unit now. 13.11.0 widened the element the dropdown mounts into, but a dropdown lays its label over the field absolutely and its root is full width, so the control stayed as narrow as its padding and "Mb/s" was cut to "M". A dropdown given the `dropdown-fit` class puts the label in flow and takes its width from it, which is what the unit control uses.

## 13.11.0

- Graphs have no fullscreen control. A graph card is already as large as its page gives it, and the button sat in every title row, so `extendId` and `extendGroup` are gone with it. Fullscreen itself is unchanged for the components that need it, such as media and logs.
- The unit dropdown in a graph's title row is as wide as the unit it shows. It was pinned to a fixed narrow width, which cut "KB/s" down to "K".

## 13.10.0

- A graph card no longer takes `rootClassName`, `bodyClassName` or `scroll`. They let one page give its graphs a different height, padding, gap and scrolling than every other page's, which is what the platform's bandwidth graphs did: taller cards with `padding-xs` inside while the hardware, storage and deployment graphs used the card's own spacing. Every graph is now the same card, and the uniform-shell test compares the rendered class lists instead of checking them one at a time.

## 13.9.0

- The header's sizes are fixed for every site instead of being tokens: the bar is 5rem tall, a brand logo 3.5rem, navigation links 0.875rem and menu links 1rem, the measurements machynka.cz already used. A header that reads as the same component on four sites should not be a different height on each. Colors, fonts, borders, spacing and the brand's own type size stay configurable, since a brand is a logo on one site and fluid text on another.

## 13.8.1

- The mobile menu toggle is one fixed size everywhere: a 3rem button with a 2rem icon, the size machynka.cz already used. It was a per-site token, so each site could pick a different hit target for the same control; the built-in burger grew to match. Only the toggle's color and radius remain tokens.

## 13.8.0

- Added `SiteHeader`, which owns a content site's whole header: the sticky bar, the brand, the desktop navigation, the actions and the mobile menu behind the toggle. Sites described their own header in markup and CSS, and their mobile menus drifted apart: two of them centred and shrank the open menu because the panel's `margin: 0 auto` let it collapse to its content, indenting the links and stranding the divider mid-row, and neither offered the language menu on a phone. The menu is now one full-width panel under the bar that lists the links, repeats the actions in a footer row, and closes on a link, on Escape, on a press outside the header and when the viewport grows past 768px. Links are passed as data.
- `siteHeaderRootHtml(html)` and `SITE_HEADER_ROOT_SELECTOR` wrap the server-rendered header for hydration. The wrapper is `display: contents`, so the header keeps sticking to the viewport.
- Added `BottomBar`, the mobile bottom bar built from an `items` array: links, mobile-nav toggles, buttons and custom nodes. The bar existed only as `ProductShellBottomBar`, whose items were fixed to one product's apps, notifications, profile and menu; that component is now this one with those items.
- Every value a site would restyle in either component is a token: `components.shell.header` (`root`, `height`, `maxWidth`, `paddingInline`, `brand`, `link`, `toggle`, `menu`, motion) and `components.shell.bottomBar` (height, background, border, radius, shadow, item colors).

## 13.7.0

- Added `languageName(code)`, exported from the package root: the name of a language written in that language ("Čeština", "Deutsch"), capitalised with that language's casing rules and identical on the server and in every browser. It is what the language switcher uses, and apps with their own language menus can use it instead of hardcoding language names. It returns an empty string when the runtime cannot name the language.

## 13.6.1

- The language switcher names each language in that language ("Čeština", "Deutsch", "Polski") instead of in English ("Czech"). A speaker looking for their own language can now recognise it whatever the page's current language is. Names come from `Intl.DisplayNames` with the language itself as the display locale; the first letter is capitalised with that language's casing rules, so the server and every browser render the same text (runtimes disagree on whether "čeština" is capitalised). A `label` on the locale option is used only when the runtime cannot name the language.

## 13.6.0

- `copy_card` titles render as an `h3`, matching other cards, instead of a small label.
- `copy_card` takes `rows` (the standard key/value rows) and renders them itself. Its copy button then copies those rows as `Label: value` lines, read from the page at the moment of the click, so values a page updates live are copied as currently shown; rows hidden inside the card are skipped. `emptyText` is shown when `rows` is an empty array, and the copy button is left out when there is nothing to copy.
- `copy_card` also takes `actions` (extra header content beside the copy button), `intro` (content above the rows) and `id`, which now names the card itself; its rows container derives `<id>_rows`.
- Key/value rows carry `data-tbf-key-value-row`, `data-tbf-key-value-label` and `data-tbf-key-value-value` markers. Copy buttons whose target has `data-tbf-copy-mode="rows"` read them.
- The copy components moved into their own module; imports from `@trebired/frontend/react` are unchanged.

## 13.5.0

- Added `copy_value`: an inline value with the fixed small copy button beside it, for commit hashes, URLs, fingerprints, commands and similar values inside rows and lists (`copy_card` covers the titled card). It shows the value as code by default or renders `children` (a link, a pill), and copies the text actually shown, so a value a page updates in place is copied as it currently reads. Pass `copyValue` to copy something different from what is shown, such as a full commit hash behind a short one. Without an `id`, a stable id is derived from the value so server and client markup match.

## 13.4.0

- Added `copy_card`: a card with a title on the left, a fixed small copy button on the right, an optional description, and any content below. `copy_code_card` is now built on it, so both share one header layout and one button size. Pass `target` (the element to copy) and optionally `value`, `tooltip` and `description`.
- Graph time axes label themselves from the data. When `bottomDetails` is not given and the points are timestamped, the first, middle and last ticks show the real, localised age of those samples ("41s ago", "5m ago", "now") instead of fixed strings that were wrong whenever the sampling rate or window changed.
- The graph card uses the card's own default padding (`card` class) instead of a padding utility, and its detail groups do the same.

## 13.3.1

- The graph's fullscreen button now sits in the title row, next to the title and unit control, instead of in a row of its own above the card. It is rendered by the graph card and calls the fullscreen API directly, switching between its open and exit states from the fullscreen events, so it works for cards mounted after the runtime has bound. The graph's fullscreen id and group travel to the card in its boot payload (`fullscreen_id`, `fullscreen_group`).
- Graph cards use the default `sm` spacing: the shell, plot frame, header, legend, detail groups and state overlays move from `padding-xs`/`gap-xs` to `padding-sm`/`gap-sm`.

## 13.3.0

- Graph cards now mount themselves when the runtime binds, so a graph that arrives through a soft navigation initialises like one on a freshly loaded page. Until now only page code calling `createGraphRoot` mounted a card, and the SPA never re-runs a page's script after the first visit, so returning to a page left every graph as an empty frame until a hard reload. Added `mountGraphCards(root)`; `createGraphRoot` reuses the controller already mounted for a card instead of mounting a second React root over it.
- Every graph renders the same shell. The card previously had two layouts — a plain one, and a richer one that appeared only when the caller happened to pass `toolbarContent`, `extendId`, `rootClassName`, `rootAttrs` or `scroll` — so graphs differed in structure and spacing depending on props unrelated to layout. There is now one shell for all of them.
- Fullscreen is part of that shell: a graph gets its own fullscreen target and button without the caller wiring `extendId`/`extendGroup`. Pass them to group graphs deliberately, or `extendId: false` to opt out. A toolbar holding only the fullscreen button no longer renders as a bordered strip above the plot.
- A graph never renders as a blank canvas. With no renderable points or datasets it shows an icon and "No data yet." on both the server-rendered card and after live updates, without the caller opting in; `state`, `stateIcon` and `stateMessage` still override it. The error fallback shows an error icon alongside its message.
- `readGraphBootData` no longer depends on the `HTMLTemplateElement` global, which threw where that global is absent.

## 13.2.6

- Graph cards accept `state: "empty"`, which draws a muted icon and an optional `stateMessage` over the empty plot area instead of leaving a blank canvas with no explanation. The existing `warning` state now shows its message too, and both read `stateMessage` (falling back to `description`).

## 13.2.5

- Brand-coloured icons no longer cause a hydration mismatch. The server styles such an icon with its brand colour, but the client seeds its icon cache from the server markup and kept only the SVG, so the client render produced no `style` and React reported the attribute as unmatched. A server-rendered brand icon now carries its colour in `data-tbf-icon-brand-color`, and harvesting reads it back into the cache.

## 13.2.4

- `Icon` no longer uses hooks, so calling it as a plain function (`icon({ spec })`, the call style this component API invites) is safe. Its `useRef`/`useEffect` pair became a ref callback — `renderIconElement` already returns early when the same spec is rendered — and a `useMemo` whose dependencies included objects rebuilt on every render was dropped. Rendered as a function, those hooks counted as the *calling* component's, so a component whose icon count changed between renders crashed React with "Rendered more hooks than during the previous render" / "Expected static flag was missing", and any state or effect in that component was misattributed. Rendering `<Icon />` as an element behaved correctly before and is unchanged.

## 13.2.3

- Fixed modals appearing without their fade-in, which once it started happened to every modal on the page. Closed modals carry `visibility 0s linear <duration>` so a closing modal stays visible while it fades out. `openModal` sets `data-opening` and then `data-open` a frame later, and the opening state only changed `visibility`, so it kept that delayed transition. When the browser recalculated styles between the two steps, the switch to visible waited the full duration: the fade played while the modal was still hidden, and the modal then appeared at once. Whether that recalculation happened was incidental. `promoteZIndex` reads the computed z-index of every layer it has promoted, so on a fresh page (nothing promoted yet) modals animated, and after the first popover or modal had been promoted every later open recalculated and lost its animation.
  - The opening state now uses the open state's `visibility 0s`, so a modal is visible from its first frame, at opacity 0.
  - `openModal` commits the opening state itself instead of depending on whether something else forced a style recalculation.
  - `moveLayerElementToTop` no longer re-inserts an element that is already the last one in the layer root; re-inserting a node discards the computed style a transition starts from.
- Hidden layers (`aria-hidden="true"`) no longer count when `promoteZIndex` picks the next z-index. Closed modals and popovers kept their inline z-index and stayed in the set, so every open climbed another step (1100, 1110, 1120, …) for the life of the page.
- Action forms ignore a submit while the same form is still saving, so pressing Enter again or clicking twice no longer sends a second request. `submitActionForm` returns `null` for the ignored submit.

## 13.2.2

- Fixed save modals flickering closed and open again and then leaving the page unusable. When a live update re-rendered a page while its modal was open, rebinding ran `prepareModal` over every modal and stripped `data-open` from the open one. The live overlay state then saw it as closed and reopened it, restarting its animation. If the save response closed the modal while that reopen was still pending, the queued open frame set `data-open` again after the close, and the close timer then marked the modal `inert`. The result was a modal that looked open but was `inert` and no longer tracked, so it ignored clicks and Escape.
  - `prepareModal` (and so `bindModals` and `rehydrate`) now leaves a modal that is currently open untouched.
  - `openModal` on a modal that is already open on top does nothing instead of restarting its animation.
  - A pending open frame is dropped if the modal was closed in the meantime, and the close timer no longer makes a modal that was reopened during its close transition `inert`.
  - `createLiveOverlayState().restore()` skips modals that are already open and modals closed since the snapshot was taken, so it only restores state that a DOM replacement actually lost. Added `modalCloseCount(modal)`; snapshots carry an optional `closeCount`.

## 13.2.1

- Opening a modal no longer scrolls a sticky header out of view. The scroll lock set `overflow: hidden` on `<body>`, which turns body into a scroll container; a `position: sticky` header then sticks to body instead of the viewport, and on a scrolled page it was carried away with the content (at 600px scrolled, the header sat at `top: -600px` until the modal closed). The lock now goes on the root element, whose overflow applies to the viewport without creating a new scroll container.
- Modals, fullscreen panels and the media lightbox now share one reference-counted scroll lock (`lockBodyScroll`, which keeps its name). Each used to save and restore `overflow` on its own, so closing overlays out of order could restore another overlay's `hidden` and leave the page unable to scroll — for example a modal opened from a fullscreen panel and closed after the panel. The scrollbar-width padding that fullscreen already applied now applies to every lock, so opening a modal no longer shifts the page sideways. Code that read `document.body.style.overflow` to detect a lock should read `document.documentElement.style.overflow`.

## 13.2.0

- Added tab route helpers. `tabRouteUrl(url, steps)` (root and server entrypoints) writes a `tab-<familyKey>` query parameter for each `{ familyKey, route }` step, keeping the URL's other parameters and hash, so a link can point straight at a nested tab. `@trebired/frontend/server` adds `redirectToTabs(req, res, { target, steps, status })` and `tabSectionRedirect({ sections, target, param, status })`, an express-style handler that maps a path segment (`:section` by default, matched case-insensitively) to tab steps and redirects to the tabbed page with the request's query preserved. Unknown sections call `next()`. Soft navigation already follows the redirect, so the SPA lands on the selected tab as well.
- Card icons that are images now get a rounded corner (`--tbf-surf-card-icon-radius`, falling back to the medium radius) and `object-fit: cover`, instead of rendering as a square.
- A card whose body holds only a title — no subtitle, segments or extra content — now centers that title vertically against its icon. It previously stayed pinned to the top where the missing detail rows would have started. Such bodies carry a `title-only` class.

## 13.1.23

- Removed the loaded-count pill from the logs toolbar entirely, along with everything that only existed to feed it: the `loaded` id in the logs view model, the client's `loadedEl` element handle and the stats code that wrote the count into it, and the `loadedSuffix` message. The loaded count remains available in the stats tabs. Anything that looked the pill up by id (such as `#logs-view-loaded`) now finds nothing and should drop that reference.

## 13.1.22

- Fixed fullscreen panels appearing with no entrance animation while still animating on close. The panel's entry state (`opacity: 0`, a slight scale-down) is declared on the same rule that carries the transition, so setting it started a 240ms fade *out* from the panel's current appearance; a frame later the open state set opacity back to 1 and the two cancelled out. The backdrop was unaffected because a freshly inserted element cannot transition from its initial style, which is why only the panel looked instant. The entry state is now applied with transitions suppressed, so the panel has a committed starting frame and animates in the way it animates out.

## 13.1.21

- The logs toolbar's loaded-count pill no longer carries a fixed width. It was rendered with a `width-xs` class, so the pill stayed one size no matter what it held and the count sat in a box wider than its text. The pill is `inline-flex` and already refuses to wrap, so it now sizes to its own content.

## 13.1.20

- A tooltip no longer comes back when the modal its trigger opened is closed. 13.1.18 hid it on pointer press, but closing a modal restores focus to the trigger, and once the overlay is gone the browser replays `mouseenter` on whatever sits under the still-stationary pointer — so the tooltip reappeared and stayed until the pointer happened to move. Both signals are synthetic, so tooltips now require real intent: a hover opens one only after the pointer has actually moved since the last press, and focus opens one only when the user moved focus themselves — focus that the app restores (closing a modal, leaving fullscreen) no longer counts. Hovering, moving between elements and tabbing through controls behave as before.

## 13.1.18

- Fullscreen panels now take a z-index above whatever is currently on top instead of a fixed base value. The base sat below the modal range, so fullscreening a panel that lives inside an open modal (a logs view, a graph) put the expanded panel underneath the modal it came from. Overlay and panel now climb above the current top layer, the same way tooltips, popovers and dropdowns already did.
- Modals do the same when they open, so a modal opened from inside a fullscreened panel lands above it. Modals still stack among themselves in open order.
- Tooltips now hide on any pointer press and when the tab stops being visible. A tooltip shown by hovering a button stayed on screen after the button was clicked, because opening a modal over the pointer never produces a `mouseleave`.

## 13.1.17

- Graph detail rows now render their `id` and `attrs` onto the value element, matching what `key_value` already did with `id`. Until now the graph renderer kept only the label and the formatted value, so a row's identifier never reached the DOM and nothing could address it afterwards — every live updater targeting `#someRowId` or `[data-something]` inside a graph's stat groups wrote to elements that did not exist, leaving the rendered numbers frozen at their server-rendered values.
- Added `softRedirect` to `BreadcrumbItem`. With it the item's link carries the same soft-redirect marker `TextLink` emits, so the SPA runtime handles the click instead of the browser performing a full page load. Items without the prop are unchanged.

## 13.1.16

- Fixed tooltips appearing with no entrance animation while still animating on close. Before showing a tooltip the runtime measured the layer by writing inline `transform`, `opacity`, `transition: none` and `left`/`top` onto it and reading `getBoundingClientRect()`. That read forced a style flush while the layer was held at the open transform, so the browser took that as the state to animate from and the opening slide and scale had nothing left to travel. The layer is now measured with `offsetWidth`/`offsetHeight`, which needs no style mutation at all, so the closed state is intact when `data-open` is set and the tooltip animates in exactly as it animates out.
- Fixed a hydration mismatch for every icon rendered inside a hydrated React island. On the server `Icon` inlines the SVG through the active server renderer; in the browser the icon cache starts empty, so the same component rendered no children and React found the server's `<svg>` unmatched, discarded the tree and rebuilt it on the client. The runtime now harvests the server-rendered SVG markup out of the DOM into the icon cache before an island hydrates (and at the start of `bindIcons`), so the client render carries the same markup and React skips those children instead of failing. This also spares those icons a `/__icons/svg` round trip. Exposed as `harvestInlineIcons` / `icons.harvestInline`.

## 13.1.15

- Added `contextFields` to `status_input`'s `statusCheck`. It maps request body keys to element ids; the check sends those elements' current values with the field and runs again when one of them changes. A repository name can now be checked against the owner picked in the same form. Inputs without `contextFields` send the same body as before.

## 13.1.14

- Moved to `@trebired/logger-adapter` 0.6.0, which depends on `@trebired/logger` 3.0.0.
- Updated the shipped `.trebired/logger/config.ts` `forVersion` to `3.0.0`. The logger checks `forVersion` by major and minor version, so under `@trebired/logger` 3.0 the old `2.7.0` value failed the check and this package's log prefix was dropped.

## 13.1.13

- Fixed the favicon ignoring dark mode in Chromium browsers when both `assets.favicon.light` and `assets.favicon.dark` are configured. 13.1.12 only reordered the svg links, but Chromium (Chrome, Brave, Edge) never used them: whenever any raster `rel="icon"` link is present it takes the `.ico` or PNG, which is baked from the default svg and cannot follow the color scheme. It also ignores `media` on icon links. Both were confirmed against a real Brave 153 favicon database under forced light and dark schemes.
- With both variants configured, `favicon.svg` is now one adaptive svg composed from the light and dark sources, switching with `prefers-color-scheme` inside the file, and it is the only `rel="icon"` link. `favicon.ico` and the PNG sizes are still written for surfaces that request them directly, and `apple-touch-icon` stays linked. `favicon-light.svg` and `favicon-dark.svg` are still emitted. Configuring only one variant is unchanged.

## 13.1.12

- Fixed the dark-mode favicon never showing when both `assets.favicon.light` and `assets.favicon.dark` are configured. The generator always added an unconditional `<link rel="icon">` to the default svg ahead of the two scheme-scoped links; having no `media` attribute, it always matches, so it sat as a third same-type candidate and browsers could settle on it regardless of the visitor's color scheme. That link is no longer emitted once both variants exist; its `id` (the one `syncFavicon` targets) moves onto the light variant's link instead. Configuring only one of `light`/`dark` is unaffected.

## 13.1.11

- Fixed graphs showing the loading spinner forever when a series legitimately has no data. `renderGraphRenderState` treated "no points" as "still loading", so a metric that is empty because nothing is being measured (a deployment's GPU usage when the process never touches the GPU) could never leave the loading state. An explicitly passed `loading` value is now authoritative; callers that omit it keep the previous inference.

## 13.1.10

- Changed the fullscreen restore animation to clear itself from the panel's own animation duration instead of a fixed 320 ms, so a theme with a slower `transition-normal` no longer has the animation cut off part way. The duration parser the close already used is now shared between the two.

## 13.1.9

- Added an animation to the swap between a fullscreened panel and the placeholder that holds its place in the page. The placeholder fades in and scales up when the panel leaves, and the panel does the same when it returns, so closing fullscreen no longer snaps the original content back into the page with no transition. With `prefers-reduced-motion: reduce` both appear without motion. Switching directly from one fullscreen panel to another restores the first one without the animation.

## 13.1.8

- Fixed the page shifting sideways when panel fullscreen opened and closed. Locking the page scroll added padding to the body to stand in for the scrollbar it hides, but the root already reserves that space with `scrollbar-gutter: stable`, so the padding moved the whole layout by a scrollbar width and moved it back on close. The padding is now only added when the root does not reserve the gutter.

## 13.1.7

- Added an open and close animation to panel fullscreen. The panel fades in and scales up from 98.5% when it opens, and fades back out before it returns to its place when it closes. The close now waits for the panel's own transition instead of a fixed 180 ms, so the fade is no longer cut off. With `prefers-reduced-motion: reduce` the panel appears and disappears without motion.
- Changed the canvas panel header to show the title above the toolbar instead of beside it. The title is a plain `span` with no special weight, and the gap between the title and the toolbar, like the gap between the logs toolbar rows, is `gap-xs`. The subtitle has its own class, so the muted subtitle style no longer applies to every span in the header.

## 13.1.6

- Fixed panel fullscreen being unusable. The target moves into the layer root, which is `pointer-events: none`, and nothing turned pointer events back on, so every click fell through to the dimming overlay and closed fullscreen. The target was also stacked under that overlay: `applyZIndex()` treated a missing `behind` reference as the fallback itself and returned fallback minus one step, so the overlay got 1110 and the target, asking for 1121, got 1101. A missing `behind` or `ahead` reference is now ignored, so `applyZIndex({ fallback })` returns the fallback exactly. Every layer placed that way sits one step higher than before, in the same order.
- Changed the fullscreen base z-index from 1120 to 1010, below popovers and modals. A modal opened from a fullscreened panel, such as a log's detail, used to open behind it.
- Fixed a fullscreened panel keeping its inline height instead of filling the screen. Its direct children now grow to the full height.
- Fixed the logs view ignoring fullscreen: its search field and toggle rules still used the removed `.extend-target` class, so the search field never appeared in fullscreen. They now follow the fullscreen-active attribute.
- Changed the canvas panel header, which holds the toolbar, to a `.card`. It was transparent over the panel's dot grid. It keeps `overflow: visible` so toolbar dropdowns are not clipped.
- Improved the logs view. Each render filtered every loaded log twice (for the rows and again for the stats), rebuilt every row view and re-rendered every row. Rows are now memoized, keep their view object until their entry, marker, highlight or metadata setting changes, and share stable handlers, so an update only re-renders what changed. Timestamp labels are cached and the loaded logs are filtered once per render. Opening a log's detail no longer waits for its code blocks to be highlighted: the modal opens first and the highlighting follows two frames later. Opening a detail dropped from about 200 ms to 50 to 125 ms with 200 rows loaded.
- Improved how the runtime binds added markup. Both the runtime observer and `bindElements()` ran a full bind pass over every added node, so mounting 200 log rows meant 200 passes of every binder. Added nodes are now grouped: a parent that gained more than eight children is bound once, and nodes inside another added node are skipped. `collectAddedBindRoots()` is exported from the `dom` entry. Re-rendering 200 log rows went from about 170 ms to about 115 ms of scripting.

## 13.1.5

- Changed the verification scripts and examples to print through `@trebired/logger-adapter` instead of `console` and `process.stdout`.

## 13.1.4

- Fixed the interface not responding after a soft navigation into a page with different chrome, such as signing in. Soft navigation replaced only the content and the configured `chromeIds`, so everything a page renders at the top level of the body stayed as the previous page left it. Arriving from the sign-in page, the user menu, the notifications modal and its template, and the mobile bottom bar were never inserted, and their triggers opened nothing until a full reload. Soft navigation now mirrors the new page's body-level shell and configured chrome: it replaces what both pages render, inserts what is new beside the same neighbours it has in the new page, and removes what the new page no longer renders. A chrome element the previous page lacked, such as the sidebar after signing in, used to be inserted at the top of the body; it now lands in its own container. Scripts, the content region and the runtime roots (layer, progress, flash) are left alone.
- Soft navigation now closes every open modal, popover, dropdown, tooltip and mobile navigation before swapping the page, and removes portaled overlays whose original container left the document, such as the theme menu of a replaced sidebar. Flash messages are not overlays and stay.
- Fixed the address bar keeping the requested URL when the server redirected a soft navigation. A soft reload of the sign-in page that the server redirects to the home page rendered the home page but kept showing `/login`; the address bar now follows the redirect.
- Fixed the menu item in `ProductShellBottomBar` rendering as a framed button instead of a bar item. The toggle took only the application's `itemClassName` and always carried the button surface, so it never got the bar item's layout and stood out from Apps and Profile. It now carries the bar item class and no surface.
- Added `surface` to `MobileNavToggleButton`. It defaults to `true`, so a standalone toggle keeps the button look; `false` drops the button surface.
- Buttons used as bottom bar items, such as an application's notifications slot, now reset the browser's button background, border and font, so they match the link items instead of showing a grey box.

- Restored `mediaState()`, `mediaImage()` and `mediaAvailable()` and the `MediaState` type. They read an image URL and an availability flag from a media value (a URL string, or an object carrying `image`, `url`, `avatar_url` or `avatarUrl` and `available`). 12.16.0 replaced `src/media/index.ts` with the image, lightbox and carousel primitives and dropped them without a changelog entry, so applications resolving avatars and organization icons through them failed to typecheck from 12.16.0 on. The verification now asserts they stay exported.

## 13.1.2

- Added `currentRoutePath()` and `stripLocalePrefix()`. A page served at a locale URL such as `/en/about` is prerendered from the `/about` route, but an application reading `location.pathname` rendered `/en/about` on the client, so the hydrated tree did not match the prerendered one and React discarded it. Resolve the route with `currentRoutePath()`; it removes a configured non-default locale segment and a trailing slash.

## 13.1.1

- `createLocaleShellRoutes()` and `createLocaleBootScript()` now accept every `@trebired/seo` `localeStrategy`, so the site config can be passed through unchanged. 13.1.0 typed the strategy as `"none" | "prefix"`, which rejected seo's `"query"`. With `"query"` each route is served once and the boot script reads the `lang` query parameter, so a crawler following a `?lang=` alternate renders that locale; as with `"prefix"`, a saved choice wins and the browser language is not used.

## 13.1.0

- Added `createLocaleShellRoutes()`, so a statically prerendered site can have every language indexed without sending visitors anywhere. It renders each route once per locale and returns the documents to write. With `strategy: "none"` each route is served once in the default locale. With `strategy: "prefix"` each non-default locale also gets its own URL (`/en`, `/en/about`), rendered in that locale with the others as switchable templates and carrying that locale's head, so its canonical URL and `hreflang` links come from `@trebired/seo`. Pass `@trebired/seo`'s `localeStrategy` as the strategy; that config is the one switch.
- Visitors are never redirected to those URLs. Switching language still re-renders in place and leaves the URL alone; a visitor arriving on a locale URL from a search result sees their saved language if they have one.
- `createLocaleBootScript()` takes the same `strategy`. With `"prefix"` it no longer picks the browser language, so a crawler rendering a page with an English browser indexes each URL in its own language instead of seeing it swapped. A saved choice still applies.

## 13.0.0

- Statically prerendered sites now serve every language from one URL and switch language in place. 12.15.0 gave each locale its own prefixed URL and changed language by navigating to it, so every switch reloaded the page and a saved preference redirected before paint.
- `createLocaleDocumentBody()` composes a route's prerendered bodies: the default locale as live markup, every other locale in an inert `<template>`, a title and description per locale, and a short inline script. `createLocaleBootScript()` resolves the locale before first paint (stored choice, then the `ui_lang` cookie the server runtime also reads, then the browser language) and sets `<html lang>`. When that differs from the prerendered locale, the inline script swaps the matching template in while the document is still parsing, so a reload shows the right language without waiting for the application bundle. Templates are inert, so their images and frames do not load and crawlers index the default locale.
- `setCurrentLocale()` no longer navigates. It persists the choice, updates `<html lang>`, the title and the description, and notifies `onLocaleChanged()` listeners. `LocaleProvider` and `useLocale()` follow it, so every React root re-renders in place. Pass `locale` to `LocaleProvider` only when rendering on the server.
- Soft navigation applies the same swap to the document it fetches, so moving between routes stays in the chosen language.
- Removed `parseLocalePathname()`, `buildLocalePathname()`, `localeShellRoutes()`, `localeShellOutFile()`, `normalizePathname()` and `localeHref()`. Prerender each route once per locale and pass the bodies to `createLocaleDocumentBody()`; set `@trebired/seo`'s `localeStrategy` to `"none"`.
- The server-backed `bindLocaleSwitchers()` model is unchanged.

## 12.18.0

- Added the `components.media` token group, so an application can shape `ExpandableImage` and the lightbox from its frontend config instead of overriding package CSS. `expandableImage.icon` sets the hover badge's size, radius, background and blur. `lightbox` sets the backdrop colour and blur, the close and navigation controls (size, wide-screen size, radius, background, blur, hover background), the image radius and shadow, and the caption colour, size and weight. The defaults are the values the styles used before, so an application that sets nothing renders exactly as it did.
- Fixed the `md` button size being ignored. `surfaceClass` emits `--md` like the other sizes, but there was no rule for it, so a default-size button fell back to the root height and font size and rendered smaller than the configured `sizes.md`.

## 12.17.1

- Fixed the lightbox showing an empty dark overlay. The viewer that holds the image starts transparent for the enter transition, and only the backdrop was ever marked visible, so the image loaded but was never shown. Every `ExpandableImage` since 12.16.0 was affected. The verification now opens a lightbox and asserts the viewer becomes visible.

## 12.17.0

- Added `controlsPlacement` to `Carousel`. `"sides"` keeps the existing arrows at either edge and the dots centred; `"bottom"` groups the previous and next buttons at the bottom left, moves the dots to the bottom right, gives the controls a frosted background, and lays a dark gradient over the lower part of the image so they stay legible on bright slides. It defaults to `"sides"`, so existing carousels are unchanged.

## 12.16.5

- Added `MEDIA_ICON_SPECS`, the icon specs the media system renders internally. An application enabling `media` had to know that `ExpandableImage` draws `remixicon:fullscreen-line` and the lightbox draws the chevrons, and register them in its own `assets.icons.specs`. Without them the client had no glyph for those icons while the server render did, so every page carrying a gallery failed hydration and regenerated the tree. Spread `MEDIA_ICON_SPECS` into the application's spec list.

## 12.16.4

- Restored Czech diacritics in the media labels (`Zvětšit fotografii`, `Předchozí`, `Další`, `Zavřít`, `Snímek`). They were added without them in 12.16.0, which regressed the labels for the application implementations they replaced.

## 12.16.3

- `ExpandableImage`, `Lightbox` and `Carousel` now take their language from `LocaleProvider` when no `lang` prop is given. They previously defaulted to English, so a Czech page that did not pass `lang` explicitly rendered English control labels.

## 12.16.2

- Added `media` to the system allow-list. 12.16.0 registered the system's styles and type but not its key, so declaring `systems: { media: true }` failed the build with `unsupported system media`.

## 12.16.1

- Retargeted the local `.trebired/bundler/config.ts` at 5.13.1. It still named 5.11.2, so a fresh install of `@trebired/bundler` 5.13 failed the build.

## 12.16.0

- Added a `media` system owning the image and slideshow primitives every Trebired site was otherwise hand-rolling: `ExpandableImage` (a gallery lightbox with previous/next), `Lightbox`, `Carousel` and `MapEmbed`, all exported from the React entrypoint, with their styles behind the new `media` system key.
- The lightbox now renders through a portal, traps Tab inside the dialog, moves focus in on open and restores it to the trigger on close. The application implementations it replaces did none of that, so background content stayed reachable behind an `aria-modal` dialog.
- Body scroll locking is reference counted through `lockBodyScroll()`, which returns an idempotent release and restores the previous `overflow` value rather than clearing it. Two overlapping locks no longer unlock each other.
- The lightbox close timer is cleared on unmount and on reopen, so closing and unmounting within the animation window no longer leaves a pending timer.
- `Carousel` honours `prefers-reduced-motion` and pauses on hover and focus. It renders nothing for an empty slide list and omits controls for a single slide.
- Labels for all of the above resolve through the package message tables in Czech and English instead of being hardcoded by the consuming application.

## 12.15.0

- Added locale-prefixed routing, so a statically prerendered site can serve the visitor's language from the server instead of correcting it after hydration. `createLocaleBootScript()` emits a blocking head script that resolves the locale before first paint and redirects to the prefixed URL, mirroring `createThemeBootScript()`. `localeShellRoutes()` expands a route list into one prerendered document per locale, `parseLocalePathname()` and `buildLocalePathname()` convert between prefixed and bare paths, and `configureLocaleRouting()`, `currentLocale()` and `setCurrentLocale()` own the runtime state.
- Added `LocaleProvider` and `useLocale()` to the React entrypoint. The provider supplies the locale during server rendering and again at hydration, so the two agree and the island is never re-rendered to correct the language.
- The existing `bindLocaleSwitchers()` server model (`POST /ui/lang/set` plus reload) is unchanged. Applications with a backend keep using it; statically prerendered sites use the routing API.

## 12.14.2

- Updated the shipped `.trebired/logger/config.ts` `forVersion` to `2.7.0` and the `@trebired/code-discipline` / `@trebired/configs` ranges to `^7.2.0` / `^0.4.0`. The logger config named an older release, so under `@trebired/logger` 2.7 the version check threw and this package's log prefix was dropped.
- Retargeted the local `.trebired/bundler/config.ts` at 5.11.2. It named 5.9.0, so a fresh install of `@trebired/bundler` 5.11 failed the build.
- Attached a rejection handler to the tab pane animation's `finished` promise. Cancelling a pane animation (any rapid tab switch) rejected it with an `AbortError` that nothing owned, surfacing as an unhandled rejection in the browser console.

## 12.14.0

- Added `assets.favicon` to the frontend config. It names one source SVG per browser colour scheme (`default`, plus optional `light` and `dark`), with optional `sizes` and `ico` size lists. A bare string is shorthand for `default`. Sources must be `.svg`; anything else fails normalization.
- Added `generateFaviconAssets()`, exported from `@trebired/frontend/config`. It reads the configured SVGs and returns the files to emit plus the `<link>` descriptors to render, so a consuming build never writes generated icons back into the source tree.
- Added raster output: PNG at each configured size (180 is emitted as `apple-touch-icon.png`) and a hand-built `favicon.ico` container, since the rasterizer cannot write ICO.
- Added `sharp` as an optional peer dependency. When it is absent the generator returns the SVG sources and their links and reports `rasterized: false` instead of failing the build.
- Changed the `.trebired/bundler/config.ts` `forVersion` from `5.6.3` to `5.9.0`, which had drifted behind the installed bundler and was failing `prepare:generated`.

## 12.13.0

- Changed the `forVersion` check to pass the config object to `resolveForVersion()`, which `@trebired/utils` 0.9.0 requires. A config that does not declare `forVersion` as its first key now fails instead of loading.
- Updated the `@trebired/utils` dependency range to `^0.9.0`.

## 12.12.7

### Fixed

- A card's `actions` slot rendered next to the title instead of at the right edge of the card. The
  slot is wrapped in `.right` (`margin-left: auto`), but `card_body`'s content column was a flex
  item with the default `flex-grow: 0`, so it shrank to its content (107px inside a 1319px card)
  and left `margin-left: auto` no free space to distribute. The column now uses `Stack`'s existing
  `grow` option, so it fills the card body and both the `width: "full"` and width-fit title paths
  put actions flush right.

## 12.12.6

### Fixed

- Soft navigation to a URL carrying a fragment (`/page#section`) reset scroll to the top and
  dropped the fragment from the history entry. A real document load lands on the anchor and keeps
  it in the address bar, so soft navigation now does the same: `replaceContent()` scrolls to the
  target element when the requested URL has a fragment, falling back to the top when it matches
  nothing, and `applyHistoryMode()` restores the fragment that `fetch()` strips from `response.url`.
  Applications no longer need an `onPageChange()` handler to scroll to the anchor themselves.

## 12.12.5

### Fixed

- Theme switching is now one page-level cross-fade instead of a transition per element,
  superseding 12.12.4's approach, which did not fix the stagger and made the switch slow and
  laggy. Forcing a shared duration onto `*` meant a page's worth of simultaneous
  `background-color`/`box-shadow` transitions — all main-thread paint work, so the switch janked
  and the stagger came back as paint landed in chunks — while a root `transitionend` listener took
  one bubbled event per element per property (8012 of them on a 4000-element page). It also could
  never be complete: anything without a transitionable property (gradients, images, native
  scrollbars) still snapped instantly while everything else animated. `applyTheme()` now runs the
  switch through the View Transitions API, cross-fading the whole page as a single
  compositor-driven animation with per-element transitions suppressed underneath — uniform by
  construction, since there is one animation rather than thousands. On the same 4000-element page
  this takes bubbled `transitionend` events from 8012 to 0 and roughly halves the worst frame
  time. Browsers without the API fall back to one shared duration across the color-affecting
  properties (`box-shadow` excluded, being the expensive one). `prefers-reduced-motion` switches
  instantly, as before.
- `getEffectiveTheme()`/`currentDomTheme()` now report the theme a switch has already committed to
  while that switch is still in flight. A view transition applies the DOM change from a callback
  the browser runs a frame later, so without this a second toggle click landing inside that window
  read the old value and computed `nextTheme()` back to where it started.

## 12.12.4

### Fixed

- Switching theme mode (light/dark) transitioned every element at its own locally-configured
  color/background/border-color duration — tuned per component for hover/focus feedback (120ms on
  the sidebar, 180ms on surfaces, undeclared and instant elsewhere) — because a theme switch just
  changes the CSS vars those same properties read, and the browser can't tell "this changed from a
  theme switch" from "this changed from a hover." The result looked staggered: some elements
  settled into the new colors well before others. `styles/utils/base.scss` already had a
  `[data-theme-switching="true"]` rule scaffolded for this, but nothing ever set that attribute,
  and the rule itself disabled transitions entirely (`transition: none !important`) rather than
  unifying them — trading "staggered" for "no transition," not a fix. `theme/apply.ts`'s
  `applyTheme()` now sets `data-tbf-theme-switching="true"` for the duration of a switch (cleared
  on `transitionend`, debounced, with a fallback timeout for e.g. `prefers-reduced-motion` where
  nothing transitions at all), and the CSS rule forces one shared `transition-normal` duration for
  every color-affecting property instead of disabling transitions.

## 12.12.3

### Fixed

- `bindIcon()` (`src/icons/index.ts`) had no `isInUnhydratedIsland()` guard, unlike the
  tabs/dropdown/checkbox/search/soft-redirect binders — it mutated an icon host's attributes
  (`applyElementAttrs()` sets every non-excluded key from the bind options as a raw attribute,
  including `mode`) unconditionally, even for icons inside an island still mid-hydration. Same
  failure shape as the 12.12.2 soft-redirect-link fix, just a sibling binder that had been missed:
  a `mode="static"` (or any other passed-through icon attribute) mismatch warning on every
  navigation for icons inside a `LiveIslandMount`-wrapped region. `bindIcon()` now skips elements
  inside `[data-live-island-hydrated='false']`, matching every other binder; the island's own
  post-hydration rebind picks them up once it's safe.

## 12.12.2

### Fixed

- `replaceContent()`/`replaceLiveRegions()` (`src/spa/navigate.ts`) call `replaceChildren()` on a
  swap zone, which replaces its contents but never its own attributes. An app that points
  `LiveIslandMount`'s `rootId` at the SPA's own content selector (`DEFAULT_CONTENT_SELECTOR` is
  `#live_content` among others, and that's a natural id to reuse) gets a wrapper that's never
  itself replaced — only its children are — so `data-live-island-hydrated` flips to `"true"` on
  the first navigation and then stays `"true"` forever. Every later swap inherited that stale
  `"true"` on brand-new unhydrated children: `watchIslandRemount` stopped re-mounting the island
  after the first navigation (the 12.12.1 fix for the soft-redirect-link mismatch warning made
  this worse, not better — the same guard that now correctly skips premature binding also now
  correctly keeps skipping *forever*, since nothing was resetting the flag), and the
  tabs/dropdown/checkbox/search/soft-redirect binders bound the fresh markup as if it were already
  hydrated. Added `syncIslandRootHydration()`, called right after each swap resets a live-island
  root's `data-live-island-hydrated` back to whatever the freshly fetched markup says (always
  `"false"` for a fresh `LiveIslandMount` render), so a coincident content/island root now behaves
  the same as a nested one.

## 12.12.1

### Fixed

- `bindPopstate()` (`src/spa/index.ts`) treated every `popstate` event as a real navigation and
  called `softRedirect()` unconditionally. Chromium also fires `popstate` for a same-document
  fragment change (clicking a same-page `<a href="#section">`), which `softRedirectTarget()`
  (`src/spa/links.ts`) already excludes from *click* handling but `bindPopstate()` had no
  counterpart exclusion for. A same-page hash click therefore triggered a wasted fetch,
  `replaceContent()` cycle, and progress-bar flash against the current page. `bindPopstate()` now
  tracks the last known pathname+search (updated by every `applyHistoryMode()` call as well as by
  the handler itself) and, when only the hash changed, scrolls to the target element directly
  instead of re-fetching.
- `rehydrate()` (`src/spa/navigate.ts`) ran `runSpaRebind()` — which binds soft-redirect links,
  among other things — before dispatching `"tbf:rehydrate"`, the event `mountLiveIsland`'s
  `watchIslandRemount` (`src/react/index.ts`) listens for to know when to (re)hydrate a React
  island. Rebinding a soft-redirect trigger inside swapped content added
  `data-tbf-soft-redirect-bound`/`role`/`tabindex` attributes to that DOM before the island
  hydrated over it, so React logged a hydration-mismatch warning for every soft-redirect link
  inside a React-hydrated region on every soft navigation. `bindSoftRedirectLink()`
  (`src/spa/links.ts`) now skips elements inside `[data-live-island-hydrated='false']`, the same
  guard the tabs/dropdown/checkbox/search binders already use — the island's own
  `IslandRuntimeBinder` effect re-runs `runSpaRebind()` scoped to the island once it hydrates, so
  those links still end up bound.

## 12.12.0

### Fixed

- `Card` (`src/surface/components/index.tsx`) accepted a `tone` prop and emitted `.tbf-card--<tone>`
  via the same `surfaceClass()` helper `Button` uses for its own tones, but only the button side of
  that pairing had a config-driven generator (`renderButtonToneRules`) producing matching CSS. A
  configured card tone (`components.surfaces.card.tones.<name>`) therefore added a class with
  nothing to select it: accepted, silently inert. Added `renderCardToneRules`, mirroring the button
  generator exactly.
- `classic-field-base` (the mixin every "classic" field — input, textarea, checkbox, radio,
  dropdown — shares) hardcoded `padding: 7px 9px` and `font-size: 14px` as plain values with no
  token indirection, unlike the button's full `ui-btn-root-*` treatment. Reconfiguring a field's
  default padding or font size meant opting every input into a `size` variant; there was no way to
  change the *default*. Both now read `ui-input-root-padding`/`ui-input-root-font-size`
  (`components.primitives.input.root.{padding,fontSize}`), falling back to the previous values.

### Added

- `textarea()` (and `Textarea` via `@trebired/frontend/react`), a primitive for the `.textarea.classic`
  styles `styles/input.scss` already shipped with no component to reach them. Consumers needing a
  multi-line field previously had to either hand-write the package's own `className="textarea classic"`
  (which the Trebired Writing Standard forbids: reaching for CSS or copied class names over a
  package primitive) or hand-roll the field. Supports `tone`, matching `input()`; does not support
  `size`, since that mixin sets a fixed `height`, which would fight a textarea's natural multi-line
  growth — `min-height` remains the textarea's own sizing knob.
- `flag()` (and `Flag` via `@trebired/frontend/react`), a primitive rendering the `.flag\:<COUNTRY>`
  class `assets.flags` already generates. Previously the only way to use a configured flag was to
  hand-write that class name into application markup.

## 12.11.1

### Fixed

- Soft navigation's scroll reset is now explicitly instant instead of inheriting the root
  `scroll-behavior`. `softRedirect()` reset scroll with `window.scrollTo(0, 0)`, and both that and
  the object form default to the CSS value, so under the default `smooth` the fresh page painted
  at the previous page's scroll offset and then visibly glided to the top — something a real
  document load never does. A scroll reset is not a scroll the user asked for, so it opts out
  directly; consumers no longer have to set `design.scrollBehavior: "auto"` globally, and give up
  smooth anchor scrolling, just to make router navigation behave.

## 12.11.0

### Added

- `design.scrollBehavior` (`"smooth"` | `"auto"`, default `"smooth"`) makes the root
  `scroll-behavior` configurable. It was hardcoded in the static base stylesheet since 11.0.0 with
  no way to override it from config. Because programmatic scrolls that pass no explicit
  `behavior` — `window.scrollTo({ top: 0 })`, `element.scrollIntoView()` — inherit the CSS value,
  that silently animated *every* such call in consuming apps, including scroll resets a
  client-side router needs to be instant: the new page painted at the previous page's offset and
  visibly glided to the top. Set `"auto"` and no declaration is emitted at all, so those scrolls
  are instant and callers that do want animation opt in per call. The declaration is now also
  scoped to `html` rather than `html, body` — the viewport takes `scroll-behavior` from the root
  element, so the `body` copy was redundant and only made the value harder to override.

### Changed

- `@trebired/utils` stays on `^0.8.0`; the rest of the `@trebired` packages moved onto that same
  range, so projects combining them no longer resolve two copies of `@trebired/utils`.

## 12.10.2

### Fixed

- App-shell overlays (a header's notifications modal, the user menu) stopped working after
  any soft navigation — their triggers stayed clickable but did nothing, because the
  overlay element had been deleted from the DOM. `replaceContent()` sweeps portaled
  overlays it considers stale, and judged staleness by "is this node inside the content
  root being replaced?". A portaled node lives in a layer root and is therefore *never*
  inside the content root, so the test matched every portaled overlay indiscriminately,
  shell-owned ones included. It only bit overlays that had been opened at least once,
  since opening is what portals them — which is why the failure looked arbitrary.
  `portalElement()` now records where each element was portaled from, and the sweep
  removes only overlays that originated inside the root being replaced. Overlays with no
  recorded origin (authored inside a portal root, or created detached) are left alone.
- Chrome-hosted overlays re-rendered by `swapChrome()` (a sidebar's theme and language
  menus) accumulated one duplicate copy per soft navigation. `reconcilePortaledDuplicates()`
  is meant to collapse exactly this, but skipped any candidate satisfying
  `root.contains(node)` — and it runs as `rehydrate(document)` during soft navigation,
  where that is true of every node in the page, making it a no-op on the one path that
  needed it. It now distinguishes copies by portal-root membership instead, so a freshly
  rendered inline copy correctly supersedes the stale portaled one.

## 12.10.1

### Fixed

- `.card-row[role="button"]` (the select-card layout used by `select()`, e.g. "Empty
  repository" / "Upload or import" / "Clone repository" mode pickers) never showed
  `cursor: pointer` despite being interactive — plain `cursor: auto` throughout. Added
  `cursor: pointer` (and `cursor: not-allowed` for the `aria-disabled="true"` case).
- The static dropdown's options panel could render far from its trigger when flipped to
  open *above* it, worse the more times the same dropdown was opened/closed. Root cause:
  `.dropdown-list li` uses `content-visibility: auto` (a real perf win for long lists), but
  right after the panel goes from collapsed to measured/shown, the browser doesn't always
  have an up-to-date relevance check yet, so `positionStaticOptions()`'s
  `getBoundingClientRect()` measurement could read a stale/placeholder height instead of
  the option list's true rendered height — worse and inconsistent on repeated opens of the
  same dropdown. The flip-above offset is computed directly from that height, so a wrong
  measurement lands the panel well off from the trigger once flipped, overlapping whatever
  else is on the page above it. Fixed by forcing `content-visibility: visible` on the list
  items specifically while the panel is being measured or is shown (`data-dropdown-measuring`
  / `data-dropdown-show`), leaving `auto` deferral in place for the collapsed/hidden state
  where it doesn't matter because nothing is visible anyway.

## 12.10.0

### Fixed

- The confirm/prompt flash dialogs (`confirm()`, `prompt()`, and the "type the name to
  confirm" deletion flow) built their input and buttons with raw DOM (`document.createElement`)
  and styled them with `frontendClassName("input"/"button")`. That's a separate, more generic
  fallback class (`tbf-input`/`tbf-button`) with its own CSS — different token names than the
  `input()`/`button()` primitives' real output (`input classic`/`btn`/`btn highlight`), so these
  dialog controls visibly drifted from the rest of the app's inputs (buttons happened to look
  right only because `tbf-button`'s fallback tokens coincidentally alias the same `--tbf-ui-btn-*`
  tokens `btn` uses). They now use the exact literal classes the primitives emit.

### Added

- `input({ size, tone })`: `size` (`sm`/`lg`, base/`md` unchanged) and `tone` (`red`/`yellow`/
  `green`/`highlight`, reusing the same generic tone-color tokens as pills/dots/icons) bring
  `input()`'s configurability toward parity with `button()`'s `size`/`tone` props, so consumers
  don't need to hand-roll one-off input CSS for compact fields or validation states.

## 12.9.1

### Fixed

- `closeModal` on the React `action_form`/`action_button` components (and the underlying
  `ActionForm`/`ActionButton`) was silently dropped: neither component destructured or
  forwarded it, so it fell into `...rest` and was spread onto the DOM `<form>`/`<button>` as
  an unrecognized React prop (visible as a "React does not recognize the `closeModal` prop"
  console warning) instead of reaching `submitActionForm`'s `options`/`config`. The
  vanilla `actionForm()`/`actionButton()` JS APIs added in 12.9.0 worked correctly; only the
  React wrappers were affected. `ActionForm` now includes `closeModal` in its
  `data-tbf-action-config` JSON, and `ActionButton` now sets `data-tbf-close-modal`,
  matching how both already handle `confirm`.

## 12.9.0

### Fixed

- Save-policy's unsaved-changes flash could stay visible forever after a genuinely
  successful save. `showUnsavedFlash()` reused a constant id across calls but never passed
  `update: true`, so `completeSave()`'s brief re-show (dirty is still true for one tick
  before `captureBaseline()` clears it, inside `setSaving`) created a second toast element
  sharing that id. Dismissal only ever removes the first DOM match for an id, so the
  original toast was orphaned and never cleaned up. `showUnsavedFlash()` now passes
  `update: true`, matching the flash system's own dedup-by-id convention.

### Added

- `actionForm({ closeModal: true })` and `actionButton({ closeModal: true })` close the
  nearest containing modal after a successful (or no-op) response, matching `confirm`'s
  existing opt-in pattern. Also available declaratively via `data-tbf-close-modal` on the
  form/button, or `closeModal: true` in a form's JSON action config. Opt-in and off by
  default, since most modal-hosted forms (uploads, connect-provider, template rows) should
  stay open after a successful sub-action.

## 12.8.3

### Fixed

- Search filter-bar inputs (`search()`) now show the search icon. They rendered a raw
  `<input type="search">` instead of going through the shared `input()` primitive, which is
  what actually adds the `input-search-wrap`/`input-search-icon` markup — the same primitive
  the dropdown's own search box already used. The filter bar's search field is the only one
  that had drifted from it.

## 12.8.2

### Fixed

- Live islands mismatched hydration whenever the URL carried tab route state
  (`?tab-<family>=<route>`, written by the tabs runtime on every tab switch via
  `history.replaceState`). The full-page server render is wrapped in
  `RenderCurrentUrlProvider` with the request URL, so `useRenderCurrentUrl()` (used by the
  React tabs implementation to pick the active tab) renders against it. `mountLiveIsland()`
  hydrates the island as a separate React root with no such ancestor, so it fell back to
  the empty default and always computed the first tab as active — mismatching the real
  server HTML the instant the URL pointed at any other tab. Reproduced directly: switch to
  a non-default tab, hard reload, hydration warning fires and the wrong tab briefly shows.
  `mountLiveIsland()` now wraps the island in `RenderCurrentUrlProvider` sourced from
  `window.location.href`, matching what produced the server HTML exactly.

## 12.8.1

### Changed

- Modal content now uses the `scroll-min` thin scrollbar styling by default, matching the
  dropdown panels and other scrollable inputs. Previously it used the browser's default
  scrollbar, which stood out against the rest of the UI.

## 12.8.0

### Fixed

- Live islands are re-mounted after a soft navigation. A soft navigation replaces the
  island with fresh server HTML, but the page's client module is not re-executed because
  its script src is already loaded, so nothing re-mounted the island. React never hydrated
  it and every control inside — tabs, dropdowns, checkboxes, search — stayed dead until a
  full page load. `mountLiveIsland()` now re-mounts when a rehydrate leaves an unhydrated
  island behind.

## 12.7.5

### Fixed

- Dropdown labels could render their option's raw JSON config. An option carries its config
  in a child `<script type="application/json">`, and the label fallback used `innerText`,
  which degrades to `textContent` while the option is hidden and therefore included that
  JSON. The fallback now reads the option text with scripts stripped.

## 12.7.4

### Fixed

- The post-hydration rebind added in 12.7.3 ran before React committed, so the tabs binder
  wrote `data-tabs-owner`, `data-tabs-ready` and `role` into the tree mid-hydration and
  produced a mismatch. `hydrateRoot()` returns before commit, so the rebind now runs from
  an effect inside the island instead.

## 12.7.3

### Fixed

- Tabs, advanced dropdowns, advanced checkboxes and search were permanently dead inside
  every live island. `LiveIslandMount` renders `data-live-island-hydrated="false"` and all
  four binders refuse to bind inside an island still marked unhydrated, but
  `mountLiveIsland()` only ever set the prefixed `data-tbf-live-hydrated`, so the declared
  attribute was never flipped. It is now set on hydration.
- `mountLiveIsland()` re-binds the frontend runtime over the island once hydrated. The
  binders had already run and bailed during bootstrap, so a page previously had to call
  `rehydrate()` itself to get working controls.

### Added

- `runSpaRebind` is exported from the package root.

## 12.7.2

### Fixed

- Soft navigation away from a page with React-rendered modals or popovers threw
  `NotFoundError: Failed to execute 'removeChild'`. `replaceContent()` swept stale portaled
  overlays before unmounting React roots, but a portaled overlay lives in the layer root,
  which is never inside the content root, so every React-owned overlay node was removed
  before React could unmount it. React roots are now unmounted first and the sweep only
  collects what is genuinely orphaned.

## 12.7.1

### Fixed

- Confirmations declared with `confirmationVariantAttrs()` were silently skipped. The
  action form and action button gates only accepted `data-tbf-confirm` or
  `data-tbf-confirm-title`, but `confirmationVariantAttrs()` emits
  `data-tbf-confirm-variant` / `-mode` / `-target` / `-text`, so the gate returned early
  and submitted without asking. Every variant-declared confirmation was affected,
  including repository, database, organization and app deletion. Both gates now use
  `hasElementConfirmRequest()`, which already recognised those attributes.

## 12.7.0

### Changed

- Unsaved changes now always prompt with the browser's own dialog, on every exit path.
  The flash confirm is gone. `softRedirect()` performs a real navigation instead of an
  in-place swap while unsaved work is pending, which lets `beforeunload` fire naturally,
  so an in-app link and a reload now show the same dialog.

### Removed

- `bindGuardedReload()`, `registerNavigationGuard()`, `navigationAllowed()`,
  `navigationPending()` and the F5 / Ctrl+R key interception. Chrome ignores
  `preventDefault()` on the reserved reload shortcut, so it never prevented a reload.
- Save-policy labels `leaveText`, `stayText`, `leaveDescription`, and the `confirm`
  member of `SavePolicyFlash`.

### Added

- `registerUnsavedWork(check)` / `hasUnsavedWork()` replace the guard registry.
- `bindFrontendWidgets` isolates each bind step and logs the failing step name, so one
  throw no longer silently skips every later bind.

## 12.6.1

### Fixed

- Confirming Leave on a guarded reload no longer triggers the browser dialog as well. The
  save policy `beforeunload` handler now stands down once the flash confirm has already
  approved the reload, so the user is asked once rather than twice.

## 12.6.0

### Added

- Keyboard reload shortcuts (F5, Ctrl+R, Cmd+R) now run through navigation guards, so an
  unsaved-changes flash appears instead of the browser dialog. Interception only happens
  when a guard reports pending work, so an ordinary reload is untouched.
- `registerNavigationGuard(guard, { pending })` takes a cheap predicate used to decide
  whether a reload shortcut is worth intercepting. `navigationPending()` exposes it.
- `bindGuardedReload()` is bound automatically by `bindFrontendRuntime`.

### Changed

- Default flash icon size raised from 15px to 18px.

### Note

- The browser reload button, tab close, and address-bar navigation still show the native
  dialog. Only `beforeunload` can hook those, and it cannot be customised or awaited.

## 12.5.0

### Changed

- The unsaved-changes prompt on soft navigation is now a flash confirm dialog with Stay and
  Leave buttons instead of a native `window.confirm`. `window.confirm` remains the fallback
  when no flash confirm is available.
- Navigation guards may return a promise; `softRedirect()` awaits each one. `navigationAllowed()`
  is now async.
- New save-policy labels: `leaveDescription`, `leaveText`, `stayText`.

### Note

- A real reload, tab close, or navigation to an external URL still shows the browser native
  dialog. `beforeunload` cannot be customised or deferred for async UI, so the flash dialog
  covers in-app navigation only.

## 12.4.0

### Added

- `registerNavigationGuard(guard)` lets code veto a soft navigation before it starts.
  `softRedirect()` consults every guard first and returns `false` if any declines; pass
  `{ force: true }` to bypass them.

### Fixed

- Unsaved changes now prompt on soft navigation, not only on reload. The save policy
  installed a `beforeunload` handler, which browsers fire only for a real document unload,
  so an in-app `softRedirect` discarded edits silently. It now also registers a navigation
  guard using the same condition as `beforeunload` (dirty and not currently saving).

## 12.3.2

### Fixed

- Added the missing `grow` utility rule. `primitiveStackClassName({ grow: true })` and its
  siblings emit a `grow` class, but no stylesheet ever defined it, so every layout relying
  on it silently kept `flex-grow: 0`. The editor viewer was the visible case: its content
  pane collapsed to its intrinsic width and left the rest of the row empty. Every other
  utility in that set (`no-shrink`, `no-stretch`, `fit-content`, ...) was already defined.

## 12.3.1

### Fixed

- `AdvancedTabPanel` called a hook conditionally. `props.hidden === true || useTabPanelHidden(...)`
  short-circuits, so the hook ran on some renders and not others, varying the hook count for
  one component. That violates the Rules of Hooks and surfaced as "Internal React error:
  Expected static flag was missing", corrupting fiber state and leaving controls dead.
- Path-derived page titles no longer capitalise after a sigil. `humanizeFromPath` used
  `\b[a-z]`, and a word boundary sits between `@` and the name, so `@user` became `@User`.
  Only the start of the string and words after whitespace are capitalised now, and
  `humanizeFromPath(path, { capitalize: false })` skips casing entirely.

## 12.3.0

### Fixed

- Buttons with an `actionTrigger` now fire. The trigger attributes were placed on a wrapper
  `span` around the `button`, and the action runtime deliberately ignores a click whose
  target is an interactive element nested inside the trigger, so a button always suppressed
  its own action. The attributes now sit on the `button` itself, which the trigger runtime
  already treats as a native host. This affected every `button({ actionTrigger })`.
- The advanced roadmap no longer emits the prefixed `roadmap` classes alongside its own.
  Its absolutely positioned marker left the grid defined by `roadmap__item`, so the body
  was placed in the fixed 16px marker column and rendered as a narrow strip.

## 12.2.0

### Changed

- Card titles are styled by an opt-in `card-title` class instead of the `h2` element.
  `.card h2` forced 15px/700, so an `h2` rendered smaller and heavier than an `h3` beside
  it and the heading scale was inverted inside every card. Headings in cards now follow
  the normal `h1`-`h6` scale. The `surfaces.card.title` tokens are unchanged and now apply
  to `card-title`; add that class to any element that should keep the compact label look.

## 12.1.2

### Fixed

- SPA navigation now dispatches the `live-navigation` event. It had listeners but no
  dispatcher, so save policies were never torn down on a page switch and the
  unsaved-changes flash persisted across pages. Root-scoped page cleanup could not cover
  this because a portaled modal lives outside the replaced content root. This also
  restores the SPA document-title fallback, which listened for the same dead event.

## 12.1.1

### Fixed

- Modal content no longer collapses its sections. Direct children of a scrollable modal
  body are now `flex-shrink: 0`, so a card with `overflow: hidden` can no longer be
  squeezed down to its `min-height` and clip its own content.
- A save policy is now torn down when its root leaves the page. It registered no page
  cleanup and relied on a `live-navigation` event that nothing ever dispatched, so the
  unsaved-changes flash and its `beforeunload` handler survived SPA navigation.
- Breadcrumbs take a font size from `shell.breadcrumb.fontSize` (`--tbf-shell-breadcrumb-font-size`),
  defaulting to `14px` instead of inheriting the surrounding 16px.

## 12.1.0

### Added

- The modal backdrop is now blurred by default, and the radius is configurable through
  `components.overlay.modal.backdrop.blur` (CSS variable
  `--tbf-overlay-modal-backdrop-blur`). Defaults to `8px`; set it to `0px` to turn the
  blur off.

## 12.0.12

### Fixed

- A configured dropdown selected-option background is now used exactly as given. It was
  previously blended 70/30 with the accent colour, so a configured grey rendered tinted
  with the focus blue. The accent blend is now only the fallback for consumers that do not
  configure the token, leaving the default appearance unchanged.

## 12.0.11

### Added

- `tooltip` on button props now accepts a string, rendering the tooltip marker and
  `aria-description` server-side instead of relying on a native `title` attribute.

### Fixed

- Icon button tooltips no longer cause React hydration mismatches. The tooltip runtime
  rewrote `title` into `aria-description` on hover, which could land before a live island
  called `hydrateRoot`. Declared tooltips now render their final semantics during SSR, so
  the runtime has nothing left to mutate.
- An explicitly declared tooltip is never stripped from a control that has text content.

## 12.0.10

### Fixed

- Tab lists now use the `gap-xs` spacing token by default instead of `gap-sm`.

## 12.0.9

### Fixed

- Product shell About controls now emit the explicit soft-redirect marker so sidebar About links use SPA navigation.

## 12.0.8

### Added

- Added a package-owned `data-tbf-soft-redirect` link marker and runtime binder. `TextLink` can now render `softRedirect={true}` so callers explicitly opt a link into SPA navigation without page-local click interception.

## 12.0.7

### Fixed

- Select cards now render as action-system div hosts instead of native buttons, so disabled select cards can contain real interactive children without browser-disabled button suppression.

## 12.0.6

### Fixed

- Header brand links now invoke `softRedirect` from the header runtime, matching sidebar-owned soft navigation without restoring document-wide anchor interception.

## 12.0.5

### Fixed

- Removed document-wide anchor interception. Sidebar links now invoke `softRedirect` from their owning runtime without navigation attributes or delegated document click handling.

## 12.0.4

### Fixed

- SPA anchor handling now runs in the capture phase so same-origin links inside selectable cards or other controls still route through `softRedirect` instead of falling through to native navigation.

## 12.0.3

### Changed

- Same-origin anchor clicks are now handled directly by the SPA runtime with `softRedirect`. Sidebar links render as plain anchors and no longer emit action-trigger navigation attributes.

## 12.0.2

### Fixed

- Log views now keep scrolling on the log stream itself instead of the canvas-panel wrapper. This avoids nested scroll targets that could prevent wheel and trackpad scrolling inside logs panels.

## 12.0.1

### Fixed

- Modal trigger buttons now render `aria-haspopup="dialog"` before hydration, matching the modal binder's runtime attribute and avoiding React hydration warnings for live islands that contain modal open buttons.

## 12.0.0

### Breaking

- Socket.IO connections created through `@trebired/frontend` now use websocket transport only. Caller-provided transport lists are overridden to `["websocket"]`; HTTP long-polling fallback is no longer exposed.
- Removed `connectLiveRefresh()` and the related live HTML refresh helpers. Live updates now have to carry socket payloads instead of triggering page/fragment fetches.

### Added

- `createLiveSocketServer()` now exposes `defineResource()`, a package-owned live resource API for idempotent room authorization, room naming, payload broadcasting, and change-source binding.

## 11.7.2

### Fixed

- Live-room subscriptions now use websocket transport by default. `subscribeRoom()` previously let Socket.IO start with HTTP long-polling before upgrading, which could surface periodic network requests even for socket-backed live views. Callers can still override `socketOptions.transports` explicitly.

## 11.7.1

### Fixed

- The top progress bar now starts during full page loads through the normal frontend runtime binding.
- Browser `fetch()` requests are wrapped once by the progress runtime, so ordinary GET/POST requests show the same top loader. `csrfFetch()` and `requestJson()` still support `progress: false` and strip that internal option before calling the native fetch implementation.

## 11.7.0

### Fixed

- Soft navigation shows the progress bar. `softRedirect()`, `softReload()`, and `softRefresh()` fetch a document and swap the page in place, but never touched the progress handle, so replacing a full page load also removed all of its loading feedback. They now drive the same bar a document load would.
- JSON requests show the progress bar by default. `progress.begin()`/`end()` was called from exactly one place, `actions/request.ts`, so anything going through `requestJson()` directly — every non-action fetch in an app — ran with no indication. `requestJson()` now drives it, with `progress: false` to opt out. The handle is refcounted, so callers that already wrap a request do not double-count and overlapping requests keep the bar up until the last one settles.

## 11.6.4

### Fixed

- Tooltips stay on one line until the text is genuinely long. The panel had a `max-width` but no intrinsic width, so it took whatever width the layout gave it and wrapped short labels like "Toggle theme" across two rows. It now sizes to `max-content`, capped by the existing `min(380px, 100vw - 24px)`, so it grows to fit the text on a single line and only wraps once it would exceed the cap.

## 11.6.3

### Fixed

- Heading variants now declare the variables their rules read. `renderHeadingVariantRules()` emitted only the rule block, referencing `--<prefix>-heading-<variant>-<token>`, while the configured values reached `:root` through the generic component-token path as `--<prefix>-typography-heading-variants-<variant>-<token>`. The two names never met, so every `.<prefix>-heading--<name>` rule resolved to nothing and headings silently fell back to the `h1`-`h6` element defaults. The renderer now emits its own `:root` declarations under the names the rules read, matching how `--<prefix>-surf-btn-tone-*` works for button tones and how `renderContainerRules()` beside it already behaved.
- `lineHeight` in a heading variant now applies. The declaration side abbreviates it to `line-h` via `componentTokenCssName()`, while the rule side paired the property with the unabbreviated `line-height`, so the value was dropped even once the names otherwise matched. Token names on both sides are now derived through the same abbreviation table, which covers every entry rather than the one that happened to be noticed.

### Added

- The generator refuses to emit CSS that references an undeclared variable. Any `var(--<prefix>-…)` without a fallback in the generated output must be declared either in that same output or by the package's own token stylesheets, otherwise `generateFrontendScss()` throws. Emitting half of a declaration/reference pair is silent — the rule simply does nothing — which is how the heading-variant defect shipped.

## 11.6.2

### Fixed

- `@font-face` blocks now carry `unicode-range`. The font emitter wrote one block per subset per weight per style, identical in `font-family`, `font-style`, and `font-weight` and differing only in `src`. With no `unicode-range` those blocks describe the same face, so the last one declared wins and every earlier subset's file is never requested — its glyphs fall back to the next family in the stack. A config declaring `subsets: ["latin", "latin-ext"]` therefore had one subset dead in the browser, and text mixing the two rendered from two different font resources, which also defeats kerning across the boundary because the shaper has no pair to consult. The ranges come from the `unicode.json` that every `@fontsource` package ships, keyed by the same subset names the config uses. Single-subset configs now carry their range too, so adding a second subset later cannot silently break.
- Fontsource packages are dependencies of the consuming app rather than of this package, so the metadata is resolved from the project root before falling back to this package's own resolution. A package without `unicode.json` degrades to the previous behaviour instead of failing the build.

## 11.6.1

### Fixed

- React event handlers inside `PopoverPanel` and `ModalRoot` fire again. Opening either one called `portalElement()`, which imperatively appends the node to `#tbf_layer_root` under `document.body`. React 17 and later delegate events at the container passed to `createRoot()`, so a node moved outside that container bubbles `body` → `html` → `document` and never reaches the listener: every `onClick` inside a popover or modal was dead, while the binder's own DOM listeners kept working, so the panel opened and closed but nothing inside it responded. Both components now render through `createPortal()` into the layer root, which keeps the node in the React tree — events bubble by tree position rather than DOM position — and makes the binder's `element.parentNode !== root` move a no-op. The portal is applied after mount, so the server render and the first client render still match.
- `showPopover()` re-resolves its panel by `aria-controls` id instead of trusting the element captured at bind time, so a panel that was remounted (by the portal above, or replaced by a live navigation) is still found.

## 11.6.0

### Added

- `design.breakpoints`, a named map of widths. Defaults are `xs2: 380, xs: 560, sm: 640, md: 768, lg: 900`. Each emits a `--<prefix>-bp-<name>` token, and generated responsive rules read the configured widths, so an app can align to the package instead of guessing.
- `components.typography.container.px` accepts a single value or a per-breakpoint map (`{ base, md, xs, ... }`) and emits `--<prefix>-container-px`, wrapping each step in the matching media query. Replaces the padding ramp every app restated on its page container.
- `components.typography.heading.variants.<name>` emits `.<prefix>-heading--<name>`, the same shape as `surfaces.button.tones.<name>`. Slots are `color`, `fontFamily`, `fontSize`, `fontWeight`, `letterSpacing`, `lineHeight`, and `textTransform`; suffixing a slot with a breakpoint name (`fontSizeMd`) emits that value inside the breakpoint's media query. Heading treatment is now independent of heading level, so a hero title, a card title, and an uppercase eyebrow are variants rather than element overrides.
- `.sr-only` and `.sr-only-focusable` utilities in `styles/utils/a11y.scss`.
- `[id] { scroll-margin-top: … }` in the base reset, reading `--<prefix>-anchor-offset`, then `--<prefix>-layout-top-offset`, then `--<prefix>-header-height`, so in-page anchors clear a sticky header without app CSS.
- Base reset now sets `-webkit-font-smoothing: antialiased` / `-moz-osx-font-smoothing: grayscale` on `html, body`, `overflow-x: clip` on `html`, and `max-width: 100%; display: block` on `img`.

## 11.5.0

### Added

- Static icons no longer require a generated file in the consumer's source tree. `assets.icons.specs` declares the icon specs an app uses, and with `assets.icons.mode: "static"` the cache is materialized in memory at build time and reached through the `@trebired/frontend/static-icons` subpath. The app writes one side-effect import and calls nothing; there is no `src/**/generated/` folder to gitignore, regenerate before each build and dev boot, or sequence ahead of the bundler. Requires `@trebired/bundler` 5.7.0 or newer, which resolves the specifier during the build.
- `@trebired/frontend/static-icons` ships as a real no-op module, so the import type-checks and runs harmlessly when the build step is absent or the mode is not `"static"`.
- `generateStaticIconsModule(config, { rootDir })` is exported from `@trebired/frontend/config` for build tooling that wants the generated source directly.

`writeStaticIconCacheModule()` is unchanged, for consumers who deliberately want a checked-in artifact.

## 11.4.0

### Changed

- Locale flag CSS is now emitted only for the countries an app actually uses. `language/styles/index.scss` pulled in `country-flag-icons/3x2/flags.css` wholesale, which shipped background rules for 257 countries — 190KB of data-URIs, 52% of the generated `frontend.css` — to render the two flags a typical app shows. The generated config CSS now emits the base sizing rule plus one `.flag\:XX` rule per configured country, reading the SVGs from the `country-flag-icons` dependency the package already had. The default is `["GB", "CZ"]`, matching the built-in locale list, so a default app drops from 257 rules to 2.

### Added

- `assets.flags` config: an array of country codes (`assets: { flags: ["US", "DE"] }`), an object with `countries` and a `ratio` of `"3x2"` (default) or `"1x1"`, or `false` to emit nothing. Codes are validated as two-letter and de-duplicated; a country with no SVG in the dependency is skipped rather than failing the build.

## 11.3.0

### Added

- Every action trigger now shows a pointer cursor. `[data-<prefix>-action-trigger]`, `[data-<prefix>-href]`, and `[data-<prefix>-external-href]` get `cursor: pointer` from the actions system, so any element wired as a trigger looks clickable without the application restating it. Descendants inherit the cursor, which matters because the base reset gives `p` and headings `cursor: default` and they would otherwise show an arrow inside a clickable row. A trigger marked `aria-disabled="true"` gets `cursor: not-allowed`.

## 11.2.0

### Added

- The package now ships default values for every design scale, so an app no longer has to declare them to get a working system. `scales.height`, `lineHeight`, `padding`, `radius`, `spacing`, `textSize`, `width`, and `zIndex` previously all normalized to an empty object when omitted, which meant a config without a `scales` block emitted no `--space-*`, `--radius-*`, or `--height-*` tokens and none of the `.gap-*`, `.radius-*`, `.padding-*`, `.text-*`, or `.lh-*` utility classes. The defaults are the values the Trebired apps were each restating locally, including the `4 / 8 / 12 / 24 / 40` spacing steps that `styles/tokens.scss` already assumed as its `--tbf-gap-*` fallbacks. A declared scale still replaces the default for that scale wholesale, so existing configs are unaffected.

## 11.1.0

### Changed

- The favicon and the native scrollbar now follow the device's `prefers-color-scheme` instead of the theme selected in the app. Both are chrome the browser paints outside the page, so they are detached from the in-app theme: on a dark OS they stay on the dark variant even when the user picks light mode in the app, and vice versa. `applyTheme()` sets `color-scheme` from the device preference rather than the applied mode's scheme, the inline boot script does the same so there is no flash of the wrong scrollbar before hydration, and favicon sync reads `systemThemeKey()` rather than the effective app theme. A `prefers-color-scheme` change now re-syncs both immediately, without touching the app theme.
- The `theme_effective` cookie is unchanged and still carries the in-app theme, since server rendering depends on it.

### Added

- `deviceScheme()`, `applyDeviceScheme()`, and `onDeviceSchemeChange(handler)` exported from `@trebired/frontend/theme`, for anything else that should track the OS appearance rather than the app theme.

## 11.0.2

### Fixed

- Restored three exports that 11.0.0 removed but consumers legitimately use: `createLiveOverlayState` and `removeStalePortaledOverlays` (preserving and cleaning up portaled modals/popovers around a live content update) and `rehydrate` (re-binding a subtree after the app replaces DOM itself). They now come from `spa/`. The 11.0.0 note listing `rehydrate` and the overlay helpers as removed was wrong.

## 11.0.1

### Fixed

- Live cards and live lists subscribe again. 11.0.0 removed `FrontendRuntimeOptions.live`, which was the only way to pass a `subscribe` implementation to those two widgets, so they bound but never connected. The subscription function is now a single `adapters.subscribe` on `bindFrontendRuntime`, shared by both widgets, replacing the previous `live.cards.subscribe` / `live.lists.subscribe` pair. Both widget option types use one `LiveSubscribe` signature.

## 11.0.0

### Breaking

- The SPA/live-navigation surface is replaced. `src/live/` exported 83 symbols; the system is now six functions. Removed: `bindLiveRouter`, `createLiveNavigationAdapter`, `softVisit`, `refreshLive`, `replaceLiveContent`, `replaceLiveRegions`, `rehydrate`, `contentRoot`, `injectNewScripts`, `seedLoadedScripts`, `isFullReloadOptOut`, `beginLiveNavigation`, `retargetLiveNavigation`, `dispatchLiveNavigation`, `dispatchLivePageDispose`, `dispatchLiveContentUpdated`, `onLivePageDispose`, `currentLivePage`, `isCurrentLivePage`, `livePageIdFromUrl`, `captureFormState`, `restoreFormState`, `captureWizardSteps`, `restoreWizardSteps`, `importChildNodes`, `findMatchingRegion`, `shouldSkipLiveElement`, `bindLiveRefresh`, `bindLiveCardHost`, `disconnectLiveCardHost`, `disconnectLiveCardsWithin`, `swapLiveCardHtml`, `bindLiveListHost`, `disconnectLiveListHost`, `disconnectLiveListsWithin`, `unmountReactRootsWithin`, `disconnectLogsPartialsWithin`, and the `LiveOptions`/`LiveNavigationOptions` types.
- New API: `configureSpa(options)` once at bootstrap, then `softRedirect(url, options?)`, `softReload(options?)`, `softRefresh(options?)`, `onPageChange(handler)`, `currentPage()`, and `registerPageCleanup(root, dispose)` for components that hold page-scoped resources.
- `bindFrontendRuntime` no longer brokers navigation. `FrontendRuntimeOptions.live` and `adapters.live` are removed, and `adapters.navigation`/`adapters.reload` now default to the configured SPA, so an app that calls `configureSpa()` does not wire them at all. The runtime registers itself as the rebind hook, so navigated-in content is re-bound automatically.
- `src/live/overlays.ts` is deleted. Its five exports (`captureLiveOverlayState`, `createLiveOverlayState`, `removeStalePortaledOverlays`, `restoreLiveOverlayState`, `restoreMovedLiveOverlays`) were reachable only through a blanket `export *` and were called by nothing.
- Modules that were never navigation moved out of `live/`: `socket.ts`, `connections.ts`, and `subscriptions.ts` to `realtime/`, and `scroll-overflow.ts` to `primitives/`. Their exports are unchanged and still re-exported from the package root, so only deep import paths are affected.

### Fixed

- Component-specific navigation logic is gone from the framework. `LiveOptions` carried `cards` and `lists` fields and the runtime special-cased those two widgets by name; live cards, live lists, React islands, log partials, and the dynamic sidebar each carried a private copy of the same `live-page-dispose` listener plus its own `disconnect*Within` helpers. All five now call `registerPageCleanup()` at bind time, or `onPageChange()` where they only needed to react after a swap. Adding a new live widget no longer requires a framework change.
- Sidebar back links soft-navigate. `dynamicSidebarLinkActionTrigger()` refused a soft trigger whenever `item.navIgnore === true`, but `navIgnore` means "do not participate in active-state highlighting" (`dynamicSidebarLinkActive`), not "do not soft-navigate". Back links set it for the former and lost the latter, so every back link did a full document load. Both sidebars now share one `isSoftNavigableHref()` rule instead of two divergent copies.
- Browser back/forward soft-navigates. `bindLiveRouter` was the only thing that bound `popstate` and it was exported but never called by anything, so history navigation always did a full load. `configureSpa()` binds it.
- `softRedirect` drops the dead `updateUrl` option, which was declared on the old options type and never read, and the redundant `push` boolean that duplicated `history`.

## 10.3.0

### Added

- Four more `components.surfaces.button.root` tokens: `letterSpacing`, `textTransform`, `whiteSpace`, and `width`, reading `--<prefix>-surf-btn-root-*` with the `--<prefix>-ui-btn-root-*` primitive fallback like the existing `font-*` tokens. `white-space` was previously hardcoded to `nowrap`, so a long button label could not wrap on a narrow screen; it now defaults to `nowrap` and is overridable. The other three make uppercase, tracked, or full-width buttons reachable from config instead of application CSS.
- `components.surfaces.button.tones.<name>` accepts `borderWidth` and `borderStyle`, emitting `border-width` and `border-style` in the tone rule. A tone could previously only change border *colour*: both `border` and `borderColor` normalize to the same `--<prefix>-surf-btn-tone-<name>-border` slot, which the rule consumed as `border-color`, so a shorthand like `border: "1px solid red"` compiled to `border-color: 1px solid red` and was dropped by the browser. Use `borderWidth`/`borderStyle` for weight and style; `border`/`borderColor` remain the colour slot. Both new slots are emitted only when declared, so a tone never overrides a `root.border` shorthand it did not ask to change.
- `--<prefix>-transition-easing` token, defaulting to `ease`, alongside `--<prefix>-transition-fast` and `--<prefix>-transition-normal`. The surface button transition now reads it, so easing is themeable rather than fixed.

## 10.2.0

### Changed

- Sidebar links now soft-navigate. `SidebarLinkList` rendered plain `<a href>` elements with no trigger attributes, so every sidebar link — including back links — did a full document load while the rest of the app navigated softly through the action-trigger adapter. Internal links now also carry `data-<prefix>-href`, which the existing `bindActionTriggers()` selector already matches and routes through `options.navigation.navigate`. The `href` attribute is unchanged, so the link is still a real link for middle-click, "open in new tab", copy-link, and no-JS. External hrefs, absolute URLs, protocol-relative URLs, in-page `#` anchors, `target` other than `_self`, `download` links, and disabled items are left alone and navigate natively. The existing `data-<prefix>-full-reload` opt-out still forces a hard load.

### Fixed

- Modifier and non-primary clicks on an action trigger that is a real `<a href>` now fall through to native browser behavior instead of being turned into a same-tab soft navigation. `handleTrigger()` called `preventDefault()` on every click regardless of `metaKey`, `ctrlKey`, `shiftKey`, `altKey`, or mouse button, so ctrl/cmd-click and middle-click could not open a link in a new tab. Triggers that are not anchors with an href are unaffected.

## 10.1.0

### Added

- `components.surfaces.button.tones.<name>` now emits a `.<prefix>-button--<name>` modifier rule, so a consumer can declare its own named button tones from `defineConfig`. Previously only `highlight` had a rule, hardcoded as `--strong` in `surface/styles/index.scss`, so config could recolor that one tone but never declare another. Each declared tone gets a base rule and a `:hover` / `[aria-pressed="true"]` / `[data-<prefix>-active="true"]` rule, both reading `--<prefix>-surf-btn-tone-<name>-*` with the `--<prefix>-ui-btn-tone-<name>-*` primitive fallback, matching the existing `--strong` shape. The hardcoded `--strong` rule is unchanged.

### Fixed

- React-rendered action triggers now carry `role` and `tabIndex` in the server markup instead of having them injected by `bindActionTriggers` after load. `ensureTriggerSemantics()` set them imperatively on any non-native trigger element, which for an SSR-ed page mutated the DOM before React hydrated — React then found `role="button"` and `tabindex="0"` on nodes its element tree never had, and reported an attribute hydration mismatch on every card row. The values are identical to what the binder produced (`link` when a href is present, otherwise `button`), native elements are still skipped, and an author-supplied `role` or `tabIndex` still wins. The binder's `hasAttribute` guards make it a no-op now.
- `bindTooltips()` no longer rewrites `title` into `aria-description` at bind time. It did this eagerly while caching tooltip text, so on an SSR-ed page it stripped `title` from elements before hydration and React reported a mismatch on every `has-tooltip` element. The rewrite now happens on first hover or focus, which fires well before the browser's native tooltip delay, so the native tooltip is still suppressed and the accessible description is unchanged — `title` simply remains the description source until the tooltip is first used.

## 10.0.0

### Breaking

- Flow elements are reset to `margin: 0`. `blockquote`, `dd`, `dl`, `fieldset`, `figure`, `hr`, `ol`, `p`, `pre`, and `ul` previously kept their user-agent margins — a `<p>` carried `margin: 1em 0`, so every paragraph contributed 16px of vertical space above and below itself, and `ul` and `hr` behaved the same way. `h1`-`h6` were already reset, which made the inconsistency easy to miss. Layouts that relied on those inherited margins for vertical rhythm will close up after upgrading; use `gap` on the containing flex or grid parent, or the `m-*`/`my-*` utilities where a margin is genuinely wanted.

## 9.1.1

### Fixed

- `applyScriptNonce()` no longer injects a nonce into non-executable `<script>` blocks. It rewrote every nonce-less script tag in the rendered HTML, including the `type="application/json"` config blocks that components such as the dropdown, search controls, and search filter emit inside the hydrated React tree. Those nonces are not in React's element tree, and browsers blank a script's `nonce` content attribute after parsing, so React saw a stray `nonce=""` on the DOM node during hydration and reported an attribute mismatch on every such block. Scripts that CSP actually governs — no `type`, `module`, the JavaScript MIME types, `importmap`, and `speculationrules` — are unchanged; JSON and other data blocks are now left alone, which is correct since they are never executed and `script-src` does not apply to them.

## 9.1.0

### Fixed

- `bindThemeRuntime()` now seeds its mode registry from the generated CSS when the caller passes no theme options. It previously fell through to `DEFAULT_THEME_MODE_REGISTRY` (`{dark: "dark", light: "light"}`), so a single-mode app on a visitor with a dark OS preference had `data-<prefix>-theme="dark"` stamped on the document — a mode with no generated stylesheet behind it. Every palette token vanished, and because stamping the attribute also breaks the `:root:not([data-<prefix>-theme])` guard, both `prefers-color-scheme` fallbacks died with it. The config already reached the browser as `--<prefix>-theme-modes`; the runtime simply never read it.
- Added a `transition` declaration to the surface button. It reads `--<prefix>-surf-btn-root-transition`, falling back to `--<prefix>-ui-btn-root-transition` and then to `background-color`/`border-color`/`color` at `--<prefix>-transition-fast`, matching the properties the button's hover and pressed states actually change. Hover animation no longer has to be supplied by application CSS.

### Added

- `configureThemeModesFromCss()` and `readCssThemeModeOptions()` are exported from `@trebired/frontend/theme`. The first seeds the registry from `--<prefix>-theme-modes` and returns the resulting registry, or `null` when no frontend CSS is present; the second returns the parsed options without applying them.

## 9.0.0

### Breaking

- Heading base styles no longer use `!important`. `styles/utils/base.scss` set `margin`, `font-weight`, and `font-size` on `h1`-`h6` with `!important`, so no application stylesheet could override them at any specificity — every heading on a consuming site was clamped to the reset's sizes. The declarations are unchanged in value but now lose to ordinary application CSS, so headings an app already styled will render at the app's sizes after upgrading.
- Removed the exported `LiveSocketLogger` type from `@trebired/frontend/server`. `LiveSocketServerOptions.logger` is now typed `FrontendServerLoggerInput`, which accepts any logger-adapter logger, so existing call sites are unaffected.

### Fixed

- Heading font sizes are tokenized. `h1`-`h6` now read `--<prefix>-h1-font-size` through `--<prefix>-h6-font-size`, with the previous literals as fallbacks, so they can be set from `defineConfig` via `design.semantics.h1.fontSize`. The `max-width: 640px` overrides read `--<prefix>-h{n}-font-size-mobile` and fall back to the desktop token, so setting only the desktop token applies at every width.
- `design.semantics` keys are now kebab-cased like component tokens. `tokenDeclarations()` emitted flattened keys verbatim while `componentTokenDeclarations()` ran them through `componentTokenCssName()`, so `semantics.heading.fontWeight` produced `--<prefix>-heading-fontWeight` and silently did nothing. It now produces `--<prefix>-heading-font-weight`. Keys already written in kebab-case are unaffected.
- `createLiveSocketServer()` now stamps its own log source. The `live namespace attached` record reports `origin.source` as `@trebired/frontend` instead of inheriting the consuming app's logger identity. `server/live-socket.ts` was the only server module that called the caller-supplied logger object directly rather than routing through `resolveFrontendServerLogger()`, so its records were attributed to whichever app passed the logger in. The `logger` option is the log sink only and can no longer change how this package's own records are attributed.

## 8.6.3

- Added package-owned SPA live page lifecycle events and APIs, including navigation/page IDs, old-page disposal before DOM replacement, and page-scoped cleanup for logs, live cards/lists, dynamic sidebar subscriptions, and React live islands.
- Added the `@trebired/frontend/live` export for direct lifecycle consumption.

## 8.6.2

- Updated logger-adapter and package tooling dependency ranges to the current Trebired releases so consumers do not retain stale nested logger packages.

## 8.6.1

- Updated the logger-adapter dependency so frontend logging uses the current shared adapter release.

## 8.6.0

- Added static icon cache registration so browser and React icon rendering can work without a live icon SVG endpoint.
- Added build-time static icon cache helpers from `@trebired/frontend/server`, including `buildStaticIconCache()` and `writeStaticIconCacheModule()`.
- Added `assets.icons.mode` with static mode support and documented which package surfaces work without a backend and which require backend services.

## 8.5.0

- Removed `server/security.ts`, `server/security/cors.ts`, `server/security/policy.ts`, `server/security/helpers.ts`, and `server/request-log.ts` along with their exports (`SecurityState`, `createSecurityState`, `applySecurityToLocals`, `attachSecurityMiddleware`, `createSecurityMiddleware`, `createCorsOptionsDelegate`, `defaultCorsOptions`, `attachNonceMiddleware`, `attachSecurityHeadersMiddleware`, `attachContentSecurityPolicyMiddleware`, `attachFrontendRequestLogger`). This package no longer carries CORS, CSP, security-header, nonce, or HTTP request-logging middleware — that generic Express/Node security layer now lives in `@trebired/security`, which product apps should depend on directly. `attachFrontendServerServices`'s optional `security` service is removed along with it (it only ever wired the now-deleted `attachSecurityMiddleware`).
- `server/http.ts` is now a thin re-export of `@trebired/utils`'s `redirectResponse`, `requestBody`, `requestCookies`, `requestHeader`, `requestQuery`, `responseSecure`, `sendJson`, `sendText`, `serverObject`, `serverString`, `setResponseHeader`, and the `CookieOptions`/`HeaderMap`/`ServerRequestLike`/`ServerResponseLike` types, which moved there so `@trebired/security` and this package can share one framework-agnostic req/res layer without a `@trebired/security` → `@trebired/frontend` dependency. Existing imports from `@trebired/frontend/server` are unaffected.
- Bumped the `@trebired/utils` dependency to `^0.8.0`.

## 8.4.3

- Increased the disclosure card's padding from `--tbf-gap-xs` to `--tbf-gap-sm`. In apps whose theme collapses `gap-xs`/`gap-xs2` down to the same very small value, `padding: var(--tbf-gap-xs)` rendered close enough to 0 that the card read as having no padding at all.
- Restored the sidebar's block-start padding (previously zeroed out), now exposed as `--tbf-sidebar-padding-block-start` (default `20px`) alongside the existing `--tbf-sidebar-padding-block-end`.

## 8.4.2

- Removed the disclosure trigger's hover color/underline on its label text, leaving the cursor as the only hover affordance now that the trigger has no box chrome of its own.
- Made the disclosure's arrow indicator bigger (`1.35em`) and muted (`--tbf-text-muted`) instead of matching the trigger's own text size/color.
- Fixed page content shifting horizontally when a modal opens or closes. The modal locked body scroll by toggling `overflow: hidden` and manually measuring/compensating for the scrollbar's width with `padding-right`, but `closeModal` reverted that compensation synchronously (before the 220ms close transition finished), so the scrollbar reappeared and the page visibly jumped left mid-animation. `html` now reserves `scrollbar-gutter: stable` unconditionally, so the scrollbar's width never changes the content width in the first place; the modal's manual scrollbar-width measurement and compensating `padding-right` are removed as no longer necessary.

## 8.4.1

- Fixed the sidebar rendering with a gap below the header on pages with a secondary header. The sidebar's top offset was wired to `--tbf-layout-top-offset`, which includes the secondary header's height, but the secondary header only renders inside the main content column (never full-width above the sidebar), so that extra height showed up as a dead gap. The sidebar now offsets by `--tbf-header-height` alone.
- Redesigned the disclosure's spacing and trigger: the card now uses a single uniform `--tbf-gap-xs` padding on all sides (replacing the previous asymmetric per-element padding), and `--tbf-gap-sm` now separates the trigger from the panel content. The trigger itself no longer has its own padding or a full-row hover background — only its label text responds to hover — so it reads as plain clickable text rather than a nested button/chip.
- Moved the disclosure's arrow indicator to the end of the trigger row (`margin-inline-start: auto`) and made it rotate 90° when open, so it now reflects the disclosure's state instead of being a static glyph.
- Fixed the disclosure panel losing its grid-based collapse when a consumer passed a `panelClassName` that set `align-items` (e.g. `inline-row`, used to lay out the 2FA manual-key/copy-button row) — the panel's own `align-items: stretch` is now asserted explicitly, since otherwise the panel content stopped stretching into the collapsed 0-height row and rendered at its natural height regardless of open/closed state.

## 8.4.0

- Fixed the fixed-position sidebar rendering underneath the fixed header instead of below it. `[data-tbf-sidebar]`'s `position: fixed` top offset defaulted to a bare `0`, so consuming apps that pair the sidebar system with a normal-flow header (rather than manually wiring `--tbf-sidebar-offset-block`) got the first ~header-height worth of sidebar content rendered behind the header and effectively invisible. It now defaults to the existing `--tbf-layout-top-offset` variable, which the layout system already keeps in sync with the actual header height.
- Removed the sidebar's block-start padding so the first sidebar item sits flush with the sidebar's own top edge instead of leaving a gap; block-end and inline padding are unchanged. Exposed as `--tbf-sidebar-padding-block-end` and `--tbf-sidebar-padding-inline` (replacing the single `--tbf-sidebar-padding` shorthand, which nothing overrode).
- Increased sidebar link inline-start padding from 11px to 16px so items no longer sit flush against the sidebar's edge. Exposed as `--tbf-sidebar-link-padding-inline-start`/`-end` (replacing `--tbf-sidebar-link-padding`, which nothing overrode).
- Gave the disclosure trigger its own style instead of sharing the dropdown-trigger/tabs-tab "chip" rule, which gave it its own border and background independent of the disclosure's own card wrapper — so a card disclosure visually looked like a bordered button nested inside another card rather than one seamless card. The trigger is now a plain full-width row (also resetting native `<button>` chrome, which the removed border had been masking).
- Added a real open/close animation to the disclosure panel using a `grid-template-rows` transition (0 to content height), replacing the previous instant `hidden`-attribute toggle. The panel now stays in the layout and is marked `inert` while closed instead of `hidden`, matching the `inert` convention already used by this package's modal/popover/wizard components.

## 8.3.1

- Bounded the icon server caches. The SVG markup, resolved colour, colour mode and composed HTTP response caches were plain unbounded maps keyed by icon spec, so their size was driven by request input rather than by application need; with several thousand icons available across the installed packs they could grow to tens of megabytes. Each is now a small LRU bounded to 512 entries, which covers the icon set a real page uses while keeping worst-case memory flat. Output is unchanged.

## 8.3.0

- Removed per-request filesystem and module-resolution work from the icon server. `resolveIconPackRoot()` ran full Node module resolution (`createRequire` + `require.resolve`) on every icon lookup because it was part of the SVG cache key, and `resolveIconColor()` re-read the icon file from disk with `readFileSync` on every call even when the SVG itself was already cached. Both are now memoised, the derived colour mode is cached, and `createIconSvgResponse()` caches its composed response body. Rendering an icon no longer performs any filesystem syscall after the first resolution, which matters most for server-rendered pages that emit many icons and for the `/__icons/svg` route. Output is byte-identical.

## 8.2.9

- Added `bindLiveLists`/`live.lists` runtime support so `entity_list`'s `<live-list>` marker (rendered whenever a list is given a `live: {room, event}` config) actually gets bound to something. Previously the marker was rendered but nothing ever subscribed to it, so lists relying on this feature silently never refreshed after the resource they list changed elsewhere (e.g. after creating a new item, the list stayed stale until a manual page reload). It now soft-reloads the current page on a matching live event, consistent with the existing `live.cards` wiring.

## 8.2.8

- Reversed the sidebar's bottom controls stacking order when the sidebar is minimized, so the first control (minimize) lands at the bottom instead of the top.
- Hid dynamic sidebar link count, state, and loader slots when the sidebar is minimized, matching the existing label/badge hiding so only the icon remains.

## 8.2.7

- Added a `minimized` prop to `ProductShellSidebar`, forwarded to `SidebarShell`, so consuming apps can render the sidebar's minimized state server-side instead of only correcting it client-side after mount, which caused a visible flash from expanded to minimized on full page loads.

## 8.2.6

- Fixed `ProductShellAboutButton` leaking its `productName` prop onto the rendered `<a>` element as an unrecognized DOM attribute, triggering a React warning. The label text already comes fully formed through `labels.about`, so `productName` was never read by this component.

## 8.2.5

- Fixed `mountLiveIsland`/`mountReactRoot` crashing with `TypeError: react.createElement is not a function` when a dynamic `import("react")` or `import("react-dom/client")` resolved to a CJS/ESM interop namespace object missing the top-level named exports. Both dynamic imports now fall back to `.default` when the expected export isn't found directly on the namespace.
- Fixed the sidebar's bottom controls row staying in a row and getting cut off when the sidebar is minimized; it now switches to a vertical column.

## 8.2.4

- Fixed dynamic sidebar links falling back to a full page navigation instead of SPA soft navigation. `wrapTriggerHostNode()` was called with a component reference rather than the raw `<a>` element, so it wrapped the link in an outer `data-tbf-href` span instead of setting the attribute on the anchor itself; the click handler's nested-interactive-element guard then saw the inner `<a>` as a separate element and declined to intercept the click. The action-trigger attributes are now applied directly on the anchor.

## 8.2.3

- Removed dead `config.creator` from `package.json`.
- Updated shared utilities to `@trebired/utils@^0.6.0` and replaced the removed `readPackageIdentity()` with `readPackageJsonUrl()` + `readOrganizationIdentity()`. No change to `frontendPackageName()`/`frontendConfigPath()`/`PACKAGE_VERSION` behavior.

## 8.2.2

- Fixed the dynamic sidebar loader crashing the page render when a link item has no loader path configured, which broke server-rendered navigation after sign-in and after completing the welcome flow.

## 8.2.1

- Fixed dropdown option registration running twice on bind, halving JSON config parsing and attribute writes on long option lists.
- Skipped redundant attribute writes when re-syncing dropdown option state that has not changed, cutting DOM writes on every selection change in long lists.
- Added scroll containment to dropdown option rows so browsers skip layout and paint for off-screen options in long lists.
- Fixed the dropdown search input collapsing instead of filling the available row width next to the clear button.

## 8.2.0

- Restored upload remote selections from an upload-owned hidden field slot after preserved live refreshes.
- Added remote upload selected-label configuration for app-owned external file sources.
- Cached generic search-panel records and scheduled search renders to reduce lag in long dropdowns.
- Moved search input icon wrapper styling into the shared input styles so dropdown search icons stay inside the field.
- Suppressed tooltips on text buttons while keeping icon-only controls and status indicators tooltip-enabled.

## 8.1.0

- Added upload remote-action rendering for app-owned external avatar sources.
- Added `setUploadRemoteSelection()` so apps can apply remote upload previews without package-specific lookup logic.

## 8.0.0

- Moved frontend namespace prefix ownership to `@trebired/bundler` generated TypeScript and Sass helpers.
- Removed user-facing frontend `prefix` config while keeping package DOM/CSS output under the package-owned `tbf` prefix.
- Replaced authored `tbf-*`, `data-tbf-*`, `--tbf-*`, and `tbf:*` source literals with namespace helpers.

## 7.1.17

- Updated shared utilities to `@trebired/utils@^0.4.4`.

## 7.1.16

- Updated shared utilities to `@trebired/utils@^0.4.3`.
- Moved frontend package identity/config path resolution onto the shared package identity helper.

## 7.1.15

- Kept text-link styling generic and token-driven while making hover/focus decoration changes apply instantly without package-owned animation.

## 7.1.14

- Made text-link hover feedback use animatable color and underline-color transitions instead of snapping underline style.

## 7.1.13

- Aligned advanced dropdown CSS selectors with the runtime attributes so hidden wizard-step dropdowns open and selected options style correctly.

## 7.1.12

- Tightened upload metadata text line-height and made upload metadata spacing use `gap-sm`.

## 7.1.11

- Bound dynamically assigned tooltip text so async status icons keep tooltips after preserved live refreshes.

## 7.1.10

- Removed stale portaled chrome overlays during preserved live refreshes.
- Prevented repeated locale soft-refreshes from leaving duplicate language/theme menus.

## 7.1.9

- Preserved file inputs and upload runtime state during locale-triggered live refreshes.
- Prevented upload-used pages from falling back to hard navigation during preserved soft reloads.

## 7.1.8

- Corrected `ViewportCenter` height inside padded layout content so it does not create unnecessary page overflow.
- Made href-only action triggers bind to the soft-navigation runtime and apply trigger attributes directly to host elements.
- Added pointer cursor feedback to upload cropper resize handles.

## 7.1.7

- Allowed the upload cropper stage to show resize handles when they sit on exact-fit edges.

## 7.1.6

- Kept upload cropper resize handles visible when the crop box touches the image boundary.

## 7.1.5

- Replaced upload cropper adaptive blending with paired black and white strokes for outer and inner guides.

## 7.1.4

- Made upload cropper internal guides stay above the crop face and use full adaptive contrast.

## 7.1.3

- Made upload cropper guides, borders, and handles use adaptive per-pixel contrast over the image.
- Reduced upload cropper selection lines from 4px to 2px.

## 7.1.2

- Corrected `ViewportCenter` centering when rendered inside padded layout content.

## 7.1.1

- Exported `ReloadAdapterOptions` through the public actions barrel.

## 7.1.0

- Added `ViewportCenter` as the shared viewport-centering component for layout content.
- Made locale-triggered SPA reloads request preserved live form and wizard state.

## 7.0.7

- Made locale switching use the configured SPA reload adapter and default to frontend soft reload instead of forcing a document reload.

## 7.0.6

- Fixed the upload stylesheet fallback so non-drop upload fields use solid borders even without app token overrides.

## 7.0.5

- Made upload fields use a solid border unless drag-and-drop is enabled.
- Added a visible drag-over state for drop-enabled upload fields.

## 7.0.4

- Added a tooltip panel shadow token so tooltips match other overlay surfaces.
- Made upload clear buttons use the generic localized Remove action label.
- Removed the empty upload filename native tooltip and tightened upload internal spacing.

## 7.0.3

- Made upload fields keep helper text, accepted formats, selected filenames, and single-file selections from expanding the component height.
- Added default upload button icons while keeping buttons on the configured `.btn` component styling.
- Made fixed-height wizard steps scroll overflowing content instead of clipping it.

## 7.0.1

- Updated the shared Trebired config dependency to `@trebired/configs@^0.1.2`.

## 7.0.0

- Renamed the public frontend config definer and loader helpers to `defineConfig()`, `findConfig()`, and `loadConfig()`.
- Updated generated namespace loading to use `@trebired/bundler/config`.
- Replaced the Code Discipline preset dependency with `@trebired/configs`.

## 6.16.0

- Added package-owned frontend request logging middleware for document requests, static-success suppression, and generic browser probe suppression.
- Added package-owned frontend performance middleware with request context counters, `Server-Timing`, slow-request summaries, and shared record helpers.
- Moved React document/component/root resolution observability into the frontend renderer when a package logger is supplied.

## 6.15.9

- Stopped frontend browser package logs from writing to the browser console by default, preventing dev runners from mirroring them into backend terminal logs.
- Switched frontend browser log source to the package name so browser log groups keep package-owned prefixes.

## 6.15.7

- Fixed wizard first-load height stability by hiding inactive SSR steps and removing runtime height measurement so CSS/SSR shell sizing stays stable through font readiness.

## 6.15.6

- Fixed wizard SSR sizing by rendering first/last step metadata and CSS-only initial footer visibility so the first paint matches the hydrated measured layout.

## 6.15.4

- Adopted the external `@trebired/configs` preset and updated Code Discipline tooling to `@trebired/code-discipline@^6.0.9`.
- Consolidated repeated frontend runtime helpers for boolean data attributes, close buttons, icon response locals, and React root caching.

## 6.15.3

- Updated the Code Discipline devDependency and lockfile to public `@trebired/code-discipline@^5.5.2`.
## 6.15.2

- Adopted the shared Trebired Code Discipline preset so package configs only keep repo-specific policy.
- Updated the Code Discipline devDependency and lockfile to public `@trebired/code-discipline@^5.5.1`.

## 6.15.1

- Fixed package static route resolution in runtimes that require `import.meta.resolve` to be called on `import.meta`.
- Kept wizard SSR sizing active until a real client measurement is available so early initialization cannot collapse the page before a later load pass corrects it.

## 6.15.0

- Added a configurable server React permission-state builder so apps can keep permission scope policy in config while the package owns render-shell serialization.

## 6.14.1

- Closed stale package modals and popovers before removing portaled overlay nodes during live DOM updates so overlay runtime state stays consistent.

## 6.14.0

- Added package-owned live overlay state helpers for preserving modal scroll, active tabs, portaled popovers, and portaled dropdowns around live DOM updates.

## 6.13.0

- Added package-owned live Socket.IO server helpers for resource rooms, room authorization, broadcasting, and sidebar live sync.
- Added reusable server security policy helpers for nonce middleware, security headers, content security policy, and CORS option delegation.
- Added verification coverage for the new live socket and security policy server APIs.

## 6.12.1

- Added server fallback helpers for HTML document detection, current render-mode path selection, and document-vs-JSON fallback dispatch.
- Reused package-owned sidebar-live route and protocol helpers so apps keep only their live room mapping and data resolvers.

## 6.12.0

- Added adjustable SEO defaults for indexability, robots directives, canonical URLs, social preview tags, verification tags, alternates, and JSON-LD structured data.
- Added package-owned SSR SEO head rendering for product-shell documents.
- Added optional robots.txt and sitemap.xml route helpers.
- Added backend framework helpers for frontend service attachment, sidebar-live routes, and render-mode UI application.

## 6.11.5

- Aligned browser logger transport writer types with logger transport return values.

## 6.11.4

- Preserved the concrete browser logger return type from `createLog` in the browser frontend logger factory.

## 6.11.3

- Added a generic browser frontend logger factory so apps provide only boot-data/config callbacks and the concrete logger creator while the package owns browser error binding and frontend log batch transport.

## 6.11.2

- Added generic product identity helpers for slug-derived frontend names, theme sync channels, theme headers, progress IDs, workflow paths, and repository IDE message types.

## 6.11.1

- Applied default icon aliases and icon server pack defaults when attaching icon server services.
- Allowed `attachFrontendServerServices({ icons: true })` so apps can enable package-owned icon services without local alias plumbing.

## 6.11.0

- Added shared default icon aliases for common ecosystem actions, entities, and status states.
- Added default icon server option builders for Remix Icon, Simple Icons, and Material Icon Theme file icons.
- Added generic entity-key and entity-icon alias helpers so apps keep only their entity registry data.

## 6.10.0

- Added bound theme, language, and sidebar server factories so apps configure frontend server state once and use package-owned helpers from that config.
- Added `attachFrontendServerServices()` for package-owned attachment of frontend security, navigation, locale, SEO, theme, language, sidebar, favicon, icon, Monaco, and static package routes.
- Added generic static directory and package static route helpers for frontend assets such as Monaco without app-owned Express/static wrapper logic.

## 6.9.0

- Added server helpers for attaching current-navigation locals and the full icon server system.
- Added `attachIconServer()` so apps can configure icon aliases, icon HTML locals, and the icon SVG route from package APIs.

## 6.8.0

- Added config-owned icon aliases under `assets.icons.aliases` so apps can define reusable icon names without local duplicate maps.
- Added root icon alias normalization/resolution helpers and a server helper for attaching icon aliases to app/response locals.

## 6.7.1

- Exported `iconSpec` and shared icon normalizers from the browser/root icon API for app-owned icon spec maps.

## 6.7.0

- Added configurable server icon packs so apps can opt into custom SVG packages such as `material-icon-theme`.
- Added Material Icon Theme helpers for resolving file, folder, language, and file-entry icon specs from package metadata.
- Loosened frontend icon config and runtime parsing to normalize custom icon pack specs while keeping server responses limited to configured packs.

## 6.6.1

- Re-exported React server renderer option/context types from `@trebired/frontend/server`.

## 6.6.0

- Added server framework helpers for asset responses, locale locals, page task timeouts, and adapter-based React document rendering.
- Exposed React SSR shell assembly hooks so apps supply product data, permission state, component resolution, and title rules without owning document orchestration.
- Added verification coverage for asset compression/cache behavior, locale middleware, page task fallback results, and React document rendering.

## 6.5.0

- Added public server helpers for frontend security locals and render-mode UI composition.
- Exported shared current-navigation matching helpers from the root package for browser and SSR chrome.
- Added verification coverage for security locals and framework render-mode middleware hooks.

## 6.4.0

- Added public server helpers for UI language cookies, language routes, SSR current-navigation state, and SEO/head middleware.
- Added verification coverage for language selection, active navigation, and SEO response headers.

## 6.3.0

- Added public server helpers for theme cookies, theme toggle handlers, sidebar preference handlers, themed favicon routes, and live-request detection.
- Added theme runtime browser sync options for effective-theme cookies and themed favicon href updates.

## 6.2.1

- Added a generic React fallback title boot script helper for apps using live navigation without owning local document-title boot code.
- Added a namespace event helper so package-generated event names come from the frontend prefix configuration.

## 6.2.0

- Added generic React `ProductShellLayout` and `ProductShellDocument` APIs so apps can pass product-specific render callbacks instead of owning layout/sidebar boot orchestration.
- Added `readProductShellLayoutState()` and `productShellCurrentPath()` for package-owned shell visibility, sidebar side, theme, and current-path state.
- Added package-owned default product-shell sidebar controls for minimize, theme, language, and about actions.

## 6.1.1

- Exported save-policy APIs from the root package entry.
- Added generic React `actionTrigger()` host markup for apps replacing local action-trigger wrappers.
- Loosened action request and decoded payload types for existing typed app callbacks while preserving package-owned event names.

## 6.1.0

- Added public action form/button request APIs, lifecycle events, response-action helpers, and action payload helpers so apps can drop local action runtime wrappers.
- Added package-owned live navigation, rehydration, live card, live region, socket, sidebar sync, scroll-overflow, and live field refresh helpers.
- Added generic save-policy, data, media, file, viewer, socket, and React asset helpers for ecosystem apps.
- Exposed page-load progress boot helpers through the package progress API.

## 6.0.8

- Added generic selector binding helpers, DOM element helpers, paged JSON fetching, and infinite observer utilities to the root frontend API.
- Moved dropdown hidden-input synchronization into the package action form runtime so apps no longer need local form-submit wrappers for package dropdowns.
- Reused the shared DOM helpers in logs/sidebar internals and kept the package free of custom-element registration behavior.

## 6.0.7

- Moved generated font-face CSS before package component styles so configured webfonts are discoverable before the first styled paint.

## 6.0.6

- Added configurable `components.overlays.modal` tokens for modal backdrop, content, and motion styling.
- Added Remixicon close and checkbox icons to upload cropper Cancel and Use image actions while keeping the normal `btn` class.

## 6.0.5

- Changed upload field trigger, clear, and cropper action buttons to use the normal `btn` primitive class instead of upload-specific button classes.
- Removed upload-specific button style tokens so upload customization stays scoped to layout, surface, preview, metadata, list, and cropper styling.

## 6.0.4

- Added structured `components.primitives.upload` tokens for upload fields, upload buttons, previews, drag/selected states, and cropper styling.
- Routed upload and upload cropper SCSS through the new component tokens so apps can customize upload styling from frontend config.

## 6.0.3

- Updated the package Code Discipline config to the platform-aligned rule set, including formatting, redundant path segment cleanup, removable comment checks, structural blank lines, and dry checks.
- Updated the Code Discipline devDependency and lockfile to the current public `@trebired/code-discipline@^5.3.0`.

## 6.0.2

- Routed generated font CSS custom property names through the frontend namespace helper.

## 6.0.1

- Routed file input button styling through `components.primitives.input.file.button` tokens instead of the removed flat file-input token namespace.

## 6.0.0

- Replaced the flat frontend config shape with structured `assets`, `design`, `runtime`, and grouped `components` sections.
- Removed legacy top-level config paths such as `fonts`, `icons`, `palette`, `scales`, `theme`, and `interactions`.
- Reworked component styling tokens into grouped namespaces for primitives, surfaces, overlays, feedback, shell, and data components.
- Moved active press feedback config to `design.interactions.activePress`, still disabled by default with `0.9` as the default brightness when enabled.
- Moved progress runtime tokens to `runtime.progress` and flash tokens to `components.feedback.flash`.

## 5.1.2

- Added `createFrontendTokenHelpers()` for typed frontend config references to palette scale, mode-suffixed palette, semantic variables, CSS variable fallbacks, borders, and color mixes.

## 5.1.1

- Made active press brightness opt-in by default while preserving `0.9` as the default brightness value when enabled.
- Added configurable header brand tag vertical offset tokens for apps that need to tune logo-adjacent tags.

## 5.1.0

- Added package-owned bundler prefix config and generated namespace helpers so the runtime prefix comes from config instead of being an implicit source convention.
- Made theme runtime binding idempotent so mutation-observer rebinding cannot revert a user-selected theme back to SSR/default state.
- Fixed popover hiding to release focused descendants before applying hidden/inert state.
- Added global config-driven active press feedback through `interactions.active`.

## 5.0.11

- Added a configurable `TextLink` primitive backed by `components.textLink` tokens and kept the legacy `text-link` class as the same package-owned style.
- Switched product shell support links to render through `TextLink` without overriding link color or decoration in shell-specific CSS.

## 5.0.10

- Added a combined React boot script component and document alias so apps can emit theme, layout, and sidebar boot scripts from one package API with component-level enable/disable flags.
- Added package-owned header logo/tag markup with horizontal or vertical tag alignment.
- Fixed tooltip arrow border rendering and first-frame tooltip positioning stability.
- Routed remaining source debug logging through the frontend logger adapter with no console fallback, and added verification against direct browser logging.

## 5.0.9

- Changed tooltips to use neutral surface/input tone defaults, added configurable tooltip component tokens, and added arrow styling with smoother placement-aware transitions.

## 5.0.8

- Split popover trigger binding from open state so SSR markup for closed popovers no longer carries an open-state attribute.

## 5.0.7

- Scoped header runtime and sticky selectors to real header elements so body-level SSR layout attributes do not affect hydration measurements.
- Forwarded configured theme mode keys through product shell theme controls so the active theme option is rendered correctly during SSR.

## 5.0.6

- Made product shell theme popovers render with popover data attributes during SSR so they are hidden and styled before client binding.
- Added SSR body/header layout state for primary and secondary headers so initial layout offsets no longer start from zero and then correct after boot.

## 5.0.5

- Made advanced tabs prefer URL route state over an explicit default initial value during SSR.

## 5.0.4

- Added selected-option styling for the product shell theme popover.
- Let layout documents provide the server request URL to advanced tabs so query-string tab state renders correctly in SSR.

## 5.0.3

- Kept product shell theme triggers on the generic button primitive while only applying icon-button sizing to icon-only triggers.

## 5.0.2

- Rendered the product shell theme trigger through the generic button primitive so it matches locale switcher button styling.
- Restored icon-only button icons to the configured button icon color.

## 5.0.1

- Kept icon-only package buttons aligned with the control text color instead of forcing `--tbf-button-icon-color`.

## 5.0.0

- Added `components.progress` tokens so top-level progress styling no longer depends on generic theme token overrides.
- Changed flash titles from `strong` to `span`, added a title font-weight token, and raised the default flash icon size.
- Changed product shell theme controls into popover triggers with theme options instead of one-click toggle buttons.
- Scoped package button active styling to explicit `data-tbf-active="true"` or `aria-pressed="true"` state instead of broad `.active` classes.

## 4.0.5

- Removed pressed state from command-style theme toggle buttons while keeping current theme sync on explicit data attributes.
- Added flash/theme regression coverage to verify flash toasts do not mutate the active document theme.

## 4.0.4

- Preserved component icon classes during runtime icon rebinds so flash status icons keep configured icon colors.

## 4.0.3

- Kept flash stacks on the desktop bottom edge by scoping the mobile bottom-bar safe offset to mobile layout.
- Matched active tab styling to ARIA/data-selected tab markup.
- Applied flash level icon colors to inline SVG icon variables as well as the icon host.

## 4.0.2

- Removed remaining flash type-color fallback variables so semantic flash colors apply only through icon color tokens.

## 4.0.1

- Changed flash defaults to render Remix Icon status glyphs and keep semantic flash coloring scoped to icons only.
- Removed flash type-color fallbacks from titles and countdown progress bars.
- Removed source-level brand string construction from config/logging helpers and split oversized utility/verifier files.

## 4.0.0

- Replaced styled component defaults with neutral structural defaults so app frontend config owns palette and tone values.
- Added flash component token generation and removed package hardcoded palette-family fallbacks from generic UI styling.

## 3.0.0

- Removed the flash close button from runtime and React flash markup.
- Restored flash countdown bars so the default color follows the flash level, with explicit progress-tone overrides still supported.
- Restored compact flash spacing, title coloring, and header support-link rendering closer to the legacy platform styling.
- Renamed the public config helpers to brand-neutral names: `defineFrontendConfig()`, `normalizeFrontendConfig()`, `loadFrontendConfig()`, `findFrontendConfig()`, and `generateFrontendScss()`.
- Added a discipline rule banning hardcoded brand wording outside package metadata.

## 2.0.0

- Added config-driven component tokens for buttons, cards, tabs, action buttons, and surface components so package defaults can match the legacy platform UI without app-side CSS overrides.
- Added flag icons to the package language selector, with locale-region and language-code country resolution plus per-locale overrides.
- Routed package button, card, and advanced tab styles through component tokens while preserving legacy defaults for backgrounds, spacing, borders, radii, and font inheritance.
- Added typed primitive layout/class APIs for buttons, cards, card rows, stacks, inline rows, grids, and text.
