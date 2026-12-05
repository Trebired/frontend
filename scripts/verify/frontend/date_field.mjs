import assert from "node:assert/strict";

function bindField(root, html) {
  const form = document.createElement("form");
  form.innerHTML = html;
  document.body.append(form);
  root.bindFrontendRuntime(form);
  const panel = document.getElementById(form.querySelector("[aria-controls]").getAttribute("aria-controls"));
  return { form, hidden: form.querySelector('input[name="date_from"]'), panel };
}

function verifyMarkup(html) {
  assert.match(html, /<input type="hidden" name="date_from" value="2026-03-14"\/>/u, "the day travels in a hidden input named for the form");
  assert.doesNotMatch(html, /type="date"/u, "the field never falls back to the native date input");
  assert.match(html, /Clear/u, "the calendar can clear the day");
}

function verifyPicking(root, html) {
  const { form, hidden, panel } = bindField(root, html);
  let changes = 0;
  hidden.addEventListener("change", () => changes++);
  assert.match(panel.querySelector("[data-tbf-date-field-title]").textContent, /March 2026/u, "the calendar opens on the month of the value");
  assert.equal(panel.querySelector('[data-tbf-date-field-day="2026-03-14"]').getAttribute("aria-pressed"), "true", "the chosen day is marked");
  assert.equal(panel.querySelector('[data-tbf-date-field-day="2026-03-02"]').disabled, true, "days before min are disabled");
  panel.querySelector('[data-tbf-date-field-day="2026-03-20"]').click();
  assert.equal(hidden.value, "2026-03-20", "picking a day sets the form value");
  assert.equal(changes, 1, "a change event lets a form that submits on change react");
  assert.match(form.querySelector(".tbf-date-field__value").textContent, /20/u, "the trigger shows the picked day");
  panel.querySelector('[data-tbf-date-field-shift="1"]').click();
  assert.match(panel.querySelector("[data-tbf-date-field-title]").textContent, /April 2026/u, "the arrows move by a month");
  panel.querySelector("[data-tbf-date-field-clear]").click();
  assert.equal(hidden.value, "", "clear empties the value");
  assert.equal(form.querySelector(".tbf-date-field__value").textContent, "Choose a date", "and the trigger shows the placeholder again");
  panel.remove();
  form.remove();
}

async function verifyDateField(context) {
  const { createElement } = await import("react");
  const { renderToStaticMarkup } = await import("react-dom/server");
  const react = await context.importDist("react");
  const root = await context.importDistRoot();
  const props = { label: "From", lang: "en", min: "2026-03-05", name: "date_from", value: "2026-03-14" };
  const html = renderToStaticMarkup(createElement(react.date_field, props));
  verifyMarkup(html);
  verifyPicking(root, html);
}

export { verifyDateField };
