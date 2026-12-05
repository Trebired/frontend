import path from "node:path";

import { defineValue } from "#ndsvdqv80epr";
import { collectConfigDependencies, importConfigModule, pathExists } from "./module.js";
import { applyFrontendPresets } from "./presets.js";
import { DEFAULT_FRONTEND_CONFIG, FRONTEND_CONFIG_PATH, normalizeFrontendConfig } from "./normalize.js";
import { generateFontPreloads, generateFrontendScss } from "./scss.js";
import type {
  LoadFrontendConfigOptions,
  LoadedFrontendConfig,
  FrontendConfig,
} from "./types.js";

const defineConfig = defineValue as <T extends FrontendConfig > (config: T) => T;

async function findConfig(
  startDir: string = process.cwd(),
  boundaryDir?: string,
): Promise<string|null> {
  const boundary = path.resolve(boundaryDir || path.parse(path.resolve(startDir)).root);
  let current = path.resolve(startDir);
  for (;; ) {
    const candidate = path.join(current, FRONTEND_CONFIG_PATH);
    if (await pathExists(candidate)) return candidate;
    if (current === boundary || current === path.dirname(current)) return null;
    current = path.dirname(current);
  }
}

function createDefaultLoadedConfig(): LoadedFrontendConfig {
  const config = normalizeFrontendConfig(
    { forVersion: DEFAULT_FRONTEND_CONFIG.forVersion },
    { requireForVersion: false },
  );
  return {
    config,
    configPath: null,
    dependencies: [],
    fontPreloads: generateFontPreloads(config),
    generatedScss: generateFrontendScss(config),
  };
}

async function loadConfig(
  projectRoot: string = process.cwd(),
  options: LoadFrontendConfigOptions = {},
): Promise<LoadedFrontendConfig> {
  const root = path.resolve(projectRoot);
  const resolvedPath = options.configPath
  ? path.resolve(root, options.configPath)
  : await findConfig(options.searchFrom || root);

  if (!resolvedPath) {
    if (options.defaultIfMissing === false) {
      throw new Error(`frontend-config-not-found :: ${FRONTEND_CONFIG_PATH}`);
    }
    return createDefaultLoadedConfig();
  }

  if (!await pathExists(resolvedPath)) {
    throw new Error(`frontend-config-not-found :: ${resolvedPath}`);
  }

  const ownDependencies = await collectConfigDependencies(resolvedPath);
  const resolved = await applyFrontendPresets(await importConfigModule(root, resolvedPath, ownDependencies), root);
  const config = normalizeFrontendConfig(resolved.config, { configPath: resolvedPath, requireForVersion: true });
  return {
    config,
    configPath: resolvedPath,
    dependencies: [...ownDependencies, ...resolved.dependencies],
    fontPreloads: generateFontPreloads(config),
    generatedScss: generateFrontendScss(config),
  };
}

export { SITE_SOCIAL_SERVICES, siteSocialIconSpecs, siteSocialService } from "./../layout/social.js";
export type { SiteSocialService } from "./../layout/social.js";

export {
  DEFAULT_FRONTEND_CONFIG,
  SUPPORTED_ICON_PACKS,
  SYSTEM_ORDER,
  THEME_MODE_ATTRIBUTE,
  FRONTEND_CONFIG_PATH,
  normalizeFrontendConfig,
} from "./normalize.js";
export { frontendConfigCheck } from "./startup.js";
export type { FrontendConfigCheckOptions } from "./startup.js";
export { generateFontPreloads, generateFrontendScss } from "./scss.js";
export { collectConfigDependencies } from "./module.js";
export { createFrontendTokenHelpers } from "./tokens.js";
export type { FrontendPresetsConfig } from "./presets.js";
export { defineConfig, findConfig, loadConfig };
export type {
  LoadFrontendConfigOptions,
  LoadedFrontendConfig,
  NormalizedFrontendActivePressInteractionConfig,
  NormalizedFrontendAssetsConfig,
  NormalizedFrontendConfig,
  NormalizedFrontendComponentsConfig,
  NormalizedFrontendDesignConfig,
  NormalizedFrontendDesignInteractionsConfig,
  NormalizedFrontendFontConfig,
  NormalizedFrontendFontFamilyConfig,
  NormalizedFrontendPaletteConfig,
  NormalizedFrontendPaletteMode,
  NormalizedFrontendPaletteSemantic,
  NormalizedFrontendRuntimeConfig,
  NormalizedFrontendScalesConfig,
  NormalizedFrontendThemeConfig,
  NormalizedFrontendThemeMode,
  NormalizedFrontendZIndexScaleConfig,
  FrontendConfig,
  FrontendActivePressInteractionConfig,
  FrontendAssetsConfig,
  FrontendComponentTokens,
  FrontendComponentsConfig,
  FrontendDataComponentsConfig,
  FrontendDesignConfig,
  FrontendDesignInteractionsConfig,
  FrontendFeedbackComponentsConfig,
  FrontendFontConfig,
  FrontendLanguageConfig,
  FrontendContainer,
  FrontendContainerBlock,
  FrontendContainerTone,
  FrontendContainersConfig,
  FrontendLinksConfig,
  FrontendMoneyConfig,
  FrontendFontDisplay,
  FrontendFontFamilyConfig,
  FrontendFontStyle,
  FrontendIconAliasValue,
  FrontendIconPack,
  FrontendOverlayComponentsConfig,
  FrontendPaletteConfig,
  FrontendPaletteFamilies,
  FrontendPaletteMode,
  FrontendPaletteScale,
  FrontendPaletteSemanticRef,
  FrontendPrimitiveComponentsConfig,
  FrontendRuntimeConfig,
  FrontendScaleSteps,
  FrontendScalesConfig,
  FrontendShellComponentsConfig,
  FrontendSurfaceComponentsConfig,
  FrontendSystemKey,
  FrontendThemeConfig,
  FrontendThemeMode,
  FrontendThemeModeScheme,
  FrontendThemeTokens,
  FrontendZIndexScaleConfig,
} from "./types.js";
export type {
  FrontendConfigTokenHelpers,
  FrontendConfigVariableHelper,
  FrontendCssVariable,
  FrontendCssVariableWithFallback,
  FrontendPaletteFamily,
  FrontendPaletteModeKey,
  FrontendPaletteSemanticToken,
  FrontendPaletteStep,
} from "./tokens.js";
export { DEFAULT_FAVICON_ICO, DEFAULT_FAVICON_SIZES, generateFaviconAssets } from "./favicon.js";
export { ECB_DAILY_URL, fetchMoneyRates } from "./../money/rates.js";
export type { MoneyRatesOptions, MoneyRatesResult } from "./../money/rates.js";
export type {
  GeneratedFaviconAssets,
  GeneratedFaviconFile,
  GeneratedFaviconLink,
} from "./favicon.js";
export { documentSlug, parseTextDocument } from "./text-document.js";
export { defineContainers } from "./containers.js";
export { defineActions } from "./actions.js";
export type { FrontendActionConfig, FrontendActionsConfig, FrontendActionTone } from "./types/actions.js";
export *from "./sources/index.js";
export type {
  TextDocument,
  TextDocumentPart,
  TextDocumentParts,
  TextDocumentSection,
} from "./text-document.js";
export { STATIC_ICONS_SPECIFIER, generateStaticIconsModule } from "./static-icons.js";
export type { GeneratedStaticIconsModule } from "./static-icons.js";
