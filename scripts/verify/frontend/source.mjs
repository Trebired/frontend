import assert from "node:assert/strict";
import fs from "node:fs/promises";
import path from "node:path";
import { packageName, siblingPackageName, workspaceConfigDir } from "#kdfvp4fq2m77";

async function verifyFrontendSource(context) {
  await verifyNoStandaloneWrapUtility(context.sourceDir);
  await verifyStylePackaging(context.rootDir);
  await verifyNoCustomElements(context.sourceDir, context.distDir);
  await verifyNoProductNames(context.rootDir, context.sourceDir);
  await verifyRadiusFallbacks(context.sourceDir);
  await verifyNoDirectBrowserLogging(context.sourceDir);
}

async function verifyNoStandaloneWrapUtility(sourceDir) {
  const files = await sourceFiles(sourceDir);
  for (const file of files) {
    const source = await fs.readFile(file, "utf8");
    assert.equal(/(^|[^\w&-])\.tbf-wrap\b/u.test(source), false, `${file} defines a standalone wrap utility.`);
    assert.equal(
      /\bclass(Name)?\s*=\s*["'`][^"'`]*\bwrap\b/u.test(source),
      false,
      `${file} references a wrap utility.`,
    );
  }
}

async function verifyStylePackaging(rootDir) {
  assert.equal(await verifySourcePathExists(path.join(rootDir, "src", "styles.css")), false);
  const packageJson = JSON.parse(await fs.readFile(path.join(rootDir, "package.json"), "utf8"));
  assertStructuredExports(packageJson);
  await verifyBundlerConfigStyles(rootDir, packageJson);
}

function assertStructuredExports(packageJson) {
  const exportKeys = Object.keys(packageJson.exports || {}).sort();
  assert.deepEqual(exportKeys, [
      ".",
      "./cms",
      "./code",
      "./config",
      "./editor",
      "./explorer",
      "./fullscreen",
      "./graph",
      "./hollow",
      "./live",
      "./logs",
      "./react",
      "./server",
      "./static-icons"
  ]);
  for (const key of exportKeys) {
    assert.equal(key.includes("*"), false, `${key} is a wildcard export.`);
    assert.equal(key.includes("/styles"), false, `${key} exposes Sass internals.`);
    assert.equal(key.includes("/components"), false, `${key} exposes component internals.`);
  }
  assert.equal(packageJson.exports["./styles.css"], undefined);
}

async function verifyBundlerConfigStyles(rootDir, packageJson) {
  const fixture = await writeBundlerConfigStyleFixture(rootDir, packageJson);
  const { bundle } = await import(await siblingPackageName(rootDir, "bundler"));
  const result = await bundle({
      discover: {
        dir: "src",
        rules: [{ key: "client", include: ["**/*.client.ts"], strategy: "entry" }],
      },
      outDir: "dist",
      rootDir: fixture,
  });
  await assertBundledFrontendCss(result);
}

async function writeBundlerConfigStyleFixture(rootDir, packageJson) {
  const fixture = path.join(rootDir, ".tmp", "verify-frontend", "config-styles");
  const frontendPackageName = await packageName(rootDir);
  const packageRoot = path.join(fixture, "node_modules", ...frontendPackageName.split("/"));
  const configDirName = await workspaceConfigDir(rootDir);
  await fs.rm(fixture, { force: true, recursive: true });
  await fs.mkdir(packageRoot, { recursive: true });
  await fs.cp(path.join(rootDir, "dist"), path.join(packageRoot, "dist"), { recursive: true });
  await fs.cp(
    path.join(rootDir, configDirName, "bundler"),
    path.join(packageRoot, configDirName, "bundler"),
    { recursive: true },
  );
  await writeFontsourceFixture(fixture, "inter", ["latin", "latin-ext"], [400, 700], ["normal", "italic"]);
  await fs.writeFile(path.join(packageRoot, "package.json"), JSON.stringify(packageJson, null, 2));
  await writeBundlerConfig(
    fixture,
    frontendPackageName,
    configDirName,
    packageJson.version,
  );
  await writeFile(fixture, "src/screen.client.ts", [
      "document.documentElement.dataset.verify = \"ready\";",
      "",
    ].join("\n"));
  return fixture;
}

async function writeBundlerConfig(fixture, frontendPackageName, configDirName, packageVersion) {
  await writeFile(fixture, `${configDirName}/frontend/config.ts`, [
      `import { defineConfig } from "${frontendPackageName}/config";`,
      "",
      "export default defineConfig({",
      `  forVersion: "${packageVersion}",`,
      "  assets: {",
      "    fonts: {",
      "      families: {",
      "        sans: {",
      "          package: \"inter\",",
      "          family: \"Inter\",",
      "          subsets: [\"latin\", \"latin-ext\"],",
      "          weights: [400, 700],",
      "          styles: [\"normal\", \"italic\"],",
      "        },",
      "      },",
      "      sans: \"\\\"Inter\\\", system-ui, sans-serif\",",
      "    },",
      "  },",
      "  design: {",
      "    scales: { spacing: { xs2: 4, xs: 8, sm: 12, md: 24, lg: 40 } },",
      "    semantics: { color: { brand: \"#123456\" } },",
      "  },",
      "  systems: { flash: true, inputs: true, modal: false },",
      "});",
      "",
    ].join("\n"));
}

async function assertBundledFrontendCss(result) {
  const cssOutput = result.outputs.find((item) => item.endsWith(".css"));
  assert.ok(cssOutput, "expected bundled frontend SCSS output");
  const css = await fs.readFile(cssOutput, "utf8");
  assert.equal(css.includes("--tbf-radius"), true);
  assert.equal(css.includes("--tbf-color-brand: #123456;"), true);
  assert.equal(css.includes("@font-face"), true);
  assert.equal(css.includes('font-family: "Inter"'), true);
  assert.equal(css.includes("--tbf-font-family-sans"), true);
  assert.equal(css.includes(".tbf-inline-row"), true);
  assert.ok(css.indexOf("@font-face") < css.indexOf(".tbf-inline-row"));
  assert.equal(css.includes(".tbf-inline-row.tbf-wrap"), true);
  assert.equal(css.includes(".tbf-gap-xs2"), true);
  assert.equal(css.includes(".tbf-bg-canvas"), true);
  assert.equal(css.includes(".tbf-layout"), true);
  assert.match(css, /\.tbf-layout,\s*\[data-tbf-layout-root\]\s*\{[^}]*width:\s*100%;[^}]*max-width:\s*100%;/su);
  assert.match(css, /\[data-tbf-layout-root\]\s*>\s*\[data-tbf-layout-main\]\s*\{[^}]*grid-column:\s*2;/su);
  assert.equal(css.includes(".tbf-flash"), true);
  assert.equal(css.includes(".tbf-upload"), true);
  assert.equal(css.includes(".tbf-sidebar-shell"), true);
  assert.match(
    css,
    /@media \(max-width: 900px\)\s*\{[^@]*\[data-tbf-sidebar-shell\]\[data-tbf-sidebar-side=right\]\s*\{\s*width:\s*0;/su,
    "the right sidebar shell collapses on phones",
  );
  assert.equal(css.includes(".tbf-fullscreen-overlay"), true);
  assert.equal(css.includes(".tbf-graph"), true);
  assert.equal(/\.tbf-card\s*[{,]/u.test(css), false, "tbf ships no card box; the application's container draws it");
  assert.equal(/\.tbf-log-line\s*[{,]/u.test(css), false, "tbf ships no log line box; the application's container draws it");
  assert.equal(/data-tbf-container/u.test(css), false, "tbf styles no box by a role attribute; there are no roles");
  assert.equal(/data-tbf-card-(?:row|selected|excluded)/u.test(css), false, "states are generic: data-tbf-selected and data-tbf-excluded");
  assert.match(css, /\.tbf-divided > :not\(\[hidden\], script, template, style\) ~ /u, "tbf-divided draws the line between children");
  assert.match(css, /\.tbf-text-left\s*\{\s*text-align:\s*left;?\s*\}/su, "tbf-text-left aligns text left");
  assert.match(css, /:where\(button\)\s*\{\s*color:\s*inherit;?\s*\}/su, "plain buttons inherit the text colour");
  assert.match(
    css,
    /\.tbf-choice-row\.tbf-checkbox-option\s*\{[^}]*border:\s*var\(--tbf-ui-input-root-border,[^}]*--border-surface-1\)/su,
    "choice rows take the input border",
  );
  assert.equal(css.includes(".tbf-pill"), true);
  assert.equal(css.includes(".tbf-disclosure"), true);
  assert.equal(css.includes(".tbf-modal,\n[data-tbf-modal]"), false);
  assert.equal(css.includes("assets/assets/"), false);
  assert.equal(css.includes("/../assets/"), false);
}

async function verifyNoCustomElements(sourceDir, distDir) {
  const files = [
    ...await sourceFiles(sourceDir),
    ...await sourceFiles(distDir),
  ];
  const banned = [
    /customElements/u,
    /extends\s+HTMLElement/u,
    /document\.createElement\(["'`][a-z]+-[a-z0-9-]+["'`]\)/u,
    /<\s*[a-z]+-[a-z0-9-]+/u,
    /\b(action-form|action-button|tooltip-trigger|modal-trigger|theme-toggle)\b/u,
  ];
  for (const file of files) {
    const source = await fs.readFile(file, "utf8");
    for (const pattern of banned) {
      assert.equal(pattern.test(source), false, `${file} references custom element behavior.`);
    }
  }
}

async function verifyNoProductNames(rootDir, sourceDir) {
  const files = [
    ...await sourceFiles(sourceDir),
    path.join(rootDir, "README.md"),
  ];
  const banned = [
    String.fromCharCode(111, 112, 101, 114, 108, 111, 114, 110),
    "project_05",
  ];
  for (const file of files) {
    const source = await fs.readFile(file, "utf8");
    banned.forEach((name) => {
        assert.equal(source.toLowerCase().includes(name), false, `${file} contains product-owned name.`);
    });
  }
}

async function verifyRadiusFallbacks(sourceDir) {
  const tokens = await fs.readFile(path.join(sourceDir, "styles", "tokens.scss"), "utf8");
  assert.ok(tokens.includes('#{ns.css-var("radius")}: var(--radius-md, 0);'));
  assert.ok(tokens.includes('#{ns.css-var("radius-sm")}: var(--radius-sm, 0);'));
  const files = await sourceFiles(sourceDir);
  for (const file of files.filter((item) => item.endsWith(".scss"))) {
    const source = await fs.readFile(file, "utf8");
    assert.equal(/border-radius:\s*var\(--tbf-radius(?:-sm)?\);/u.test(source), false, `${file} lacks radius fallback.`);
  }
}

const INLINE_BOOT_CONSOLE_FILES = [
  path.join("media", "frames.ts"),
];

async function verifyNoDirectBrowserLogging(sourceDir) {
  const files = await sourceFiles(sourceDir);
  for (const file of files) {
    const source = await fs.readFile(file, "utf8");
    const inlineBoot = INLINE_BOOT_CONSOLE_FILES.includes(path.relative(sourceDir, file));
    assert.equal(
      !inlineBoot && /\bconsole\.(debug|error|info|log|warn)\b/u.test(source),
      false,
      `${file} uses direct console logging.`,
    );
    assert.equal(
      /\bglobalThis\s*\.\s*log\b/u.test(source),
      false,
      `${file} uses a global log object instead of the logger adapter.`,
    );
  }
}

async function sourceFiles(dir) {
  const out = [];
  const entries = await fs.readdir(dir, { withFileTypes: true });
  for (const entry of entries) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...await sourceFiles(full));
    else if (/\.(ts|tsx|scss|js|d\.ts)$/u.test(entry.name)) out.push(full);
  }
  return out;
}

async function verifySourcePathExists(filePath) {
  try {
    await fs.stat(filePath);
  } catch {
    return false;
  }
  return true;
}

async function writeFontsourceFixture(fixture, packageName, subsets, weights, styles) {
  const packageRoot = path.join(fixture, "node_modules", "@fontsource", packageName);
  await fs.mkdir(path.join(packageRoot, "files"), { recursive: true });
  await fs.writeFile(path.join(packageRoot, "package.json"), JSON.stringify({
        name: `@fontsource/${packageName}`,
        version: "0.0.0",
      }, null, 2));
  for (const subset of subsets) {
    for (const weight of weights) {
      for (const style of styles) {
        await fs.writeFile(
          path.join(packageRoot, "files", `${packageName}-${subset}-${weight}-${style}.woff2`),
          "",
        );
      }
    }
  }
}

async function writeFile(root, rel, contents) {
  const filePath = path.join(root, rel);
  await fs.mkdir(path.dirname(filePath), { recursive: true });
  await fs.writeFile(filePath, contents);
}

export { verifyFrontendSource };
