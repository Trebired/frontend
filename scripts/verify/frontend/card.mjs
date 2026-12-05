import assert from "node:assert/strict";
import { renderToStaticMarkup } from "react-dom/server";

async function verifyCardStackOptions(importDist) {
  const react = await importDist("react");
  const options = { center: true, gap: "sm", grow: true, horizontalCenter: true, noShrink: true, verticalCenter: true };
  const html = renderToStaticMarkup(react.container({ ...options, children: "Body", name: "card-01" }));
  for (const name of ["center", "verticalCenter", "horizontalCenter", "grow", "noShrink"]) {
    assert.equal(new RegExp(`\\s${name.toLowerCase()}=`, "u").test(html), false, `container leaked ${name} onto the DOM: ${html}`);
  }
  const className = (html.match(/class="([^"]*)"/u) || [])[1] || "";
  assert.ok(/\btbfm-card-01\b/u.test(className), `a container carries the class the application named: ${html}`);
  assert.ok(!/data-tbf-container/u.test(html), `a container carries no role: ${html}`);
  assert.ok(!/\sname=/u.test(html), `the container name is not an attribute: ${html}`);
  assert.ok(className.includes("tbf-column"), `container stack options did not reach its class: ${html}`);
  assert.ok(className.includes("tbf-center"), `container center option did not reach its class: ${html}`);

  const variant = renderToStaticMarkup(react.container({ children: "Body", name: "card-01", variant: "muted" }));
  assert.match(variant, /class="[^"]*\btbfm-card-01 tbfm-card-01--muted\b/u, `a variant adds the modifier class: ${variant}`);

  const bare = renderToStaticMarkup(react.container({ children: "Body" }));
  assert.ok(!/tbfm-/u.test(bare), `without a name a container draws nothing: ${bare}`);

  const row = renderToStaticMarkup(react.card_body({ active: true, container: "card-02", title: "Row" }));
  assert.match(row, /class="[^"]*\btbfm-card-02\b/u, `card_body takes its container from the caller: ${row}`);
  assert.match(row, /data-tbf-selected="true"/u, `an active entry is marked selected: ${row}`);
  assert.ok(!/data-tbf-container|card-row/u.test(row), `card_body carries no role: ${row}`);

  const plainRow = renderToStaticMarkup(react.card_body({ title: "Row" }));
  assert.ok(!/tbfm-/u.test(plainRow), `card_body has no default container: ${plainRow}`);

  const kv = renderToStaticMarkup(react.key_value({ container: "card-01", rows: [{ label: "A", value: "1" }], separated: true }));
  assert.match(kv, /class="[^"]*\btbfm-card-01\b/u, `key_value boxes its rows in the container it is given: ${kv}`);
}

export { verifyCardStackOptions };
